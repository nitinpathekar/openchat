const mongoose = require("mongoose");

const PostLike = new mongoose.Schema(
  {
    postId: {
      type: mongoose.Types.ObjectId,
      ref: "post",
      required: true,
    },
    userId: {
      type: mongoose.Types.ObjectId,
      ref: "user",
      required: true,
    },
    vote: {
      type: Number,
      default: 1, // 1 for upvote, -1 for downvote
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("postLike", PostLike);
