const mongoose = require("mongoose");
const Post = require("../models/Post");
const User = require("../models/User");
const Comment = require("../models/Comment");
const PostLike = require("../models/PostLike");
const paginate = require("../util/paginate");
const cooldown = new Set();

const USER_LIKES_PAGE_SIZE = 9;

// Calculate Reddit hot score for feed ranking
const calculateHotScore = (post) => {
  const score = post.score ?? post.likeCount ?? 0;
  const order = Math.log10(Math.max(Math.abs(score), 1));
  const sign = score > 0 ? 1 : score < 0 ? -1 : 0;
  // Epoch seconds since Dec 2005 (Reddit standard base epoch)
  const seconds = (new Date(post.createdAt).getTime() - 1134028003000) / 1000;
  return Number((order * sign + seconds / 45000).toFixed(7));
};

const createPost = async (req, res) => {
  try {
    let { title, content, community, flair, userId } = req.body;

    if (!(title && content)) {
      throw new Error("Title and content are required");
    }

    if (cooldown.has(userId)) {
      throw new Error(
        "You are posting too frequently. Please try again shortly."
      );
    }

    cooldown.add(userId);
    setTimeout(() => {
      cooldown.delete(userId);
    }, 15000);

    // Clean community name: remove leading "r/" if typed, lowercase, trim
    let cleanCommunity = (community || "general").trim().toLowerCase().replace(/^r\//, "");
    if (!cleanCommunity) cleanCommunity = "general";

    let cleanFlair = (flair || "Discussion").trim();

    const post = await Post.create({
      title,
      content,
      community: cleanCommunity,
      flair: cleanFlair,
      poster: userId,
      score: 1, // Reddit auto-upvotes author's own post
      upvotes: 1,
      downvotes: 0,
      likeCount: 1,
    });

    // Automatically record the author's initial upvote
    await PostLike.create({
      postId: post._id,
      userId,
      vote: 1,
    });

    return res.json(post);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

const getPost = async (req, res) => {
  try {
    const postId = req.params.id;
    const { userId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      throw new Error("Post does not exist");
    }

    const post = await Post.findById(postId)
      .populate("poster", "-password")
      .lean();

    if (!post) {
      throw new Error("Post does not exist");
    }

    // Ensure score fields exist
    post.score = typeof post.score === "number" ? post.score : (post.likeCount || 0);
    post.community = post.community || "general";
    post.flair = post.flair || "Discussion";
    post.userVote = 0;
    post.liked = false;

    if (userId) {
      await setVoteAndLiked([post], userId);
    }

    await enrichWithUserLikePreview([post]);

    return res.json(post);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

const updatePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const { content, community, flair, userId, isAdmin } = req.body;

    const post = await Post.findById(postId);

    if (!post) {
      throw new Error("Post does not exist");
    }

    if (post.poster != userId && !isAdmin) {
      throw new Error("Not authorized to update post");
    }

    if (content) post.content = content;
    if (community) post.community = community.toLowerCase().replace(/^r\//, "").trim();
    if (flair) post.flair = flair.trim();
    post.edited = true;

    await post.save();

    return res.json(post);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

const deletePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const { userId, isAdmin } = req.body;

    const post = await Post.findById(postId);

    if (!post) {
      throw new Error("Post does not exist");
    }

    if (post.poster != userId && !isAdmin) {
      throw new Error("Not authorized to delete post");
    }

    await post.remove();
    await PostLike.deleteMany({ postId: post._id });
    await Comment.deleteMany({ post: post._id });

    return res.json(post);
  } catch (err) {
    console.log(err);
    return res.status(400).json({ error: err.message });
  }
};

const setVoteAndLiked = async (posts, userId) => {
  if (!userId || !posts.length) return;

  const postIds = posts.map((p) => p._id);
  const userLikes = await PostLike.find({
    userId,
    postId: { $in: postIds },
  });

  const voteMap = {};
  userLikes.forEach((like) => {
    voteMap[like.postId.toString()] = like.vote || 1;
  });

  posts.forEach((post) => {
    const v = voteMap[post._id.toString()] || 0;
    post.userVote = v;
    post.liked = v === 1;
  });
};

const enrichWithUserLikePreview = async (posts) => {
  const postMap = posts.reduce((result, post) => {
    result[post._id] = post;
    return result;
  }, {});

  const postLikes = await PostLike.find({
    postId: { $in: Object.keys(postMap) },
  })
    .limit(200)
    .populate("userId", "username");

  postLikes.forEach((postLike) => {
    const post = postMap[postLike.postId];
    if (post) {
      if (!post.userLikePreview) {
        post.userLikePreview = [];
      }
      if (postLike.userId) {
        post.userLikePreview.push(postLike.userId);
      }
    }
  });
};

const getUserLikedPosts = async (req, res) => {
  try {
    const likerId = req.params.id;
    const { userId } = req.body;
    let { page, sortBy } = req.query;

    if (!sortBy) sortBy = "-createdAt";
    if (!page) page = 1;

    let likes = await PostLike.find({ userId: likerId, vote: 1 })
      .sort(sortBy)
      .populate({ path: "postId", populate: { path: "poster", select: "-password" } })
      .lean();

    let responsePosts = [];
    likes.forEach((item) => {
      if (item.postId) {
        responsePosts.push(item.postId);
      }
    });

    const count = responsePosts.length;
    responsePosts = paginate(responsePosts, 10, page);

    if (userId) {
      await setVoteAndLiked(responsePosts, userId);
    }

    await enrichWithUserLikePreview(responsePosts);

    return res.json({ data: responsePosts, count });
  } catch (err) {
    console.log(err);
    return res.status(400).json({ error: err.message });
  }
};

const getPosts = async (req, res) => {
  try {
    const { userId } = req.body;
    let { page, sortBy, author, search, community, flair } = req.query;

    if (!page) page = 1;
    page = parseInt(page, 10) || 1;

    if (mongoose.connection.readyState !== 1) {
      return res.json({
        data: [],
        count: 0,
        page: 1,
        totalPages: 1,
        notice: "Connecting to database...",
      });
    }

    let posts = await Post.find()
      .populate("poster", "-password")
      .lean();

    // Fill defaults if missing
    posts.forEach((post) => {
      post.score = typeof post.score === "number" ? post.score : (post.likeCount || 0);
      post.community = post.community || "general";
      post.flair = post.flair || "Discussion";
      post.userVote = 0;
      post.liked = false;
    });

    // Filter by community (e.g. 'compsci', 'exams', etc.)
    if (community && community !== "all") {
      const cleanCom = community.toLowerCase().replace(/^r\//, "").trim();
      posts = posts.filter(
        (post) => (post.community || "general").toLowerCase() === cleanCom
      );
    }

    // Filter by flair
    if (flair && flair !== "all") {
      posts = posts.filter(
        (post) => (post.flair || "").toLowerCase() === flair.toLowerCase()
      );
    }

    // Filter by author
    if (author) {
      posts = posts.filter(
        (post) => post.poster && post.poster.username.toLowerCase() === author.toLowerCase()
      );
    }

    // Filter by search keyword (title or content)
    if (search && search.trim()) {
      const term = search.trim().toLowerCase();
      posts = posts.filter(
        (post) =>
          post.title.toLowerCase().includes(term) ||
          (post.content && post.content.toLowerCase().includes(term))
      );
    }

    // Sorting: Hot, New, Top, Oldest
    const sortMode = (sortBy || "hot").toLowerCase();
    if (sortMode === "hot") {
      posts.sort((a, b) => calculateHotScore(b) - calculateHotScore(a));
    } else if (sortMode === "new" || sortMode === "-createdat") {
      posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortMode === "top" || sortMode === "-likecount" || sortMode === "-score") {
      posts.sort((a, b) => (b.score ?? b.likeCount ?? 0) - (a.score ?? a.likeCount ?? 0));
    } else if (sortMode === "createdat" || sortMode === "oldest") {
      posts.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else {
      posts.sort((a, b) => calculateHotScore(b) - calculateHotScore(a));
    }

    const count = posts.length;
    posts = paginate(posts, 10, page);

    if (userId) {
      await setVoteAndLiked(posts, userId);
    }

    await enrichWithUserLikePreview(posts);

    return res.json({ data: posts, count, page, totalPages: Math.ceil(count / 10) });
  } catch (err) {
    console.log(err.message);
    return res.status(400).json({ error: err.message });
  }
};

// Reddit-style Upvote (+1) / Downvote (-1) / Cancel vote (0)
const votePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const { userId } = req.body;
    let { direction } = req.body; // 1 for upvote, -1 for downvote

    direction = parseInt(direction, 10);
    if (direction !== 1 && direction !== -1) {
      throw new Error("Invalid vote direction. Must be 1 or -1.");
    }

    const post = await Post.findById(postId);
    if (!post) {
      throw new Error("Post does not exist");
    }

    const existingVote = await PostLike.findOne({ postId, userId });
    let newUserVote = 0;

    if (existingVote) {
      if (existingVote.vote === direction) {
        // Toggled the same vote again -> remove vote
        await existingVote.remove();
        newUserVote = 0;
      } else {
        // Switched vote (e.g. down to up, or up to down)
        existingVote.vote = direction;
        await existingVote.save();
        newUserVote = direction;
      }
    } else {
      // New vote
      await PostLike.create({
        postId,
        userId,
        vote: direction,
      });
      newUserVote = direction;
    }

    // Recalculate score from all votes
    const allVotes = await PostLike.find({ postId });
    let upvotes = 0;
    let downvotes = 0;

    allVotes.forEach((v) => {
      if (v.vote === 1) upvotes++;
      else if (v.vote === -1) downvotes++;
      else upvotes++; // default fallback
    });

    const newScore = upvotes - downvotes;
    post.upvotes = upvotes;
    post.downvotes = downvotes;
    post.score = newScore;
    post.likeCount = newScore;
    await post.save();

    return res.json({
      success: true,
      score: newScore,
      userVote: newUserVote,
      upvotes,
      downvotes,
      liked: newUserVote === 1,
    });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

// Legacy support for like/unlike
const likePost = async (req, res) => {
  req.body.direction = 1;
  return votePost(req, res);
};

const unlikePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const { userId } = req.body;

    const post = await Post.findById(postId);
    if (!post) {
      throw new Error("Post does not exist");
    }

    const existingPostLike = await PostLike.findOne({ postId, userId });
    if (existingPostLike) {
      await existingPostLike.remove();
    }

    const allVotes = await PostLike.find({ postId });
    let upvotes = 0;
    let downvotes = 0;
    allVotes.forEach((v) => {
      if (v.vote === 1) upvotes++;
      else if (v.vote === -1) downvotes++;
    });

    const newScore = upvotes - downvotes;
    post.upvotes = upvotes;
    post.downvotes = downvotes;
    post.score = newScore;
    post.likeCount = newScore;
    await post.save();

    return res.json({ success: true, score: newScore, userVote: 0 });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

const getUserLikes = async (req, res) => {
  try {
    const { postId } = req.params;
    const { anchor } = req.query;

    const postLikesQuery = PostLike.find({ postId: postId, vote: 1 })
      .sort("_id")
      .limit(USER_LIKES_PAGE_SIZE + 1)
      .populate("userId", "username");

    if (anchor) {
      postLikesQuery.where("_id").gt(anchor);
    }

    const postLikes = await postLikesQuery.exec();
    const hasMorePages = postLikes.length > USER_LIKES_PAGE_SIZE;
    if (hasMorePages) postLikes.pop();

    const userLikes = postLikes.map((like) => ({
      id: like._id,
      username: like.userId ? like.userId.username : "unknown",
    }));

    return res.json({ userLikes, hasMorePages, success: true });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

module.exports = {
  getPost,
  getPosts,
  createPost,
  updatePost,
  deletePost,
  votePost,
  likePost,
  unlikePost,
  getUserLikedPosts,
  getUserLikes,
};
