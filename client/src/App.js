import React from "react";
import { BrowserRouter, Routes, Route, useParams, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./components/PrivateRoute";
import Navbar from "./components/Navbar";

import HomePage from "./pages/HomePage";
import PostDetailPage from "./pages/PostDetailPage";
import CreatePostPage from "./pages/CreatePostPage";
import UserProfilePage from "./pages/UserProfilePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

// Helper wrapper to redirect /r/:community to /?community=:community
function SubredditRedirect() {
  const { community } = useParams();
  return <Navigate to={`/?community=${community}`} replace />;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          {/* Main Feed */}
          <Route path="/" element={<HomePage />} />
          <Route path="/r/:community" element={<SubredditRedirect />} />

          {/* Post Detail Thread */}
          <Route path="/posts/:id" element={<PostDetailPage />} />

          {/* Create Post (Protected) */}
          <Route
            path="/posts/create"
            element={
              <PrivateRoute>
                <CreatePostPage />
              </PrivateRoute>
            }
          />

          {/* User Profile */}
          <Route path="/user/:username" element={<UserProfilePage />} />

          {/* Auth */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Catch-all fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
