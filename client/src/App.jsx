import { useState, useEffect, useRef } from "react";

import "./App.css";

const memorySymbols = ["🚀", "🎯", "🧠", "⭐", "🎮", "💎"];

const logicQuestions = [

  {

    question: "What comes next in this sequence: 2, 4, 8, 16, __?",

    options: ["18", "24", "32", "20"],

    answer: "32",

  },

  {

    question: "If all Bloops are Razzies and all Razzies are Lazzies, are all Bloops Lazzies?",

    options: ["Yes", "No", "Cannot be determined", "Sometimes"],

    answer: "Yes",

  },

  {

    question: "Which number does not belong: 3, 5, 7, 9, 11?",

    options: ["3", "7", "9", "11"],

    answer: "9",

  },

];

function App() {

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [message, setMessage] = useState("");

  const [loggedIn, setLoggedIn] = useState(

    !!localStorage.getItem("token")

  );

  const [questions, setQuestions] = useState([]);

  const [loadingQuestions, setLoadingQuestions] = useState(true);

  const [quizHistory, setQuizHistory] = useState([]);

  const [historyLoading, setHistoryLoading] = useState(false);

  const [leaderboard, setLeaderboard] = useState([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [leaderboardError, setLeaderboardError] = useState("");

  const savedAttemptRef = useRef(false);

  const [activePage, setActivePage] = useState("home");

  const [selectedSubject, setSelectedSubject] = useState(null);

  const [selectedDifficulty, setSelectedDifficulty] = useState(null);

  const [currentQuestion, setCurrentQuestion] = useState(0);

  const [score, setScore] = useState(0);

  const [quizFinished, setQuizFinished] = useState(false);

  const [selectedAnswer, setSelectedAnswer] = useState(null);

  const [timeLeft, setTimeLeft] = useState(20);

  const [memoryCards, setMemoryCards] = useState([]);

  const [flippedCards, setFlippedCards] = useState([]);

  const [matchedCards, setMatchedCards] = useState([]);

  const [logicIndex, setLogicIndex] = useState(0);

  const [logicAnswer, setLogicAnswer] = useState(null);

  const [logicScore, setLogicScore] = useState(0);

  const [logicFinished, setLogicFinished] = useState(false);

  const quizQuestions = questions.filter(
    (q) =>
      q.subject === selectedSubject &&
      q.difficulty === selectedDifficulty
  );

  useEffect(() => {

    const fetchQuestions = async () => {

      try {

        const response = await fetch("http://localhost:5000/api/questions");

        if (!response.ok) throw new Error("Could not load questions");

        const data = await response.json();

        setQuestions(data);

      } catch (error) {

        console.error("Failed to fetch questions:", error);

      } finally {

        setLoadingQuestions(false);

      }

    };

    fetchQuestions();

  }, []);

  useEffect(() => {

    const loadQuizHistory = async () => {

      const token = localStorage.getItem("token");

      if (!loggedIn || !token) { setQuizHistory([]); return; }

      setHistoryLoading(true);

      try {

        const response = await fetch("http://localhost:5000/api/quiz-history", {

          headers: { Authorization: `Bearer ${token}` },

        });

        if (!response.ok) throw new Error("Could not load quiz history");

        const data = await response.json();

        setQuizHistory(Array.isArray(data) ? data : []);

      } catch (error) {

        console.error("Failed to load quiz history:", error);

      } finally { setHistoryLoading(false); }

    };

    loadQuizHistory();

  }, [loggedIn]);

  useEffect(() => {
    if (activePage !== "leaderboard" || !loggedIn) return;
    const token = localStorage.getItem("token");
    if (!token) return;
    const loadLeaderboard = async () => {
      setLeaderboardLoading(true);
      setLeaderboardError("");
      try {
        const response = await fetch("http://localhost:5000/api/leaderboard", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.message || "Could not load leaderboard");
        setLeaderboard(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to load leaderboard:", error);
        setLeaderboardError(error.message);
      } finally {
        setLeaderboardLoading(false);
      }
    };
    loadLeaderboard();
  }, [activePage, loggedIn]);

  useEffect(() => {

    if (!quizFinished || savedAttemptRef.current || !selectedSubject || !selectedDifficulty) return;

    const token = localStorage.getItem("token");

    if (!token || quizQuestions.length === 0) return;

    savedAttemptRef.current = true;

    const saveQuizAttempt = async () => {

      try {

        const response = await fetch("http://localhost:5000/api/quiz-history", {

          method: "POST",

          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },

          body: JSON.stringify({ subject: selectedSubject, difficulty: selectedDifficulty, score, totalQuestions: quizQuestions.length }),

        });

        if (!response.ok) {

          const errorData = await response.json().catch(() => ({}));

          throw new Error(errorData.message || "Could not save quiz result");

        }

        const savedAttempt = await response.json();

        setQuizHistory((previous) => [savedAttempt, ...previous]);

      } catch (error) {

        console.error("Failed to save quiz history:", error);

        savedAttemptRef.current = false;

      }

    };

    saveQuizAttempt();

  }, [quizFinished, selectedSubject, selectedDifficulty, score, quizQuestions.length]);

  const question = quizQuestions[currentQuestion];

  useEffect(() => {

    if (!selectedDifficulty || quizFinished || selectedAnswer !== null) {

      return;

    }

    setTimeLeft(20);

    const timer = setInterval(() => {

      setTimeLeft((previous) => {

        if (previous <= 1) {

          clearInterval(timer);

          setSelectedAnswer("TIME_UP");

          return 0;

        }

        return previous - 1;

      });

    }, 1000);

    return () => clearInterval(timer);

  }, [selectedDifficulty, currentQuestion, selectedAnswer, quizFinished]);

  const handleLogin = async (e) => {

    e.preventDefault();

    setMessage("Logging in...");

    try {

      const response = await fetch("http://localhost:5000/api/auth/login", {

        method: "POST",

        headers: { "Content-Type": "application/json" },

        body: JSON.stringify({ email, password }),

      });

      const data = await response.json();

      if (response.ok) {

        localStorage.setItem("token", data.token);

        localStorage.setItem("user", JSON.stringify(data.user));

        setLoggedIn(true);

        setMessage("");

      } else {

        setMessage(data.message || "Login failed");

      }

    } catch (error) {

      console.error(error);

      setMessage("Unable to connect to BrainBoost server.");

    }

  };

  const handleLogout = () => {

    localStorage.removeItem("token");

    localStorage.removeItem("user");

    setLoggedIn(false);

    setQuizHistory([]);

    setSelectedSubject(null);

    setSelectedDifficulty(null);

    setQuizFinished(false);

    setActivePage("home");

    setCurrentQuestion(0);

    setScore(0);

    setSelectedAnswer(null);

  };

  const startQuiz = (difficulty) => {

    savedAttemptRef.current = false;

    setSelectedDifficulty(difficulty);

    setCurrentQuestion(0);

    setScore(0);

    setSelectedAnswer(null);

    setQuizFinished(false);

  };

  const chooseAnswer = (option) => {

    if (selectedAnswer !== null) return;

    setSelectedAnswer(option);

    if (option === question.answer) {

      setScore((previous) => previous + 1);

    }

  };

  const nextQuestion = () => {

    if (currentQuestion < quizQuestions.length - 1) {

      setCurrentQuestion((previous) => previous + 1);

      setSelectedAnswer(null);

    } else {

      setQuizFinished(true);

    }

  };

  const backToHome = () => {

    setSelectedSubject(null);

    setSelectedDifficulty(null);

    setQuizFinished(false);

    setCurrentQuestion(0);

    setScore(0);

    setSelectedAnswer(null);

    setActivePage("home");

  };

  const startMemoryGame = () => {

    const deck = [...memorySymbols, ...memorySymbols]

      .sort(() => Math.random() - 0.5)

      .map((symbol, index) => ({ id: index, symbol }));

    setMemoryCards(deck);

    setFlippedCards([]);

    setMatchedCards([]);

    setActivePage("memory");

  };

  const flipMemoryCard = (card) => {

    if (

      flippedCards.length === 2 ||

      flippedCards.includes(card.id) ||

      matchedCards.includes(card.id)

    ) return;

    const nextFlipped = [...flippedCards, card.id];

    setFlippedCards(nextFlipped);

    if (nextFlipped.length === 2) {

      const first = memoryCards.find((item) => item.id === nextFlipped[0]);

      const second = memoryCards.find((item) => item.id === nextFlipped[1]);

      if (first.symbol === second.symbol) {

        setMatchedCards((previous) => [...previous, ...nextFlipped]);

        setFlippedCards([]);

      } else {

        setTimeout(() => setFlippedCards([]), 800);

      }

    }

  };

  const startLogicGame = () => {

    setLogicIndex(0);

    setLogicAnswer(null);

    setLogicScore(0);

    setLogicFinished(false);

    setActivePage("logic");

  };

  const answerLogic = (option) => {

    if (logicAnswer !== null) return;

    setLogicAnswer(option);

    if (option === logicQuestions[logicIndex].answer) {

      setLogicScore((previous) => previous + 1);

    }

  };

  const nextLogicQuestion = () => {

    if (logicIndex < logicQuestions.length - 1) {

      setLogicIndex((previous) => previous + 1);

      setLogicAnswer(null);

    } else {

      setLogicFinished(true);

    }

  };

  if (!loggedIn) {

    return (

      <div className="login-page">

        <div className="login-card">

          <div className="brand-mark">🧠</div>

          <h1>BrainBoost</h1>

          <p className="subtitle">Learn. Practice. Challenge your mind.</p>

          <h2>Welcome Back!</h2>

          <form onSubmit={handleLogin}>

            <label>Email address</label>

            <input

              type="email"

              placeholder="Enter your email"

              value={email}

              onChange={(e) => setEmail(e.target.value)}

              required

            />

            <label>Password</label>

            <input

              type="password"

              placeholder="Enter your password"

              value={password}

              onChange={(e) => setPassword(e.target.value)}

              required

            />

            <button type="submit">Login to BrainBoost →</button>

          </form>

          {message && <p className="message">{message}</p>}

        </div>

      </div>

    );

  }

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const userName = user?.name || "Student";
  const totalQuizzes = quizHistory.length;
  const totalCorrect = quizHistory.reduce((sum, item) => sum + (Number(item.score) || 0), 0);
  const totalQuestionsAttempted = quizHistory.reduce((sum, item) => sum + (Number(item.totalQuestions) || 0), 0);
  const averageAccuracy = totalQuestionsAttempted
    ? Math.round((totalCorrect / totalQuestionsAttempted) * 100)
    : 0;
  const bestAccuracy = quizHistory.length
    ? Math.max(...quizHistory.map((item) => item.totalQuestions ? Math.round((item.score / item.totalQuestions) * 100) : 0))
    : 0;

  if (activePage === "performance") {
    return (
      <div className="app-layout">
        <aside className="sidebar">
          <div className="sidebar-brand">🧠 BrainBoost</div>
          <button onClick={() => setActivePage("home")}>⌂ Dashboard</button>
          <button className="active">📈 Performance</button>
          <button onClick={() => setActivePage("leaderboard")}>🏆 Leaderboard</button>
          <button className="logout-link" onClick={handleLogout}>↪ Logout</button>
        </aside>
        <main className="main-content">
          <button className="back-button" onClick={() => setActivePage("home")}>← Dashboard</button>
          <p className="eyebrow">YOUR PROGRESS</p>
          <h1>Performance Dashboard 📈</h1>
          <p className="muted-text">Your results from completed quizzes.</p>
          {historyLoading ? <p>Loading your performance...</p> : (
            <div className="stats-grid" style={{ marginTop: 24 }}>
              <div className="stat-card"><span>📝</span><div><strong>{totalQuizzes}</strong><small>Total quizzes</small></div></div>
              <div className="stat-card"><span>🎯</span><div><strong>{averageAccuracy}%</strong><small>Overall accuracy</small></div></div>
              <div className="stat-card"><span>🌟</span><div><strong>{bestAccuracy}%</strong><small>Best quiz score</small></div></div>
              <div className="stat-card"><span>✅</span><div><strong>{totalCorrect}/{totalQuestionsAttempted}</strong><small>Correct answers</small></div></div>
            </div>
          )}
          <section className="content-section" style={{ marginTop: 28 }}>
            <h2>Recent quiz performance</h2>
            {quizHistory.length === 0 ? <p className="muted-text">No quiz data yet. Complete a quiz to see your performance.</p> : (
              <div className="history-list">
                {quizHistory.map((item) => {
                  const pct = item.totalQuestions ? Math.round((item.score / item.totalQuestions) * 100) : 0;
                  return <div className="history-item" key={item._id}>
                    <div><strong>{item.subject}</strong><small>{item.difficulty} · {new Date(item.createdAt).toLocaleDateString()}</small></div>
                    <span>{item.score}/{item.totalQuestions} · {pct}%</span>
                  </div>;
                })}
              </div>
            )}
          </section>
        </main>
      </div>
    );
  }

  if (activePage === "leaderboard") {
    return (
      <div className="app-layout">
        <aside className="sidebar">
          <div className="sidebar-brand">🧠 BrainBoost</div>
          <button onClick={() => setActivePage("home")}>⌂ Dashboard</button>
          <button onClick={() => setActivePage("performance")}>📈 Performance</button>
          <button className="active">🏆 Leaderboard</button>
          <button className="logout-link" onClick={handleLogout}>↪ Logout</button>
        </aside>
        <main className="main-content">
          <button className="back-button" onClick={() => setActivePage("home")}>← Dashboard</button>
          <p className="eyebrow">TOP LEARNERS</p>
          <h1>Leaderboard 🏆</h1>
          <p className="muted-text">Ranked by average quiz accuracy. Complete quizzes to join the rankings.</p>
          {leaderboardLoading ? <p>Loading leaderboard...</p> : leaderboardError ? <p className="message">{leaderboardError}</p> : leaderboard.length === 0 ? <p className="muted-text">No leaderboard entries yet. Complete a quiz first.</p> : (
            <section className="content-section" style={{ marginTop: 24 }}>
              <div className="history-list">
                {leaderboard.map((entry, index) => (
                  <div className="history-item" key={entry.userId || index}>
                    <div><strong>{index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : `#${index + 1}`} {entry.name || "Student"}</strong><small>{entry.totalQuizzes} quizzes completed</small></div>
                    <span>{entry.averageAccuracy}% average</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    );
  }

  if (selectedDifficulty && !quizFinished) {

    if (loadingQuestions) {

      return <div className="loading-screen">Loading your questions...</div>;

    }

    if (quizQuestions.length === 0) {

      return (

        <div className="center-screen">

          <h2>No questions found</h2>

          <p>There are no questions for this subject and difficulty yet.</p>

          <button onClick={backToHome}>Back to dashboard</button>

        </div>

      );

    }

    const progress = ((currentQuestion + 1) / quizQuestions.length) * 100;

    return (

      <div className="quiz-page">

        <div className="quiz-topbar">

          <button className="back-button" onClick={backToHome}>← Dashboard</button>

          <div className="quiz-brand">🧠 BrainBoost</div>

          <span className="difficulty-badge">{selectedDifficulty}</span>

        </div>

        <div className="quiz-container">

          <div className="quiz-meta">

            <span>{selectedSubject}</span>

            <span>Question {currentQuestion + 1} of {quizQuestions.length}</span>

          </div>

          <div className="progress-track">

            <div className="progress-fill" style={{ width: `${progress}%` }} />

          </div>

          <div className="timer-row">

            <span>⏱ Time remaining</span>

            <strong className={timeLeft <= 5 ? "timer danger" : "timer"}>

              00:{String(timeLeft).padStart(2, "0")}

            </strong>

          </div>

          <div className="question-box">

            <span className="question-label">YOUR QUESTION</span>

            <h2>{question.question}</h2>

          </div>

          <div className="quiz-options">

            {question.options.map((option, index) => {

              const isCorrect = option === question.answer;

              const isSelected = option === selectedAnswer;

              let optionClass = "answer-option";

              if (selectedAnswer !== null && isCorrect) optionClass += " correct";

              else if (isSelected) optionClass += " incorrect";

              return (

                <button

                  key={option}

                  className={optionClass}

                  onClick={() => chooseAnswer(option)}

                  disabled={selectedAnswer !== null}

                >

                  <span className="option-letter">

                    {String.fromCharCode(65 + index)}

                  </span>

                  <span>{option}</span>

                  {selectedAnswer !== null && isCorrect && <span className="answer-mark">✓</span>}

                  {isSelected && !isCorrect && <span className="answer-mark">✕</span>}

                </button>

              );

            })}

          </div>

          {selectedAnswer !== null && (

            <div className="answer-feedback">

              {selectedAnswer === "TIME_UP"

                ? "⌛ Time is up! The correct answer is " + question.answer

                : selectedAnswer === question.answer

                ? "🎉 Excellent! That's correct."

                : "Not quite! The correct answer is " + question.answer}

            </div>

          )}

          <div className="quiz-footer">

            <span>⭐ Score: {score}</span>

            <button

              className="primary-button"

              onClick={nextQuestion}

              disabled={selectedAnswer === null}

            >

              {currentQuestion === quizQuestions.length - 1 ? "Finish Quiz →" : "Next Question →"}

            </button>

          </div>

        </div>

      </div>

    );

  }

  if (quizFinished) {

    const percentage = Math.round((score / quizQuestions.length) * 100);

    return (

      <div className="result-page">

        <div className="result-card">

          <div className="result-icon">🏆</div>

          <p className="eyebrow">QUIZ COMPLETED</p>

          <h1>Great effort, {userName}!</h1>

          <p className="result-subtitle">Here is how you performed.</p>

          <div className="result-score">{score}<span> / {quizQuestions.length}</span></div>

          <div className="result-percentage">{percentage}%</div>

          <div className="progress-track">

            <div className="progress-fill" style={{ width: `${percentage}%` }} />

          </div>

          <h2>

            {percentage >= 80 ? "Outstanding work! 🌟" :

             percentage >= 50 ? "Good job! Keep practicing! 💪" :

             "Keep learning. You can do it! 🚀"}

          </h2>

          <p className="muted-text">{selectedSubject} · {selectedDifficulty}</p>

          <button className="primary-button full-button" onClick={backToHome}>

            Back to Dashboard

          </button>

          <button className="secondary-button full-button" onClick={() => startQuiz(selectedDifficulty)}>

            Try Again

          </button>

        </div>

      </div>

    );

  }

  if (selectedSubject) {

    return (

      <div className="app-layout">

        <aside className="sidebar">

          <div className="sidebar-brand">🧠 BrainBoost</div>

          <button onClick={backToHome}>⌂ Home</button>

          <button className="active" onClick={() => setSelectedSubject(null)}>▣ Subjects</button>

          <button onClick={() => { setSelectedSubject(null); setActivePage("games"); }}>🎮 Brain Games</button>

          <button className="logout-link" onClick={handleLogout}>↪ Logout</button>

        </aside>

        <main className="main-content">

          <button className="back-button" onClick={backToHome}>← Back to dashboard</button>

          <p className="eyebrow">CHOOSE YOUR LEVEL</p>

          <h1>{selectedSubject}</h1>

          <p className="muted-text">Choose a difficulty and start practicing.</p>

          <div className="difficulty-grid">

            <button className="difficulty-card easy" onClick={() => startQuiz("Easy")}>

              <span>🌱</span><h3>Easy</h3><p>Build your foundation</p>

            </button>

            <button className="difficulty-card medium" onClick={() => startQuiz("Medium")}>

              <span>⚡</span><h3>Medium</h3><p>Test your knowledge</p>

            </button>

            <button className="difficulty-card hard" onClick={() => startQuiz("Hard")}>

              <span>🔥</span><h3>Hard</h3><p>Challenge yourself</p>

            </button>

          </div>

        </main>

      </div>

    );

  }

  if (activePage === "memory") {

    return (

      <div className="app-layout">

        <aside className="sidebar">

          <div className="sidebar-brand">🧠 BrainBoost</div>

          <button onClick={backToHome}>⌂ Home</button>

          <button className="active">🎮 Memory Game</button>

          <button className="logout-link" onClick={handleLogout}>↪ Logout</button>

        </aside>

        <main className="main-content">

          <button className="back-button" onClick={() => setActivePage("games")}>← Back to games</button>

          <p className="eyebrow">BRAIN GAME</p>

          <h1>Memory Match 🧩</h1>

          <p className="muted-text">Find all matching pairs by flipping two cards at a time.</p>

          <p className="game-counter">Matched pairs: {matchedCards.length / 2} / 6</p>

          <div className="memory-grid">

            {memoryCards.map((card) => (

              <button

                key={card.id}

                className={`memory-card ${flippedCards.includes(card.id) || matchedCards.includes(card.id) ? "flipped" : ""}`}

                onClick={() => flipMemoryCard(card)}

              >

                {flippedCards.includes(card.id) || matchedCards.includes(card.id) ? card.symbol : "?"}

              </button>

            ))}

          </div>

          {matchedCards.length === 12 && (

            <div className="game-complete">

              <h2>🎉 You matched every pair!</h2>

              <button className="primary-button" onClick={startMemoryGame}>Play Again</button>

            </div>

          )}

        </main>

      </div>

    );

  }

  if (activePage === "logic") {

    const currentLogic = logicQuestions[logicIndex];

    return (

      <div className="app-layout">

        <aside className="sidebar">

          <div className="sidebar-brand">🧠 BrainBoost</div>

          <button onClick={backToHome}>⌂ Home</button>

          <button className="active">🧩 Logic Challenge</button>

          <button className="logout-link" onClick={handleLogout}>↪ Logout</button>

        </aside>

        <main className="main-content">

          <button className="back-button" onClick={() => setActivePage("games")}>← Back to games</button>

          <p className="eyebrow">BRAIN GAME</p>

          <h1>Logic Challenge 🧩</h1>

          {logicFinished ? (

            <div className="result-card game-result">

              <h2>Challenge complete!</h2>

              <div className="result-score">{logicScore}<span> / 3</span></div>

              <p className="muted-text">You got {logicScore} questions correct.</p>

              <button className="primary-button" onClick={startLogicGame}>Play Again</button>

            </div>

          ) : (

            <div className="logic-card">

              <p className="muted-text">Question {logicIndex + 1} of 3</p>

              <h2>{currentLogic.question}</h2>

              <div className="logic-options">

                {currentLogic.options.map((option) => (

                  <button

                    key={option}

                    className={

                      logicAnswer !== null && option === currentLogic.answer

                        ? "correct"

                        : logicAnswer === option

                        ? "incorrect"

                        : ""

                    }

                    disabled={logicAnswer !== null}

                    onClick={() => answerLogic(option)}

                  >

                    {option}

                  </button>

                ))}

              </div>

              {logicAnswer !== null && (

                <div className="answer-feedback">

                  {logicAnswer === currentLogic.answer ? "✓ Correct!" : `The answer is ${currentLogic.answer}`}

                  <button className="primary-button" onClick={nextLogicQuestion}>

                    {logicIndex === 2 ? "See Result" : "Next →"}

                  </button>

                </div>

              )}

            </div>

          )}

        </main>

      </div>

    );

  }

  return (

    <div className="app-layout">

      <aside className="sidebar">

        <div className="sidebar-brand">🧠 BrainBoost</div>

        <p className="sidebar-label">MENU</p>

        <button className={activePage === "home" ? "active" : ""} onClick={() => setActivePage("home")}>⌂ Dashboard</button>

        <button className={activePage === "subjects" ? "active" : ""} onClick={() => setActivePage("subjects")}>▣ Subjects</button>

        <button className={activePage === "games" ? "active" : ""} onClick={() => setActivePage("games")}>🎮 Brain Games</button>

        <button className={activePage === "performance" ? "active" : ""} onClick={() => setActivePage("performance")}>📈 Performance</button>

        <button className={activePage === "leaderboard" ? "active" : ""} onClick={() => setActivePage("leaderboard")}>🏆 Leaderboard</button>

        <div className="sidebar-bottom">

          <div className="profile-mini">

            <div className="avatar">{userName.charAt(0).toUpperCase()}</div>

            <div><strong>{userName}</strong><small>Student</small></div>

          </div>

          <button className="logout-link" onClick={handleLogout}>↪ Logout</button>

        </div>

      </aside>

      <main className="main-content">

        <header className="welcome-header">

          <div>

            <p className="eyebrow">YOUR LEARNING SPACE</p>

            <h1>Welcome back, {userName}! 👋</h1>

            <p className="muted-text">Ready to learn something new today?</p>

          </div>

          <div className="header-icon">✨</div>

        </header>

        <section className="stats-grid">

          <div className="stat-card"><span>📚</span><div><strong>3</strong><small>Subjects</small></div></div>

          <div className="stat-card"><span>❓</span><div><strong>{questions.length}</strong><small>Available questions</small></div></div>

          <div className="stat-card"><span>🏆</span><div><strong>{quizHistory.length}</strong><small>Quizzes completed</small></div></div>

        </section>

        {(activePage === "home" || activePage === "subjects") && (

          <section className="content-section">

            <div className="section-heading">

              <div><p className="eyebrow">KEEP LEARNING</p><h2>Explore Subjects</h2></div>

              <span className="muted-text">Choose a subject to begin</span>

            </div>

            <div className="subject-grid">

              <button className="subject-card subject-c" onClick={() => setSelectedSubject("C Programming")}>

                <span className="subject-icon">💻</span><span className="subject-tag">PROGRAMMING</span><h3>C Programming</h3><p>Master the fundamentals of C.</p><strong>Start learning →</strong>

              </button>

              <button className="subject-card subject-java" onClick={() => setSelectedSubject("Java")}>

                <span className="subject-icon">☕</span><span className="subject-tag">PROGRAMMING</span><h3>Java</h3><p>Build your Java programming skills.</p><strong>Start learning →</strong>

              </button>

              <button className="subject-card subject-python" onClick={() => setSelectedSubject("Python")}>

                <span className="subject-icon">🐍</span><span className="subject-tag">PROGRAMMING</span><h3>Python</h3><p>Explore the world of Python.</p><strong>Start learning →</strong>

              </button>

            </div>

          </section>

        )}

        <div className="dashboard-body">

          <div className="dashboard-primary">

          {(activePage === "home" || activePage === "games") && (

          <section className="content-section">

            <div className="section-heading">

              <div><p className="eyebrow">THINK DIFFERENTLY</p><h2>Brain Games</h2></div>

            </div>

            <div className="game-grid">

              <div className="game-card">

                <div className="game-icon">🧠</div><h3>Memory Match</h3>

                <p>Train your memory by matching hidden pairs.</p>

                <button className="primary-button" onClick={startMemoryGame}>Play Game →</button>

              </div>

              <div className="game-card">

                <div className="game-icon">🧩</div><h3>Logic Challenge</h3>

                <p>Sharpen your thinking with quick logic questions.</p>

                <button className="primary-button" onClick={startLogicGame}>Play Game →</button>

              </div>

            </div>

          </section>

        )}

                </div>

          <aside className="learning-panel">

            <section className="learning-card goal-card">

              <p className="eyebrow">YOUR DAILY GOAL</p>

              <h3>Keep your streak alive! 🔥</h3>

              <p className="muted-text">Suggested target: 15 minutes of learning today.</p>

              <div className="goal-track"><div className="goal-fill" /></div>

              <small className="muted-text">{quizHistory.length} quiz{quizHistory.length === 1 ? "" : "zes"} completed</small>

            </section>

            <section className="learning-card">

              <p className="eyebrow">QUICK START</p>

              <h3>Ready for a challenge?</h3>

              <p className="muted-text">Choose a subject and test what you know.</p>

              <button className="primary-button panel-button" onClick={() => setActivePage("subjects")}>Explore subjects →</button>

            </section>

            <section className="learning-card">

              <p className="eyebrow">RECENT ACTIVITY</p>

              <h3>📘 Your learning journey</h3>

              {historyLoading ? <p className="muted-text">Loading activity...</p> : quizHistory.length === 0 ? <p className="muted-text">No quizzes completed yet. Finish your first quiz to see it here.</p> : (

                <div className="history-list">

                  {quizHistory.slice(0, 5).map((item) => (

                    <div className="history-item" key={item._id}>

                      <div><strong>{item.subject}</strong><small>{item.difficulty} · {new Date(item.createdAt).toLocaleDateString()}</small></div>

                      <span>{item.score}/{item.totalQuestions} ({Math.round((item.score / item.totalQuestions) * 100)}%)</span>

                    </div>

                  ))}

                </div>

              )}

            </section>

            <section className="learning-card tip-card">

              <p className="eyebrow">DAILY TIP ✨</p>

              <p>Small, consistent practice is more effective than last-minute cramming. Try one short session today!</p>

            </section>

          </aside>

        </div>

</main>

    </div>

  );

}

export default App;
