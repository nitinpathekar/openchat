import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AnswerCard from "../components/AnswerCard";
import { getPost, votePost, getComments, createComment, deletePost } from "../api";
import { UpvoteIcon, DownvoteIcon } from "../components/VoteIcons";
import { FaCommentAlt, FaShare, FaTrash } from "react-icons/fa";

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

function PostDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Post voting local state
  const [score, setScore] = useState(0);
  const [userVote, setUserVote] = useState(0);
  const [copied, setCopied] = useState(false);

  // Top-level comment composer state
  const [commentContent, setCommentContent] = useState("");
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState("");

  const fetchPost = useCallback(async () => {
    try {
      const res = await getPost(id);
      setPost(res.data);
      setScore(typeof res.data.score === "number" ? res.data.score : (res.data.likeCount || 0));
      setUserVote(res.data.userVote !== undefined ? res.data.userVote : (res.data.liked ? 1 : 0));
    } catch {
      setError("Post not found or has been deleted.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchComments = useCallback(async () => {
    try {
      const res = await getComments(id);
      setComments(res.data || []);
    } catch {
      setComments([]);
    }
  }, [id]);

  useEffect(() => {
    fetchPost();
    fetchComments();
  }, [fetchPost, fetchComments]);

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
      const res = await votePost(id, direction);
      if (res.data) {
        setScore(res.data.score);
        setUserVote(res.data.userVote);
      }
    } catch (err) {
      setUserVote(userVote);
      setScore(score);
      alert(err.response?.data?.error || "Vote failed.");
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDeletePost = async () => {
    if (!window.confirm("Delete this post? This cannot be undone.")) return;
    try {
      await deletePost(id);
      navigate("/");
    } catch (err) {
      alert(err.response?.data?.error || "Delete failed.");
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentContent.trim()) return;

    setCommentSubmitting(true);
    setCommentError("");
    try {
      await createComment(id, commentContent.trim());
      setCommentContent("");
      fetchComments();
      fetchPost();
    } catch (err) {
      setCommentError(err.response?.data?.error || "Failed to post comment.");
    } finally {
      setCommentSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="reddit-layout-container">
        <div className="empty-feed-card" style={{ width: "100%" }}>
          <p>Loading post thread...</p>
        </div>
      </main>
    );
  }

  if (error || !post) {
    return (
      <main className="reddit-layout-container">
        <div className="empty-feed-card" style={{ width: "100%", borderColor: "var(--reddit-error)" }}>
          <p style={{ color: "var(--reddit-error)" }}>{error || "Post not found."}</p>
          <Link to="/" className="btn-sidebar-primary" style={{ display: "inline-block", width: "auto", marginTop: "12px" }}>
            Return to Feed
          </Link>
        </div>
      </main>
    );
  }

  const isAuthor = user && (user.userId === post.poster?._id || user.isAdmin);
  const community = post.community || "general";

  return (
    <main className="reddit-layout-container">
      {/* ── Main Post Thread Column ── */}
      <section className="reddit-main-column">
        {/* Full Post Card */}
        <article className="post-detail-container">
          {/* Left Vote Bar */}
          <div className="post-vote-column" style={{ background: "#ffffff" }}>
            <button
              className={`vote-arrow-btn upvote ${userVote === 1 ? "voted" : ""}`}
              onClick={() => handleVote(1)}
              title="Upvote"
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
            >
              <DownvoteIcon />
            </button>
          </div>

          {/* Post Content */}
          <div className="post-detail-body">
            {/* Header: r/community • Posted by u/user • time • flair */}
            <div className="post-card-header">
              <Link to={`/?community=${community}`} className="community-badge">
                r/{community}
              </Link>
              <span>•</span>
              <span>
                Posted by{" "}
                <Link to={`/user/${post.poster?.username || "unknown"}`} className="author-link">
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

            {/* Title */}
            <h1 className="post-detail-title">{post.title}</h1>

            {/* Full Body */}
            <div className="post-detail-text">{post.content}</div>

            {/* Action Bar */}
            <div className="post-action-bar">
              <div className="post-action-btn">
                <FaCommentAlt />
                <span>{comments.length} Comments</span>
              </div>

              <button className="post-action-btn" onClick={handleShare}>
                <FaShare />
                <span>{copied ? "Link Copied!" : "Share"}</span>
              </button>

              {isAuthor && (
                <button className="post-action-btn delete" onClick={handleDeletePost}>
                  <FaTrash />
                  <span>Delete</span>
                </button>
              )}
            </div>
          </div>
        </article>

        {/* ── Top-Level Comment Composer ── */}
        <div className="comment-composer-box">
          {user ? (
            <form onSubmit={handleCommentSubmit}>
              <div className="comment-composer-header">
                Comment as <span>u/{user.username}</span>
              </div>

              <textarea
                className="comment-textarea"
                placeholder="What are your thoughts?"
                value={commentContent}
                onChange={(e) => setCommentContent(e.target.value)}
                rows={4}
                required
              />

              {commentError && (
                <p className="field-error-msg" style={{ margin: "6px 0" }}>
                  {commentError}
                </p>
              )}

              <div className="comment-submit-bar">
                <button
                  type="submit"
                  className="btn-comment-submit"
                  disabled={commentSubmitting || !commentContent.trim()}
                >
                  {commentSubmitting ? "Posting..." : "Comment"}
                </button>
              </div>
            </form>
          ) : (
            <div style={{ textAlign: "center", padding: "12px 0" }}>
              <p style={{ color: "var(--reddit-meta)", marginBottom: "8px" }}>
                Log in or sign up to leave a comment
              </p>
              <div style={{ display: "inline-flex", gap: "10px" }}>
                <Link to="/login" className="btn-login-nav">
                  Log In
                </Link>
                <Link to="/register" className="btn-register-nav">
                  Sign Up
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* ── Threaded Comments Section ── */}
        <div className="comment-thread-wrapper">
          {comments.length === 0 ? (
            <div className="empty-feed-card">
              <p>No comments yet. Be the first to share what you think!</p>
            </div>
          ) : (
            comments.map((c) => (
              <AnswerCard
                key={c._id}
                comment={c}
                postId={id}
                onRefresh={() => {
                  fetchComments();
                  fetchPost();
                }}
              />
            ))
          )}
        </div>
      </section>

      {/* ── Right Sidebar Column ── */}
      <aside className="reddit-sidebar-column">
        <div className="sidebar-card">
          <div className="sidebar-card-banner" />
          <div className="sidebar-card-header">
            <span>r/{community}</span>
          </div>
          <div className="sidebar-card-body">
            <p>
              Official student forum for <strong>r/{community}</strong>. Join the conversation and help your fellow classmates!
            </p>
            <div className="sidebar-stats-row">
              <div className="stat-item-block">
                <span className="stat-number">1.2k</span>
                <span className="stat-label">Members</span>
              </div>
              <div className="stat-item-block">
                <span className="stat-number" style={{ color: "#22c55e" }}>● 48</span>
                <span className="stat-label">Online</span>
              </div>
            </div>
            <Link to="/posts/create" className="btn-sidebar-primary">
              Create Post in r/{community}
            </Link>
          </div>
        </div>

        <div className="sidebar-card">
          <div className="sidebar-card-header">
            <span>Reddit Thread Guidelines</span>
          </div>
          <div className="sidebar-card-body">
            <ol className="sidebar-rules-list">
              <li>Upvote insightful and well-explained solutions.</li>
              <li>Downvote spam, misinformation, or irrelevant content.</li>
              <li>Use the inline reply button to reply to specific comments.</li>
            </ol>
          </div>
        </div>
      </aside>
    </main>
  );
}

export default PostDetailPage;
