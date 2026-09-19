import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { votePost, deletePost } from "../api";
import { FaCommentAlt, FaShare, FaTrash, FaBookmark } from "react-icons/fa";
import { UpvoteIcon, DownvoteIcon } from "./VoteIcons";

// Map flair string to clean CSS class
const getFlairClass = (flair) => {
  if (!flair) return "flair-default";
  const f = flair.toLowerCase().replace(/[^a-z]/g, "");
  if (f.includes("discuss")) return "flair-discussion";
  if (f.includes("quest") || f.includes("doubt")) return "flair-question";
  if (f.includes("proj")) return "flair-project";
  if (f.includes("resourc") || f.includes("study")) return "flair-resource";
  if (f.includes("exam")) return "flair-examprep";
  if (f.includes("career")) return "flair-career";
  if (f.includes("announce")) return "flair-announcement";
  return "flair-default";
};

// Calculate relative time (e.g., '2 hours ago')
const timeAgo = (dateStr) => {
  const date = new Date(dateStr);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);

  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
};

function PostCard({ post, onVote, onDelete, onSelectCommunity }) {
  const { user } = useAuth();

  // Local optimistic state for instant UI response
  const [score, setScore] = useState(
    typeof post.score === "number" ? post.score : (post.likeCount || 0)
  );
  const [userVote, setUserVote] = useState(
    post.userVote !== undefined ? post.userVote : (post.liked ? 1 : 0)
  );
  const [copied, setCopied] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleVote = async (direction) => {
    if (!user) {
      alert("Please log in to vote.");
      return;
    }

    // Calculate optimistic new vote and score
    let nextVote = userVote === direction ? 0 : direction;
    let scoreDiff = nextVote - userVote;

    setUserVote(nextVote);
    setScore((prev) => prev + scoreDiff);

    try {
      const res = await votePost(post._id, direction);
      if (res.data) {
        setScore(res.data.score);
        setUserVote(res.data.userVote);
      }
      if (onVote) onVote();
    } catch (err) {
      // Revert on failure
      setUserVote(userVote);
      setScore(score);
      alert(err.response?.data?.error || "Failed to submit vote.");
    }
  };

  const handleShare = (e) => {
    e.preventDefault();
    const url = `${window.location.origin}/posts/${post._id}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDelete = async (e) => {
    e.preventDefault();
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    setIsDeleting(true);
    try {
      await deletePost(post._id);
      if (onDelete) onDelete(post._id);
      else if (onVote) onVote();
    } catch (err) {
      alert(err.response?.data?.error || "Delete failed.");
    } finally {
      setIsDeleting(false);
    }
  };

  const isAuthor = user && (user.userId === post.poster?._id || user.isAdmin);
  const community = post.community || "general";

  return (
    <article className="reddit-post-card" id={`post-${post._id}`}>
      {/* ── Left Vote Gutter ── */}
      <div className="post-vote-column">
        <button
          className={`vote-arrow-btn upvote ${userVote === 1 ? "voted" : ""}`}
          onClick={() => handleVote(1)}
          title="Upvote"
          aria-label="Upvote"
        >
          <UpvoteIcon />
        </button>

        <span
          className={`post-vote-score ${
            userVote === 1 ? "upvoted" : userVote === -1 ? "downvoted" : ""
          }`}
        >
          {score}
        </span>

        <button
          className={`vote-arrow-btn downvote ${userVote === -1 ? "voted" : ""}`}
          onClick={() => handleVote(-1)}
          title="Downvote"
          aria-label="Downvote"
        >
          <DownvoteIcon />
        </button>
      </div>

      {/* ── Main Content Area ── */}
      <div className="post-content-area">
        {/* Header line: r/community • Posted by u/user • time • flair */}
        <div className="post-card-header">
          <Link
            to={`/?community=${community}`}
            className="community-badge"
            onClick={(e) => {
              if (onSelectCommunity) {
                e.preventDefault();
                onSelectCommunity(community);
              }
            }}
          >
            r/{community}
          </Link>
          <span>•</span>
          <span>
            Posted by{" "}
            <Link
              to={`/user/${post.poster?.username || "anonymous"}`}
              className="author-link"
            >
              u/{post.poster?.username || "unknown"}
            </Link>
          </span>
          <span>{timeAgo(post.createdAt)}</span>
          {post.edited && <span>(edited)</span>}

          {post.flair && (
            <span className={`flair-pill ${getFlairClass(post.flair)}`}>
              {post.flair}
            </span>
          )}
        </div>

        {/* Post Title */}
        <Link to={`/posts/${post._id}`}>
          <h2 className="post-card-title">{post.title}</h2>
        </Link>

        {/* Text Preview */}
        {post.content && (
          <Link to={`/posts/${post._id}`}>
            <p className="post-card-body-preview">{post.content}</p>
          </Link>
        )}

        {/* Bottom Actions Bar */}
        <div className="post-action-bar">
          <Link to={`/posts/${post._id}`} className="post-action-btn">
            <FaCommentAlt />
            <span>{post.commentCount || 0} Comments</span>
          </Link>

          <button className="post-action-btn" onClick={handleShare}>
            <FaShare />
            <span>{copied ? "Link Copied!" : "Share"}</span>
          </button>

          <button className="post-action-btn" title="Save post">
            <FaBookmark />
            <span>Save</span>
          </button>

          {isAuthor && (
            <button
              className="post-action-btn delete"
              onClick={handleDelete}
              disabled={isDeleting}
              title="Delete post"
            >
              <FaTrash />
              <span>{isDeleting ? "Deleting..." : "Delete"}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default PostCard;
