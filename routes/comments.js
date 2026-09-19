const express = require("express");
const router = express.Router();
const commentControllers = require("../controllers/commentControllers");
const { verifyToken, optionallyVerifyToken } = require("../middleware/auth");

router.patch("/:id", verifyToken, commentControllers.updateComment);
router.post("/:id", verifyToken, commentControllers.createComment);
router.delete("/:id", verifyToken, commentControllers.deleteComment);

// Reddit vote route on comment
router.post("/:id/vote", verifyToken, commentControllers.voteComment);
router.post("/vote/:id", verifyToken, commentControllers.voteComment);

router.get("/post/:id", optionallyVerifyToken, commentControllers.getPostComments);
router.get("/user/:id", commentControllers.getUserComments);

module.exports = router;
