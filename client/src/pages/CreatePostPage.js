import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPost } from "../api";
import { COMMUNITIES } from "./HomePage";

const FLAIRS = [
  "Discussion",
  "Question",
  "Project",
  "Resource",
  "Exam Prep",
  "Career",
];

function CreatePostPage() {
  const navigate = useNavigate();

  const [community, setCommunity] = useState("general");
  const [flair, setFlair] = useState("Discussion");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!title.trim()) {
      errs.title = "Title is required.";
    } else if (title.trim().length > 80) {
      errs.title = "Title must be at most 80 characters.";
    }

    if (!content.trim()) {
      errs.content = "Content is required.";
    } else if (content.trim().length > 8000) {
      errs.content = "Content must be at most 8000 characters.";
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const res = await createPost({
        title: title.trim(),
        content: content.trim(),
        community: community || "general",
        flair: flair || "Discussion",
      });

      // Redirect to the newly created post thread
      navigate(`/posts/${res.data._id}`);
    } catch (err) {
      setServerError(
        err.response?.data?.error || "Failed to create post. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="create-post-container">
      {/* ── Left / Form Area ── */}
      <section className="create-post-main">
        <h1 className="create-post-page-title">Create a Post</h1>

        <div className="create-post-card">
          <form onSubmit={handleSubmit} noValidate>
            {/* Community Selector */}
            <div className="community-selector-row">
              <label htmlFor="community-select" style={{ fontSize: "13px", fontWeight: 600 }}>
                Choose a community:
              </label>
              <select
                id="community-select"
                className="community-select-dropdown"
                value={community}
                onChange={(e) => setCommunity(e.target.value)}
              >
                {COMMUNITIES.filter((c) => c.id !== "all").map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Flair Selector */}
            <div style={{ marginBottom: "16px" }}>
              <span style={{ fontSize: "13px", fontWeight: 600, display: "block", marginBottom: "6px" }}>
                Select a flair / tag:
              </span>
              <div className="flair-selector-group">
                {FLAIRS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={`flair-select-chip ${flair === f ? "selected" : ""}`}
                    onClick={() => setFlair(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Title Input */}
            <div style={{ marginBottom: "16px" }}>
              <input
                id="post-title"
                type="text"
                className="form-input-styled"
                placeholder="Title (e.g. How does Dijkstra's algorithm work in Python?)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={80}
              />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "var(--reddit-meta)" }}>
                <span>{errors.title && <span className="field-error-msg">{errors.title}</span>}</span>
                <span>{title.length}/80</span>
              </div>
            </div>

            {/* Content Textarea */}
            <div style={{ marginBottom: "16px" }}>
              <textarea
                id="post-content"
                className="form-textarea-styled"
                placeholder="Text (Describe your question, project, or topic in detail...)"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={9}
                maxLength={8000}
              />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "var(--reddit-meta)" }}>
                <span>{errors.content && <span className="field-error-msg">{errors.content}</span>}</span>
                <span>{content.length}/8000</span>
              </div>
            </div>

            {/* Server Error */}
            {serverError && (
              <p className="field-error-msg" style={{ marginBottom: "14px" }}>
                {serverError}
              </p>
            )}

            {/* Submit Bar */}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button
                type="button"
                className="btn-create-nav"
                onClick={() => navigate(-1)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-comment-submit"
                disabled={submitting}
              >
                {submitting ? "Posting..." : "Post"}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* ── Right / Rules Sidebar ── */}
      <aside className="reddit-sidebar-column">
        <div className="sidebar-card">
          <div className="sidebar-card-header">
            <span>Posting to Student Reddit</span>
          </div>
          <div className="sidebar-card-body">
            <ol className="sidebar-rules-list">
              <li>Remember the human behind every screen.</li>
              <li>Be clear and specific in your post title.</li>
              <li>Tag relevant community so classmates can find it.</li>
              <li>Search before creating duplicate coursework doubts.</li>
              <li>Check your markdown formatting before posting.</li>
            </ol>
          </div>
        </div>
      </aside>
    </div>
  );
}

export default CreatePostPage;
