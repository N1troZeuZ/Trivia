// Round length. Change this number to play a shorter or longer round.
const ROUND_SIZE = 10;
// Page elements used to display the quiz, show results, and read the custom form.
const quizForm = document.querySelector("#quiz-form");
const submitAnswer = quizForm.querySelector('button[type="submit"]');
const progress = document.querySelector("#progress");
const questionText = document.querySelector("#question");
const choices = document.querySelector("#choices");
const results = document.querySelector("#results");
const scoreSummary = document.querySelector("#score-summary");
const customForm = document.querySelector("#custom-form");
const saveMessage = document.querySelector("#save-message");
const storageKey = "minecraft-trivia-custom-questions";

// Current round. questionIndex starts at zero and score counts correct answers.
let roundQuestions = [];
let questionIndex = 0;
let score = 0;

// Start a new round. Remove each random pick from a copy so it cannot be picked twice.
function startRound() {
  const available = [...questionPool, ...loadSavedQuestions()];
  roundQuestions = [];
  while (roundQuestions.length < ROUND_SIZE && available.length > 0) {
    const pick = Math.floor(Math.random() * available.length);
    roundQuestions.push(available.splice(pick, 1)[0]);
  }

  questionIndex = 0;
  score = 0;
  results.hidden = true;
  quizForm.hidden = false;
  displayQuestion();
}

// Display the current question. New radio buttons start with no answer selected.
function displayQuestion() {
  const current = roundQuestions[questionIndex];
  progress.textContent = `Question ${questionIndex + 1} of ${roundQuestions.length}`;
  submitAnswer.textContent = questionIndex + 1 === roundQuestions.length ? "Finish round" : "Submit answer";
  questionText.textContent = current.text;
  choices.replaceChildren();

  current.answers.forEach((answer, index) => {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "radio";
    input.name = "answer";
    input.value = index;
    input.required = true;
    label.append(input, " " + answer);
    choices.append(label);
  });
}

// Check the player's answer and update the score. Radio button values are strings.
function checkAnswer(event) {
  event.preventDefault();
  const selected = choices.querySelector("input:checked");
  if (!selected || quizForm.hidden) return;

  if (Number(selected.value) === roundQuestions[questionIndex].correctIndex) {
    score++;
  }

  questionIndex++;
  if (questionIndex === roundQuestions.length) {
    showResults();
  } else {
    displayQuestion();
    choices.querySelector("input").focus();
  }
}

// Show the final score after all questions have been answered.
function showResults() {
  quizForm.hidden = true;
  results.hidden = false;
  scoreSummary.textContent = `You got ${score} out of ${roundQuestions.length} correct.`;
  scoreSummary.focus();
}

// Load saved questions. The browser stores text, so parse it back into an array.
function loadSavedQuestions() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return saved.filter(q => q && typeof q.text === "string" && Array.isArray(q.answers)
      && q.answers.length === 4 && q.answers.every(answer => typeof answer === "string")
      && Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < 4);
  } catch {
    return [];
  }
}

// Save a custom question using the same fields as the built-in questions.
function saveQuestion(event) {
  event.preventDefault();
  const fields = new FormData(customForm);
  const question = {
    text: fields.get("prompt").trim(),
    answers: fields.getAll("option").map(answer => answer.trim()),
    correctIndex: Number(fields.get("correct"))
  };
  // Reject repeated choices, even if the player capitalized them differently.
  const differentAnswers = new Set(question.answers.map(answer => answer.toLowerCase()));
  if (differentAnswers.size < question.answers.length) {
    saveMessage.textContent = "Two answers match. Give each choice different text.";
    return;
  }
  const saved = loadSavedQuestions();
  const pool = [...questionPool, ...saved];
  if (pool.some(q => q.text.toLowerCase() === question.text.toLowerCase())) {
    saveMessage.textContent = "That question is already in the pool.";
    return;
  }
  try {
    saved.push(question);
    localStorage.setItem(storageKey, JSON.stringify(saved));
  } catch {
    saveMessage.textContent = "Your browser couldn't save this question. Check your storage settings and try again.";
    return;
  }
  customForm.reset();
  updateAnswerLabels();
  saveMessage.textContent = "Question saved. It can show up in your next round.";
}

// Show the typed answers in the dropdown. Its values still hold the answer indexes.
function updateAnswerLabels() {
  const dropdown = customForm.elements.correct;
  customForm.querySelectorAll('input[name="option"]').forEach((input, index) => {
    // The first dropdown option is the "Choose an answer" placeholder.
    dropdown.options[index + 1].textContent = input.value.trim() || `Answer ${index + 1}`;
  });
}

// While the player types, clear old feedback and update the correct-answer dropdown.
customForm.addEventListener("input", event => {
  saveMessage.textContent = "";
  if (event.target.name === "option") updateAnswerLabels();
});
// Connect each form and the Play again button to the function that handles it.
customForm.addEventListener("submit", saveQuestion);
quizForm.addEventListener("submit", checkAnswer);
document.querySelector("#play-again").addEventListener("click", () => {
  startRound();
  choices.querySelector("input").focus();
});
// Start the first round when the page opens.
startRound();
