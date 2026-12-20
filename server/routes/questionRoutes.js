const express = require("express");
const Question = require("../models/Question");

const router = express.Router();

// Get questions by subject and difficulty
router.get("/", async (req, res) => {
  try {
    const { subject, difficulty } = req.query;

    const filter = {};

    if (subject) {
      filter.subject = subject;
    }

    if (difficulty) {
      filter.difficulty = difficulty;
    }

    const questions = await Question.find(filter);

    res.json(questions);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to fetch questions",
    });
  }
});

module.exports = router;