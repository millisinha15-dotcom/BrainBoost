const express = require("express");
const router = express.Router();
const requireAuth = require("../middleware/requireAuth");
const { getHistory, saveAttempt } = require("../controllers/quizHistoryController");

router.get("/", requireAuth, getHistory);
router.post("/", requireAuth, saveAttempt);

module.exports = router;
