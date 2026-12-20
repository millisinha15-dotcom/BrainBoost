# 🧠 BrainBoost — Smart Learning & Assessment Platform

> A full-stack MERN application (MongoDB, Express.js, React, Node.js) featuring subject-wise adaptive quizzes, cognitive training brain games, JWT authentication, and automated progress tracking.

---

## 🌟 Key Features

1. **🔐 Authentication & User Management**
   - Secure Student Registration & Login with password hashing using **bcryptjs**.
   - Stateless session management with **JSON Web Tokens (JWT)**.
   - Protected API routes ensuring user-specific data isolation.

2. **📚 Subject Quizzes & Adaptive Assessments**
   - Quizzes across **C Programming**, **Java**, **Python**, **Web Development**, and **Data Structures**.
   - Three difficulty tiers: **Easy**, **Medium**, and **Hard**.
   - Active countdown timer (20 seconds per question) with automatic progression.
   - Real-time instant visual feedback on answers with detailed post-quiz answer reviews.

3. **📊 MongoDB-Powered Quiz History & Progress Tracking**
   - Automatically saves completed quiz attempts to MongoDB database.
   - Dashboard metrics displaying **Quizzes Completed**, **Average Accuracy %**, and **Total Score**.
   - Recent activity list with timestamps, scores, and status tags.

4. **🎮 Cognitive Training Games**
   - **Memory Match**: 12-card grid testing working memory and symbol pairing with move tracking.
   - **Logic Challenge**: Aptitude, reasoning, and algorithmic riddles with instant explanations.

5. **🎨 Modern Dark UI**
   - Glassmorphic, responsive design built with Vite + React.
   - Clean navigation sidebar, subject cards, animated timer bars, and score circles.

---

## 🏗️ Project Architecture

```
BrainBoost/
├── server/                       # Backend (Node.js & Express)
│   ├── controllers/
│   │   ├── authController.js        # Register & Login controllers
│   │   └── quizHistoryController.js # Quiz history & analytics controllers
│   ├── middleware/
│   │   └── requireAuth.js           # JWT authentication middleware
│   ├── models/
│   │   ├── User.js                  # User schema (Student/Admin)
│   │   ├── Question.js              # Quiz question schema
│   │   └── QuizAttempt.js           # Quiz attempt & score history schema
│   ├── routes/
│   │   ├── authRoutes.js            # POST /register, POST /login
│   │   ├── questionRoutes.js        # GET /questions (with query filters)
│   │   └── quizHistoryRoutes.js     # GET /quiz-history, POST /quiz-history
│   ├── .env                         # Server environment variables
│   ├── .env.example                 # Example environment template
│   ├── package.json                 # Backend dependencies & scripts
│   ├── seedQuestions.js             # Database seeding script (24 questions)
│   └── server.js                    # Express app entrypoint & MongoDB connection
│
├── client/                       # Frontend (React & Vite)
│   ├── public/                      # Static assets
│   ├── src/
│   │   ├── App.jsx                  # Main application component & views
│   │   ├── App.css                  # Modern UI styles & responsive rules
│   │   ├── index.css                # Global base styles
│   │   └── main.jsx                 # React root DOM mounting
│   ├── index.html                   # HTML template
│   ├── package.json                 # Client dependencies & scripts
│   └── vite.config.js               # Vite build configuration
│
├── README.md                     # Setup guide and documentation
└── PROJECT_REPORT_AND_PPT.md     # College project report, PPT slides & Viva Q&A
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js** (v18 or higher recommended)
- **MongoDB** (Local MongoDB Community Server running on `mongodb://127.0.0.1:27017` or MongoDB Atlas URI)

---

### 2. Backend Setup
Open a terminal in the `server` folder:

```bash
cd server
npm install
```

Configure environment variables in `.env` (pre-configured by default):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/brainboost
JWT_SECRET=brainboost_super_secret_jwt_key_2024
```

Seed the questions database:
```bash
node seedQuestions.js
```

Start the backend server:
```bash
node server.js
```
*Server will start on `http://localhost:5000` with MongoDB connected.*

---

### 3. Frontend Setup
Open a second terminal in the `client` folder:

```bash
cd client
npm install
npm run dev
```
*Frontend will launch on `http://localhost:5173`.*

---

## 🇮🇳 Hinglish Setup Guide (आसान स्टेप्स)

1. **Step 1:** Terminal 1 kholo aur backend start karo:
   ```bash
   cd BrainBoost/server
   node seedQuestions.js   # Pehli baar database mein 24 questions load karne ke liye
   node server.js          # Backend chalu karne ke liye
   ```
2. **Step 2:** Terminal 2 kholo aur frontend start karo:
   ```bash
   cd BrainBoost/client
   npm run dev
   ```
3. **Step 3:** Browser mein `http://localhost:5173` kholo:
   - Agar naya account banana hai toh **Register** tab par click karo aur Name, Email, Password daalo.
   - Ya phir direct login karo.
   - Subjects select karo, Easy/Medium/Hard quiz khelo.
   - Quiz complete hone par score auto-save hoga aur Dashboard par **Recent Activity** mein show hoga!
   - Cognitive training ke liye **Brain Games** (Memory Match & Logic Challenge) khelo.

---

## 📡 API Endpoints Reference

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register a new student account | No |
| `POST` | `/api/auth/login` | Login and obtain JWT token | No |
| `GET` | `/api/questions` | Get questions (filtered by subject & difficulty) | No |
| `POST` | `/api/questions` | Add new question | No |
| `GET` | `/api/quiz-history` | Fetch student's quiz history (up to 50) | **Yes (Bearer Token)** |
| `POST` | `/api/quiz-history` | Save completed quiz attempt to MongoDB | **Yes (Bearer Token)** |
| `GET` | `/api/quiz-history/stats`| Get aggregate accuracy & statistics | **Yes (Bearer Token)** |
| `GET` | `/api/health` | Backend and MongoDB status check | No |

---

## 🧪 Testing Verification
- Frontend builds cleanly: `npm run build` succeeds in < 600ms.
- Backend routes verified and guarded with `requireAuth`.
- MongoDB schema verified with automatic index creation.
- Fallback questions included in frontend so the app never crashes with a blank screen.
