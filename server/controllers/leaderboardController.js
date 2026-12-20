const mongoose = require("mongoose");
const QuizAttempt = require("../models/QuizAttempt");

// Returns one row per student, ranked by average percentage across all saved quizzes.
exports.getLeaderboard = async (req, res) => {
  try {
    const rows = await QuizAttempt.aggregate([
      {
        $group: {
          _id: "$user",
          totalQuizzes: { $sum: 1 },
          correctAnswers: { $sum: "$score" },
          questionsAttempted: { $sum: "$totalQuestions" },
        },
      },
      {
        $addFields: {
          averageAccuracy: {
            $cond: [
              { $gt: ["$questionsAttempted", 0] },
              { $round: [{ $multiply: [{ $divide: ["$correctAnswers", "$questionsAttempted"] }, 100] }, 0] },
              0,
            ],
          },
        },
      },
      { $sort: { averageAccuracy: -1, totalQuizzes: -1, correctAnswers: -1 } },
      { $limit: 50 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "student",
        },
      },
      { $unwind: { path: "$student", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          userId: { $toString: "$_id" },
          name: { $ifNull: ["$student.name", "Student"] },
          totalQuizzes: 1,
          averageAccuracy: 1,
        },
      },
    ]);
    res.json(rows);
  } catch (error) {
    console.error("Leaderboard error:", error);
    res.status(500).json({ message: "Could not load leaderboard" });
  }
};
