// Save Electricity Awareness in College - JavaScript

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "ecoCampusData";

function loadData() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
      pledges: [], quizAttempts: 0, feedback: [], challengeCount: 0, activities: []
    };
  } catch {
    return { pledges: [], quizAttempts: 0, feedback: [], challengeCount: 0, activities: [] };
  }
}
let data = loadData();

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  updateDashboard();
}
function addActivity(message) {
  data.activities.unshift(message);
  data.activities = data.activities.slice(0, 6);
}
function updateDashboard() {
  $("pledgeStat").textContent = data.pledges.length;
  $("quizStat").textContent = data.quizAttempts;
  $("feedbackStat").textContent = data.feedback.length;
  $("dashPledges").textContent = data.pledges.length;
  $("dashQuizzes").textContent = data.quizAttempts;
  $("dashFeedback").textContent = data.feedback.length;
  $("challengeCount").textContent = data.challengeCount;
  const list = $("activityList");
  list.innerHTML = "";
  if (!data.activities.length) {
    const li = document.createElement("li");
    li.textContent = "No activity yet. Try the quiz or submit a pledge!";
    list.appendChild(li);
  } else {
    data.activities.forEach(item => {
      const li = document.createElement("li");
      li.textContent = item;
      list.appendChild(li);
    });
  }
}

// Mobile navigation
$("menuToggle").addEventListener("click", () => {
  const isOpen = $("navLinks").classList.toggle("open");
  $("menuToggle").setAttribute("aria-expanded", String(isOpen));
});
document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click", () => {
    $("navLinks").classList.remove("open");
    $("menuToggle").setAttribute("aria-expanded", "false");
  });
});

// Dark mode
if (localStorage.getItem("ecoCampusTheme") === "dark") document.body.classList.add("dark");
$("themeToggle").textContent = document.body.classList.contains("dark") ? "☀" : "☾";
$("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const dark = document.body.classList.contains("dark");
  localStorage.setItem("ecoCampusTheme", dark ? "dark" : "light");
  $("themeToggle").textContent = dark ? "☀" : "☾";
});

// Electricity calculator
$("calculatorForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("appliance").value.trim();
  const watts = Number($("wattage").value);
  const hours = Number($("hours").value);
  const days = Number($("days").value);
  if (!name || watts <= 0 || hours <= 0 || hours > 24 || days <= 0) {
    $("calculatorResult").textContent = "Please enter valid values. Hours must be 24 or less.";
    return;
  }
  const daily = (watts * hours) / 1000;
  const total = daily * days;
  $("calculatorResult").textContent =
    `${name}: ${daily.toFixed(3)} kWh per day and ${total.toFixed(2)} kWh over ${days} days.`;
});

// Awareness quiz
const questions = [
  { q: "Which action helps save electricity in an empty classroom?", options: ["Keep all lights on", "Switch off unused lights and fans", "Leave computers running"], answer: 1, why: "Switching off unused appliances avoids unnecessary electricity use." },
  { q: "What does kWh measure?", options: ["Electrical energy", "Room temperature", "Internet speed"], answer: 0, why: "A kilowatt-hour is a unit of electrical energy." },
  { q: "Which type of bulb is generally more energy-efficient?", options: ["Incandescent bulb", "LED bulb", "Candle"], answer: 1, why: "LED bulbs generally use less electricity for similar lighting." },
  { q: "What should you do before leaving a computer lab?", options: ["Leave every monitor on", "Check approved shutdown instructions and switch off equipment when appropriate", "Turn on extra lights"], answer: 1, why: "Follow lab rules and power down equipment that is not needed." },
  { q: "Why should we save electricity?", options: ["To waste more energy", "To use resources responsibly", "To keep devices on all day"], answer: 1, why: "Saving electricity reduces waste and supports responsible resource use." }
];
let questionIndex = 0;
let score = 0;
let answered = false;

