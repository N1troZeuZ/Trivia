const ROUND_SIZE = 10;
const quizForm = document.querySelector("#quiz-form");
const progress = document.querySelector("#progress");
const questionText = document.querySelector("#question");
const choices = document.querySelector("#choices");
const results = document.querySelector("#results");
const scoreSummary = document.querySelector("#score-summary");

let roundQuestions = [];
let questionIndex = 0;
let score = 0;

// Start a new round. Remove each random pick from a copy so it cannot be picked twice.
function startRound() {
  const available = [...questionPool];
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

quizForm.addEventListener("submit", checkAnswer);
document.querySelector("#play-again").addEventListener("click", () => {
  startRound();
  choices.querySelector("input").focus();
});
startRound();
