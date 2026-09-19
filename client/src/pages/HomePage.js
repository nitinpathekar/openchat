import React, { useState, useEffect, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PostCard from "../components/PostCard";
import { getPosts } from "../api";
import {
  FaFire,
  FaClock,
  FaTrophy,
  FaRocket,
  FaPlus,
  FaGraduationCap,
  FaCode,
  FaQuestionCircle,
  FaBookOpen,
  FaBriefcase,
  FaUsers,
} from "react-icons/fa";

// Predefined student communities with icons and descriptions
export const COMMUNITIES = [
  { id: "all", name: "r/all", label: "All", icon: <FaRocket /> },
  { id: "general", name: "r/general", label: "General", icon: <FaUsers /> },
  { id: "compsci", name: "r/compsci", label: "Computer Science", icon: <FaCode /> },
  { id: "askstudents", name: "r/askstudents", label: "Ask Students", icon: <FaQuestionCircle /> },
  { id: "exams", name: "r/exams", label: "Exams & Study", icon: <FaBookOpen /> },
  { id: "career", name: "r/career", label: "Career & Internships", icon: <FaBriefcase /> },
  { id: "campus", name: "r/campus", label: "Campus Life", icon: <FaGraduationCap /> },
];

function HomePage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // URL-driven or default state
  const communityParam = searchParams.get("community") || "all";
  const searchParam = searchParams.get("search") || "";

  const [posts, setPosts] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [community, setCommunity] = useState(communityParam);
  const [sortBy, setSortBy] = useState("hot");
  const [page, setPage] = useState(1);

  // Sync URL params to local state
  useEffect(() => {
    if (communityParam !== community) {
      setCommunity(communityParam);
      setPage(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [communityParam]);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = {
        page,
        sortBy,
      };
      if (community && community !== "all") {
        params.community = community;
      }
      if (searchParam) {
        params.search = searchParam;
      }

      const res = await getPosts(params);
      setPosts(res.data.data || []);
      setTotalCount(res.data.count || 0);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      setError("Failed to load feed. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, community, searchParam]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleSelectCommunity = (commId) => {
    setCommunity(commId);
    setPage(1);
    setSearchParams(
      commId === "all"
        ? (searchParam ? { search: searchParam } : {})
        : searchParam
        ? { community: commId, search: searchParam }
        : { community: commId }
    );
  };

  const handleSortChange = (mode) => {
    setSortBy(mode);
    setPage(1);
  };

  return (
    <main className="reddit-layout-container">
      {/* ── Left / Main Feed Column ── */}
      <section className="reddit-main-column">
        {/* Quick "Create Post" Banner */}
        {user && (
          <div className="quick-create-card">
            <div className="user-avatar-circle">
              {user.username ? user.username[0].toUpperCase() : "U"}
            </div>
            <Link to="/posts/create" className="quick-create-input">
              Create a post in Student Reddit...
            </Link>
            <Link to="/posts/create" className="post-action-btn primary" title="Create Post">
              <FaPlus />
            </Link>
          </div>
        )}

        {/* Community Filter Pills */}
        <div className="community-filter-bar">
          {COMMUNITIES.map((c) => (
            <button
              key={c.id}
              className={`community-chip ${community === c.id ? "active" : ""}`}
              onClick={() => handleSelectCommunity(c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>

        {/* Sort Bar (Hot, New, Top) */}
        <div className="reddit-sort-bar">
          <button
            className={`sort-btn ${sortBy === "hot" ? "active" : ""}`}
            onClick={() => handleSortChange("hot")}
          >
            <FaFire color={sortBy === "hot" ? "var(--reddit-orange)" : "inherit"} />
            <span>Hot</span>
          </button>

          <button
            className={`sort-btn ${sortBy === "new" ? "active" : ""}`}
            onClick={() => handleSortChange("new")}
          >
            <FaClock color={sortBy === "new" ? "var(--reddit-orange)" : "inherit"} />
            <span>New</span>
          </button>

          <button
            className={`sort-btn ${sortBy === "top" ? "active" : ""}`}
            onClick={() => handleSortChange("top")}
          >
            <FaTrophy color={sortBy === "top" ? "var(--reddit-orange)" : "inherit"} />
            <span>Top</span>
          </button>

          {searchParam && (
            <span style={{ marginLeft: "auto", fontSize: "12px", color: "var(--reddit-meta)" }}>
              Searching: "<strong>{searchParam}</strong>"
            </span>
          )}
        </div>

        {/* Loading / Error States */}
        {loading && (
          <div className="empty-feed-card">
            <p>Loading posts...</p>
          </div>
        )}

        {error && (
          <div className="empty-feed-card" style={{ borderColor: "var(--reddit-error)" }}>
            <p style={{ color: "var(--reddit-error)" }}>{error}</p>
          </div>
        )}

        {/* Post Feed */}
        {!loading && !error && posts.length === 0 && (
          <div className="empty-feed-card">
            <h3>No posts found</h3>
            <p>
              {community !== "all"
                ? `There are no posts in r/${community} yet.`
                : "There are no posts in this feed yet."}{" "}
              Be the first to create one!
            </p>
            <Link
              to="/posts/create"
              className="btn-sidebar-primary"
              style={{ display: "inline-block", width: "auto", marginTop: "14px" }}
            >
              Create Post
            </Link>
          </div>
        )}

        {!loading &&
          !error &&
          posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onVote={fetchPosts}
              onDelete={fetchPosts}
              onSelectCommunity={handleSelectCommunity}
            />
          ))}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="reddit-pagination">
            <button
              className="pagination-btn"
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
            >
              Previous
            </button>
            <span style={{ fontSize: "13px", fontWeight: 600 }}>
              Page {page} of {totalPages}
            </span>
            <button
              className="pagination-btn"
              disabled={page === totalPages}
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
            >
              Next
            </button>
          </div>
        )}
      </section>

      {/* ── Right / Reddit Sidebar Column ── */}
      <aside className="reddit-sidebar-column">
        {/* About Community Box */}
        <div className="sidebar-card">
          <div className="sidebar-card-banner" />
          <div className="sidebar-card-header">
            <span>
              {community === "all" ? "r/StudentReddit" : `r/${community}`}
            </span>
          </div>
          <div className="sidebar-card-body">
            <p>
              Welcome to <strong>Student Reddit</strong> — the platform for
              students to share questions, coursework solutions, exam tips, and
              campus conversations.
            </p>

            <div className="sidebar-stats-row">
              <div className="stat-item-block">
                <span className="stat-number">{totalCount || 42}</span>
                <span className="stat-label">Posts</span>
              </div>
              <div className="stat-item-block">
                <span className="stat-number">1.4k</span>
                <span className="stat-label">Students</span>
              </div>
              <div className="stat-item-block">
                <span className="stat-number" style={{ color: "#22c55e" }}>
                  ● 94
                </span>
                <span className="stat-label">Online</span>
              </div>
            </div>

            <Link to="/posts/create" className="btn-sidebar-primary">
              Create Post
            </Link>
          </div>
        </div>

        {/* Top Communities Widget */}
        <div className="sidebar-card">
          <div className="sidebar-card-header">
            <span>Popular Communities</span>
          </div>
          <div className="sidebar-community-list">
            {COMMUNITIES.filter((c) => c.id !== "all").map((comm) => (
              <div key={comm.id} className="sidebar-community-item">
                <div className="sidebar-community-info">
                  <div className="community-icon-dot">
                    {comm.name[2].toUpperCase()}
                  </div>
                  <Link
                    to={`/?community=${comm.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleSelectCommunity(comm.id);
                    }}
                  >
                    {comm.name}
                  </Link>
                </div>
                <button
                  className="btn-join-chip"
                  onClick={() => handleSelectCommunity(comm.id)}
                >
                  View
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Forum Rules Widget */}
        <div className="sidebar-card">
          <div className="sidebar-card-header">
            <span>Student Reddit Rules</span>
          </div>
          <div className="sidebar-card-body">
            <ol className="sidebar-rules-list">
              <li>Remember the human & be courteous to classmates.</li>
              <li>Ask specific coursework doubts in <code>r/askstudents</code>.</li>
              <li>Tag your post with the appropriate flair.</li>
              <li>Search existing threads before posting duplicates.</li>
              <li>No academic dishonesty or cheating solicitation.</li>
            </ol>
          </div>
        </div>
      </aside>
    </main>
  );
}

export default HomePage;
