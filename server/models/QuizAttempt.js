const mongoose = require("mongoose");

const quizAttemptSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  subject: { type: String, required: true, trim: true },
  difficulty: { type: String, required: true, enum: ["Easy", "Medium", "Hard"] },
  score: { type: Number, required: true, min: 0 },
  totalQuestions: { type: Number, required: true, min: 1 },
}, { timestamps: true });

module.exports = mongoose.model("QuizAttempt", quizAttemptSchema);
