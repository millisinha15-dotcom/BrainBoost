const QuizAttempt = require("../models/QuizAttempt");

exports.getHistory = async (req, res) => {
  try {
    const attempts = await QuizAttempt.find({ user: req.userId }).sort({ createdAt: -1 }).limit(50).lean();
    res.json(attempts);
  } catch (error) {
    console.error("Get quiz history error:", error);
    res.status(500).json({ message: "Could not load quiz history" });
  }
};

exports.saveAttempt = async (req, res) => {
  try {
    const { subject, difficulty, score, totalQuestions } = req.body;
    if (!subject || !["Easy", "Medium", "Hard"].includes(difficulty) ||
        !Number.isInteger(score) || !Number.isInteger(totalQuestions) ||
        totalQuestions < 1 || score < 0 || score > totalQuestions) {
      return res.status(400).json({ message: "Invalid quiz result" });
    }
    const attempt = await QuizAttempt.create({ user: req.userId, subject, difficulty, score, totalQuestions });
    res.status(201).json(attempt);
  } catch (error) {
    console.error("Save quiz history error:", error);
    res.status(500).json({ message: "Could not save quiz result" });
  }
};
