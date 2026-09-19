import React, { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PostCard from "../components/PostCard";
import { getUserProfile, updateUserBio } from "../api";
import { FaBirthdayCake, FaStar, FaEdit, FaCheck } from "react-icons/fa";

function UserProfilePage() {
  const { username } = useParams();
  const { user: currentUser } = useAuth();

  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingBio, setEditingBio] = useState(false);
  const [bioInput, setBioInput] = useState("");
  const [bioSaving, setBioSaving] = useState(false);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getUserProfile(username);
      setProfileData(res.data);
      setBioInput(res.data.user.biography || "");
    } catch {
      setError("User profile not found.");
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleSaveBio = async () => {
    if (!currentUser) return;
    setBioSaving(true);
    try {
      await updateUserBio(currentUser.userId, bioInput.trim());
      setProfileData((prev) => ({
        ...prev,
        user: { ...prev.user, biography: bioInput.trim() },
      }));
      setEditingBio(false);
    } catch {
      alert("Failed to save bio.");
    } finally {
      setBioSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-container">
        <div className="empty-feed-card" style={{ width: "100%" }}>
          <p>Loading user profile...</p>
        </div>
      </div>
    );
  }

  if (error || !profileData) {
    return (
      <div className="profile-container">
        <div className="empty-feed-card" style={{ width: "100%", borderColor: "var(--reddit-error)" }}>
          <p style={{ color: "var(--reddit-error)" }}>{error || "User not found."}</p>
          <Link to="/" className="btn-sidebar-primary" style={{ display: "inline-block", width: "auto", marginTop: "12px" }}>
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const { user, karma, posts } = profileData;
  const isSelf = currentUser && currentUser.username === user.username;
  const joinDate = new Date(user.createdAt).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="profile-container">
      {/* ── Left / Main Feed of User's Posts ── */}
      <section className="profile-main-feed">
        <div className="reddit-sort-bar">
          <span style={{ fontWeight: 700, fontSize: "14px", color: "var(--reddit-text)" }}>
            Posts by u/{user.username} ({posts.count})
          </span>
        </div>

        {posts.data.length === 0 ? (
          <div className="empty-feed-card">
            <h3>No posts yet</h3>
            <p>u/{user.username} hasn't posted anything to Student Reddit yet.</p>
          </div>
        ) : (
          posts.data.map((post) => (
            <PostCard key={post._id} post={post} onVote={fetchProfile} onDelete={fetchProfile} />
          ))
        )}
      </section>

      {/* ── Right / User Details Card ── */}
      <aside className="profile-sidebar">
        <div className="profile-card">
          <div className="profile-banner" />
          <div className="profile-info-body">
            <div className="profile-avatar-large">
              {user.username ? user.username[0].toUpperCase() : "U"}
            </div>

            <h1 className="profile-username-title">u/{user.username}</h1>
            <span style={{ fontSize: "12px", color: "var(--reddit-meta)" }}>
              Student Forum Member
            </span>

            {/* Karma & Stats */}
            <div className="sidebar-stats-row">
              <div className="stat-item-block">
                <span className="stat-number" style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <FaStar color="#ffb000" size={14} /> {karma || 0}
                </span>
                <span className="stat-label">Karma</span>
              </div>
              <div className="stat-item-block">
                <span className="stat-number">{posts.count || 0}</span>
                <span className="stat-label">Contributions</span>
              </div>
            </div>

            {/* Cake Day */}
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", color: "var(--reddit-meta)", marginBottom: "12px" }}>
              <FaBirthdayCake />
              <span>Cake day: {joinDate}</span>
            </div>

            {/* Bio Section */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                <span style={{ fontSize: "12px", fontWeight: 700 }}>About</span>
                {isSelf && !editingBio && (
                  <button
                    onClick={() => setEditingBio(true)}
                    style={{ fontSize: "11px", color: "var(--reddit-orange)", display: "flex", alignItems: "center", gap: "4px" }}
                  >
                    <FaEdit /> Edit
                  </button>
                )}
              </div>

              {editingBio ? (
                <div>
                  <textarea
                    className="comment-textarea"
                    rows={3}
                    value={bioInput}
                    onChange={(e) => setBioInput(e.target.value)}
                    placeholder="Tell classmates about yourself, courses, interests..."
                    maxLength={250}
                  />
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "6px", marginTop: "6px" }}>
                    <button
                      className="post-action-btn"
                      onClick={() => {
                        setBioInput(user.biography || "");
                        setEditingBio(false);
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      className="btn-comment-submit"
                      onClick={handleSaveBio}
                      disabled={bioSaving}
                    >
                      <FaCheck /> {bioSaving ? "Saving..." : "Save"}
                    </button>
                  </div>
                </div>
              ) : (
                <p className="profile-bio-text">
                  {user.biography || "No bio yet. Student member on Student Reddit."}
                </p>
              )}
            </div>

            {isSelf && (
              <Link to="/posts/create" className="btn-sidebar-primary">
                New Post
              </Link>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

export default UserProfilePage;
