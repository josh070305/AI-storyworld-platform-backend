const mongoose = require("mongoose");

const storySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    prompt: {
      type: String,
      required: true,
      trim: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    content: {
      type: String,
      required: true
    },
    genre: {
      type: String,
      default: "general"
    },
    tone: {
      type: String,
      default: "neutral"
    },
    targetWordCount: {
      type: Number,
      default: 500
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Story", storySchema);