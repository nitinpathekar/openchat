import axios from "axios";
import { BASE_URL } from "../config";

// ─── Helper: build headers with JWT ───────────────────────────────────────────
const authHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { "x-access-token": token } : {};
};

// ─── Auth ──────────────────────────────────────────────────────────────────────
export const registerUser = (username, email, password) =>
  axios.post(`${BASE_URL}/api/users/register`, { username, email, password });

export const loginUser = (email, password) =>
  axios.post(`${BASE_URL}/api/users/login`, { email, password });

// ─── Posts ─────────────────────────────────────────────────────────────────────
export const getPosts = (params = {}) =>
  axios.get(`${BASE_URL}/api/posts`, {
    headers: authHeaders(),
    params,
  });

export const getPost = (postId) =>
  axios.get(`${BASE_URL}/api/posts/${postId}`, {
    headers: authHeaders(),
  });

export const createPost = (titleOrData, content, community = "general", flair = "Discussion") => {
  let body = {};
  if (typeof titleOrData === "object" && titleOrData !== null) {
    body = titleOrData;
  } else {
    body = {
      title: titleOrData,
      content,
      community: community || "general",
      flair: flair || "Discussion",
    };
  }
  return axios.post(`${BASE_URL}/api/posts`, body, { headers: authHeaders() });
};

export const deletePost = (postId) =>
  axios.delete(`${BASE_URL}/api/posts/${postId}`, {
    headers: authHeaders(),
  });

// Reddit Upvote / Downvote (direction: 1 for upvote, -1 for downvote)
export const votePost = (postId, direction) =>
  axios.post(
    `${BASE_URL}/api/posts/${postId}/vote`,
    { direction },
    { headers: authHeaders() }
  );

export const likePost = (postId) => votePost(postId, 1);
export const unlikePost = (postId) => votePost(postId, 1);

// ─── Comments ──────────────────────────────────────────────────────────────────
export const getComments = (postId) =>
  axios.get(`${BASE_URL}/api/comments/post/${postId}`, {
    headers: authHeaders(),
  });

// parentId is optional — pass it to create a nested reply
export const createComment = (postId, content, parentId = null) =>
  axios.post(
    `${BASE_URL}/api/comments/${postId}`,
    { content, parentId },
    { headers: authHeaders() }
  );

export const deleteComment = (commentId) =>
  axios.delete(`${BASE_URL}/api/comments/${commentId}`, {
    headers: authHeaders(),
  });

export const voteComment = (commentId, direction) =>
  axios.post(
    `${BASE_URL}/api/comments/${commentId}/vote`,
    { direction },
    { headers: authHeaders() }
  );

// ─── Users ─────────────────────────────────────────────────────────────────────
export const getUserProfile = (username) =>
  axios.get(`${BASE_URL}/api/users/${username}`);

export const updateUserBio = (userId, biography) =>
  axios.patch(
    `${BASE_URL}/api/users/${userId}`,
    { biography },
    { headers: authHeaders() }
  );
