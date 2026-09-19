import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { voteComment, deleteComment, createComment } from "../api";
import { UpvoteIcon, DownvoteIcon } from "./VoteIcons";
import { FaReply, FaTrash } from "react-icons/fa";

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
  return `${Math.floor(days / 30)}mo ago`;
};

function AnswerCard({ comment, postId, onRefresh }) {
  const { user } = useAuth();

  const [score, setScore] = useState(comment.score || 0);
  const [userVote, setUserVote] = useState(comment.userVote || 0);
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const [replyError, setReplyError] = useState("");

  const handleVote = async (direction) => {
    if (!user) {
      alert("Please log in to vote.");
      return;
    }

    let nextVote = userVote === direction ? 0 : direction;
    let scoreDiff = nextVote - userVote;

    setUserVote(nextVote);
    setScore((prev) => prev + scoreDiff);

    try {
      const res = await voteComment(comment._id, direction);
      if (res.data) {
        setScore(res.data.score);
        setUserVote(res.data.userVote);
      }
    } catch (err) {
      setUserVote(userVote);
      setScore(score);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await deleteComment(comment._id);
      if (onRefresh) onRefresh();
    } catch (err) {
      alert(err.response?.data?.error || "Delete failed.");
    }
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    setIsSubmittingReply(true);
    setReplyError("");
    try {
      await createComment(postId, replyText.trim(), comment._id);
      setReplyText("");
      setShowReplyBox(false);
      if (onRefresh) onRefresh();
    } catch (err) {
      setReplyError(err.response?.data?.error || "Failed to submit reply.");
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const canDelete =
    user && (user.userId === comment.commenter?._id || user.isAdmin);

  const authorName = comment.commenter?.username || "unknown";

  return (
    <div
      className={`comment-item ${comment.parent ? "nested" : ""}`}
      id={`comment-${comment._id}`}
    >
      {/* ── Comment Header ── */}
      <div className="comment-header">
        <div className="comment-avatar-tiny">
          {authorName[0].toUpperCase()}
        </div>
        <Link to={`/user/${authorName}`} className="comment-author">
          u/{authorName}
        </Link>
        <span>•</span>
        <span>{timeAgo(comment.createdAt)}</span>
        {comment.edited && <span>(edited)</span>}
      </div>

      {/* ── Comment Body ── */}
      <p className="comment-body-text">{comment.content}</p>

      {/* ── Action bar: Voting + Inline Reply + Delete ── */}
      <div className="comment-actions-bar">
        {/* Voting */}
        <div className="comment-vote-group">
          <button
            className={`comment-vote-btn ${userVote === 1 ? "upvoted" : ""}`}
            onClick={() => handleVote(1)}
            title="Upvote"
          >
            <UpvoteIcon size={13} />
          </button>
          <span
            style={{
              color:
                userVote === 1
                  ? "var(--reddit-orange)"
                  : userVote === -1
                  ? "var(--reddit-blue)"
                  : "inherit",
            }}
          >
            {score}
          </span>
          <button
            className={`comment-vote-btn ${userVote === -1 ? "downvoted" : ""}`}
            onClick={() => handleVote(-1)}
            title="Downvote"
          >
            <DownvoteIcon size={13} />
          </button>
        </div>

        {/* Reply Toggle */}
        {user && (
          <button
            className="comment-reply-btn post-action-btn"
            onClick={() => setShowReplyBox((prev) => !prev)}
          >
            <FaReply />
            <span>Reply</span>
          </button>
        )}

        {/* Delete */}
        {canDelete && (
          <button
            className="post-action-btn delete"
            onClick={handleDelete}
            title="Delete comment"
          >
            <FaTrash />
            <span>Delete</span>
          </button>
        )}
      </div>

      {/* ── Inline Reply Box ── */}
      {showReplyBox && (
        <form className="inline-reply-box" onSubmit={handleReplySubmit}>
          <textarea
            className="comment-textarea"
            placeholder={`Reply to u/${authorName}...`}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            rows={3}
            autoFocus
            required
          />
          {replyError && (
            <p className="field-error-msg" style={{ margin: "4px 0" }}>
              {replyError}
            </p>
          )}
          <div className="comment-submit-bar">
            <button
              type="button"
              className="post-action-btn"
              onClick={() => {
                setShowReplyBox(false);
                setReplyText("");
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-comment-submit"
              disabled={isSubmittingReply || !replyText.trim()}
            >
              {isSubmittingReply ? "Posting..." : "Reply"}
            </button>
          </div>
        </form>
      )}

      {/* ── Nested Child Replies ── */}
      {comment.children && comment.children.length > 0 && (
        <div className="comment-children-container">
          {comment.children.map((child) => (
            <AnswerCard
              key={child._id}
              comment={child}
              postId={postId}
              onRefresh={onRefresh}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default AnswerCard;
