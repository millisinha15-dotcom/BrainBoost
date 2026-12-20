const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");

const questionRoutes = require("./routes/questionRoutes");

const quizHistoryRoutes = require("./routes/quizHistoryRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);

app.use("/api/questions", questionRoutes);
app.use("/api/quiz-history", quizHistoryRoutes);
const leaderboardRoutes = require("./routes/leaderboardRoutes");
app.use("/api/leaderboard", leaderboardRoutes);
app.get("/test-direct", (req, res) => {
  res.json({ message: "Direct server route is working!" });
});

app.get("/", (req, res) => {
  res.json({
    message: "BrainBoost API is running!"
  });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully!");

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`BrainBoost server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error);
  });