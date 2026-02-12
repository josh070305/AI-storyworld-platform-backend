const express = require("express");

const Story = require("../models/Story");
const auth = require("../middleware/auth");
const { generateStory } = require("../services/storyGenerator");

const router = express.Router();

router.post("/generate", auth, async (req, res) => {
  try {
    const { prompt, genre = "general", tone = "neutral", targetWordCount = 500 } = req.body;

    if (!prompt || prompt.trim().length < 10) {
      return res.status(400).json({ message: "prompt is required and must be at least 10 characters" });
    }

    const cappedWordCount = Math.max(100, Math.min(Number(targetWordCount) || 500, 3000));

    const ai = await generateStory({
      prompt: prompt.trim(),
      genre,
      tone,
      targetWordCount: cappedWordCount
    });

    const story = await Story.create({
      user: req.userId,
      prompt: prompt.trim(),
      title: ai.title,
      content: ai.content,
      genre,
      tone,
      targetWordCount: cappedWordCount
    });

    return res.status(201).json(story);
  } catch (err) {
    return res.status(500).json({ message: err.message || "story generation failed" });
  }
});

router.get("/", auth, async (req, res) => {
  try {
    const stories = await Story.find({ user: req.userId }).sort({ createdAt: -1 });
    return res.json(stories);
  } catch (err) {
    return res.status(500).json({ message: err.message || "failed to fetch stories" });
  }
});

router.get("/:id", auth, async (req, res) => {
  try {
    const story = await Story.findOne({ _id: req.params.id, user: req.userId });

    if (!story) {
      return res.status(404).json({ message: "story not found" });
    }

    return res.json(story);
  } catch (err) {
    return res.status(500).json({ message: err.message || "failed to fetch story" });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    const deleted = await Story.findOneAndDelete({ _id: req.params.id, user: req.userId });

    if (!deleted) {
      return res.status(404).json({ message: "story not found" });
    }

    return res.json({ message: "story deleted" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "failed to delete story" });
  }
});

module.exports = router;