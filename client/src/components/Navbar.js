import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FaRedditAlien, FaSearch, FaPlus, FaUser, FaSignOutAlt } from "react-icons/fa";

function Navbar({ onSearch }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(searchTerm.trim());
    } else {
      navigate(`/?search=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate("/");
  };

  return (
    <header id="reddit-navbar">
      {/* Brand / Logo */}
      <Link to="/" className="nav-brand-container">
        <div className="reddit-logo-icon">
          <FaRedditAlien />
        </div>
        <div className="reddit-brand-text">
          student<span>reddit</span>
        </div>
      </Link>

      {/* Global Search */}
      <form onSubmit={handleSearchSubmit} className="nav-search-box">
        <FaSearch className="nav-search-icon" />
        <input
          type="text"
          className="nav-search-input"
          placeholder="Search Student Reddit..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </form>

      {/* Actions */}
      <div className="nav-actions">
        {user ? (
          <>
            <Link to="/posts/create" className="btn-create-nav primary">
              <FaPlus />
              <span>Create</span>
            </Link>

            {/* User Dropdown */}
            <div className="nav-user-menu" ref={dropdownRef}>
              <button
                className="user-profile-trigger"
                onClick={() => setDropdownOpen((prev) => !prev)}
                aria-expanded={dropdownOpen}
              >
                <div className="user-avatar-circle">
                  {user.username ? user.username[0].toUpperCase() : "U"}
                </div>
                <div className="user-meta-header">
                  <span className="user-name-title">u/{user.username}</span>
                  <span className="user-karma-badge">Student Member</span>
                </div>
              </button>

              {dropdownOpen && (
                <div className="user-dropdown-menu">
                  <Link
                    to={`/user/${user.username}`}
                    className="user-dropdown-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <FaUser />
                    <span>My Profile</span>
                  </Link>
                  <button
                    className="user-dropdown-item logout"
                    onClick={handleLogout}
                  >
                    <FaSignOutAlt />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="nav-auth-links">
            <Link to="/login" className="btn-login-nav">
              Log In
            </Link>
            <Link to="/register" className="btn-register-nav">
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

export default Navbar;
