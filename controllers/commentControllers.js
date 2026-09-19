const Comment = require("../models/Comment");
const CommentLike = require("../models/CommentLike");
const mongoose = require("mongoose");
const Post = require("../models/Post");
const paginate = require("../util/paginate");
const cooldown = new Set();

const createComment = async (req, res) => {
  try {
    const postId = req.params.id;
    const { content, parentId, userId } = req.body;

    const post = await Post.findById(postId);

    if (!post) {
      throw new Error("Post not found");
    }

    if (cooldown.has(userId)) {
      throw new Error(
        "You are commenting too frequently. Please try again shortly."
      );
    }

    cooldown.add(userId);
    setTimeout(() => {
      cooldown.delete(userId);
    }, 10000);

    const comment = await Comment.create({
      content,
      parent: parentId || null,
      post: postId,
      commenter: userId,
      score: 1, // Reddit auto-upvotes author's comment
      upvotes: 1,
      downvotes: 0,
    });

    // Record author's upvote
    await CommentLike.create({
      commentId: comment._id,
      userId,
      vote: 1,
    });

    post.commentCount = (await Comment.find({ post: postId })).length;
    await post.save();

    await Comment.populate(comment, { path: "commenter", select: "-password" });

    const commentObj = comment.toObject();
    commentObj.userVote = 1;
    commentObj.children = [];

    return res.json(commentObj);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

const getPostComments = async (req, res) => {
  try {
    const postId = req.params.id;
    const { userId } = req.body;

    const comments = await Comment.find({ post: postId })
      .populate("commenter", "-password")
      .sort("-createdAt")
      .lean();

    // Map user votes if logged in
    let userVotesMap = {};
    if (userId) {
      const commentIds = comments.map((c) => c._id);
      const userVotes = await CommentLike.find({
        userId,
        commentId: { $in: commentIds },
      });
      userVotes.forEach((uv) => {
        userVotesMap[uv.commentId.toString()] = uv.vote;
      });
    }

    let commentParents = {};
    let rootComments = [];

    for (let i = 0; i < comments.length; i++) {
      let comment = comments[i];
      comment.score = typeof comment.score === "number" ? comment.score : 0;
      comment.userVote = userVotesMap[comment._id.toString()] || 0;
      comment.children = [];
      commentParents[comment._id.toString()] = comment;
    }

    for (let i = 0; i < comments.length; i++) {
      const comment = comments[i];
      if (comment.parent && commentParents[comment.parent.toString()]) {
        let parent = commentParents[comment.parent.toString()];
        parent.children.push(comment);
      } else {
        rootComments.push(comment);
      }
    }

    // Sort by score desc or createdAt desc
    rootComments.sort((a, b) => (b.score || 0) - (a.score || 0));

    return res.json(rootComments);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

const voteComment = async (req, res) => {
  try {
    const commentId = req.params.id;
    const { userId } = req.body;
    let { direction } = req.body;

    direction = parseInt(direction, 10);
    if (direction !== 1 && direction !== -1) {
      throw new Error("Invalid vote direction. Must be 1 or -1.");
    }

    const comment = await Comment.findById(commentId);
    if (!comment) {
      throw new Error("Comment not found");
    }

    const existingVote = await CommentLike.findOne({ commentId, userId });
    let newUserVote = 0;

    if (existingVote) {
      if (existingVote.vote === direction) {
        // Toggle off
        await existingVote.remove();
        newUserVote = 0;
      } else {
        // Switch vote
        existingVote.vote = direction;
        await existingVote.save();
        newUserVote = direction;
      }
    } else {
      await CommentLike.create({
        commentId,
        userId,
        vote: direction,
      });
      newUserVote = direction;
    }

    // Recalculate
    const allVotes = await CommentLike.find({ commentId });
    let upvotes = 0;
    let downvotes = 0;
    allVotes.forEach((v) => {
      if (v.vote === 1) upvotes++;
      else if (v.vote === -1) downvotes++;
    });

    const newScore = upvotes - downvotes;
    comment.upvotes = upvotes;
    comment.downvotes = downvotes;
    comment.score = newScore;
    await comment.save();

    return res.json({
      success: true,
      score: newScore,
      userVote: newUserVote,
      upvotes,
      downvotes,
    });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

const getUserComments = async (req, res) => {
  try {
    const userId = req.params.id;
    let { page, sortBy } = req.query;

    if (!sortBy) sortBy = "-createdAt";
    if (!page) page = 1;

    let comments = await Comment.find({ commenter: userId })
      .sort(sortBy)
      .populate("post");

    return res.json(comments);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

const updateComment = async (req, res) => {
  try {
    const commentId = req.params.id;
    const { userId, content, isAdmin } = req.body;

    if (!content) {
      throw new Error("Content is required");
    }

    const comment = await Comment.findById(commentId);

    if (!comment) {
      throw new Error("Comment not found");
    }

    if (comment.commenter != userId && !isAdmin) {
      throw new Error("Not authorized to update comment");
    }

    comment.content = content;
    comment.edited = true;
    await comment.save();

    return res.status(200).json(comment);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

const deleteComment = async (req, res) => {
  try {
    const commentId = req.params.id;
    const { userId, isAdmin } = req.body;

    const comment = await Comment.findById(commentId);

    if (!comment) {
      throw new Error("Comment not found");
    }

    if (comment.commenter != userId && !isAdmin) {
      throw new Error("Not authorized to delete comment");
    }

    const postId = comment.post;
    await comment.remove();
    await CommentLike.deleteMany({ commentId });

    const post = await Post.findById(postId);
    if (post) {
      post.commentCount = (await Comment.find({ post: postId })).length;
      await post.save();
    }

    return res.status(200).json(comment);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

module.exports = {
  createComment,
  getPostComments,
  voteComment,
  getUserComments,
  updateComment,
  deleteComment,
};
