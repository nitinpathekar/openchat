const express = require("express");
const router = express.Router();
const postControllers = require("../controllers/postControllers");
const { verifyToken, optionallyVerifyToken } = require("../middleware/auth");

router.get("/", optionallyVerifyToken, postControllers.getPosts);
router.post("/", verifyToken, postControllers.createPost);

router.get("/:id", optionallyVerifyToken, postControllers.getPost);
router.patch("/:id", verifyToken, postControllers.updatePost);
router.delete("/:id", verifyToken, postControllers.deletePost);

// Reddit vote route (supports direction: 1 or -1)
router.post("/:id/vote", verifyToken, postControllers.votePost);
router.post("/vote/:id", verifyToken, postControllers.votePost);

// Legacy like / unlike routes for backward compatibility
router.post("/like/:id", verifyToken, postControllers.likePost);
router.delete("/like/:id", verifyToken, postControllers.unlikePost);
router.get(
  "/liked/:id",
  optionallyVerifyToken,
  postControllers.getUserLikedPosts
);
router.get("/like/:postId/users", postControllers.getUserLikes);

module.exports = router;
