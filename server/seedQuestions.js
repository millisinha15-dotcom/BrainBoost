const mongoose = require("mongoose");
require("dotenv").config();

const Question = require("./models/Question");

const questions = [
  {
    subject: "C Programming",
    difficulty: "Easy",
    question: "Which symbol is used to end a statement in C?",
    options: [":", ";", ".", ","],
    answer: ";",
  },
  {
    subject: "C Programming",
    difficulty: "Easy",
    question: "Which function is used to print output in C?",
    options: ["scanf()", "print()", "printf()", "display()"],
    answer: "printf()",
  },
  {
    subject: "C Programming",
    difficulty: "Medium",
    question: "Which data type is used to store a single character in C?",
    options: ["int", "float", "char", "double"],
    answer: "char",
  },
  {
    subject: "C Programming",
    difficulty: "Hard",
    question: "Which operator is used to access the value at an address stored in a pointer?",
    options: ["&", "*", "%", "#"],
    answer: "*",
  },
  {
    subject: "Java",
    difficulty: "Easy",
    question: "Which keyword is used to create a class in Java?",
    options: ["class", "struct", "define", "object"],
    answer: "class",
  },
  {
    subject: "Java",
    difficulty: "Medium",
    question: "Which method is the starting point of a Java program?",
    options: ["start()", "main()", "run()", "begin()"],
    answer: "main()",
  },
  {
    subject: "Java",
    difficulty: "Hard",
    question: "Which keyword is used to inherit a class in Java?",
    options: ["implements", "extends", "inherits", "super"],
    answer: "extends",
  },
  {
    subject: "Python",
    difficulty: "Easy",
    question: "Which symbol is used to start a comment in Python?",
    options: ["//", "#", "/*", "--"],
    answer: "#",
  },
  {
    subject: "Python",
    difficulty: "Medium",
    question: "Which keyword is used to define a function in Python?",
    options: ["function", "func", "def", "define"],
    answer: "def",
  },
  {
    subject: "Python",
    difficulty: "Hard",
    question: "Which data structure stores key-value pairs in Python?",
    options: ["List", "Tuple", "Set", "Dictionary"],
    answer: "Dictionary",
  },
];

async function seedQuestions() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected!");

    await Question.deleteMany({});
    await Question.insertMany(questions);

    console.log("Questions added successfully!");

    await mongoose.disconnect();
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
}

seedQuestions();