function showQuestion() {
  const item = questions[questionIndex];
  answered = false;
  $("questionCount").textContent = `Question ${questionIndex + 1} of ${questions.length}`;
  $("quizProgressText").textContent = `${Math.round(questionIndex / questions.length * 100)}% completed`;
  $("quizProgress").style.width = `${questionIndex / questions.length * 100}%`;
  $("questionText").textContent = item.q;
  $("quizFeedback").textContent = "";
  $("nextQuestion").disabled = true;
  $("nextQuestion").textContent = questionIndex === questions.length - 1 ? "See my result" : "Next Question";
  const options = $("answerOptions");
  options.innerHTML = "";
  item.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.className = "answer-option";
    button.type = "button";
    button.textContent = option;
    button.addEventListener("click", () => chooseAnswer(index, button));
    options.appendChild(button);
  });
}
function chooseAnswer(selected, selectedButton) {
  if (answered) return;
  answered = true;
  const correct = questions[questionIndex].answer;
  [...$("answerOptions").children].forEach((button, index) => {
    button.disabled = true;
    if (index === correct) button.classList.add("correct");
  });
  if (selected === correct) {
    score++;
    $("quizFeedback").textContent = "Correct! " + questions[questionIndex].why;
  } else {
    selectedButton.classList.add("wrong");
    $("quizFeedback").textContent = "Not quite. " + questions[questionIndex].why;
  }
  $("nextQuestion").disabled = false;
  $("quizProgress").style.width = `${(questionIndex + 1) / questions.length * 100}%`;
  $("quizProgressText").textContent = `${Math.round((questionIndex + 1) / questions.length * 100)}% completed`;
}
$("nextQuestion").addEventListener("click", () => {
  if (!answered) return;
  if (questionIndex < questions.length - 1) {
    questionIndex++;
    showQuestion();
  } else {
    data.quizAttempts++;
    addActivity(`Completed awareness quiz: ${score} out of ${questions.length}.`);
    saveData();
    $("questionText").textContent = `Your score: ${score} / ${questions.length}`;
    $("answerOptions").innerHTML = "";
    $("quizFeedback").textContent = score === questions.length ? "Excellent! You are an electricity-saving champion." : "Good effort! Review the tips and try again.";
    $("nextQuestion").disabled = true;
    $("nextQuestion").textContent = "Quiz completed";
  }
});
$("restartQuiz").addEventListener("click", () => {
  questionIndex = 0;
  score = 0;
  showQuestion();
});
showQuestion();

// Daily challenge: rotates by date, one completion per calendar day on this browser
const challenges = [
  "Switch off lights and fans when leaving an empty classroom.",
  "Use daylight instead of electric lights when it is bright enough.",
  "Check that shared computers are not left running unnecessarily.",
  "Remind a friend to switch off unused electrical appliances.",
  "Use power-saving settings on a computer or laptop."
];
const dayNumber = Math.floor(Date.now() / 86400000);
$("challengeText").textContent = challenges[dayNumber % challenges.length];
const todayKey = "ecoChallengeDone-" + new Date().toISOString().slice(0, 10);
if (localStorage.getItem(todayKey)) {
  $("completeChallenge").disabled = true;
  $("completeChallenge").textContent = "Completed today ✓";
}
$("completeChallenge").addEventListener("click", () => {
  if (localStorage.getItem(todayKey)) return;
  localStorage.setItem(todayKey, "yes");
  data.challengeCount++;
  addActivity("Completed today's electricity-saving challenge.");
  saveData();
  $("completeChallenge").disabled = true;
  $("completeChallenge").textContent = "Completed today ✓";
  $("challengeMessage").textContent = "Well done! Keep this energy-saving habit going.";
});

// Student pledge
$("pledgeForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("studentName").value.trim();
  const department = $("studentClass").value.trim();
  if (!name || !$("pledgeAgree").checked) return;
  data.pledges.push({ name, department, date: new Date().toLocaleDateString() });
  addActivity(`${name} submitted an electricity-saving pledge.`);
  saveData();
  $("pledgeMessage").textContent = "Thank you, " + name + "! Your pledge has been recorded on this browser.";
  $("pledgeForm").reset();
});

// Feedback
$("feedbackForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("feedbackName").value.trim() || "Anonymous";
  const type = $("feedbackType").value;
  const message = $("feedbackText").value.trim();
  if (!message) return;
  data.feedback.push({ name, type, message, date: new Date().toLocaleDateString() });
  addActivity(`${name} shared a suggestion (${type}).`);
  saveData();
  $("feedbackMessage").textContent = "Thank you! Your suggestion has been saved in this browser.";
  $("feedbackForm").reset();
});

// Back-to-top button and footer year
window.addEventListener("scroll", () => {
  $("backTop").style.display = window.scrollY > 400 ? "block" : "none";
});
$("backTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
$("year").textContent = new Date().getFullYear();

updateDashboard();
