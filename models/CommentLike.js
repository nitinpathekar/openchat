const mongoose = require("mongoose");

const CommentLike = new mongoose.Schema(
  {
    commentId: {
      type: mongoose.Types.ObjectId,
      ref: "comment",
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

module.exports = mongoose.model("commentLike", CommentLike);
