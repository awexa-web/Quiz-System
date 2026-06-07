const QUESTIONS = [
  {
    q: "What is the main objective of coding in software engineering?",
    opts: ["To create hardware", "To transform design into source code", "To manage projects", "To write requirements"],
    ans: 1
  },
  {
    q: "Which testing technique focuses on the internal logic of a program?",
    opts: ["Black-box testing", "Acceptance testing", "White-box testing", "Beta testing"],
    ans: 2
  },
  {
    q: "What does KISS stand for in coding principles?",
    opts: ["Keep It Safe and Secure", "Keep It Small and Stable", "Keep It Simple and Small", "Keep It Smart and Short"],
    ans: 2
  },
  {
    q: "Which of the following is NOT one of the Four P's of project management?",
    opts: ["People", "Product", "Programming", "Process"],
    ans: 2
  },
  {
    q: "A milestone in a software project is:",
    opts: ["A programming language", "A project checkpoint", "A software bug", "A testing technique"],
    ans: 1
  },
  {
    q: "Which activity is concerned with identifying and minimizing project risks?",
    opts: ["Coding", "Scheduling", "Risk Management", "Documentation"],
    ans: 2
  },
  {
    q: "Which type of maintenance is performed to fix software faults?",
    opts: ["Adaptive Maintenance", "Perfective Maintenance", "Preventive Maintenance", "Corrective Maintenance"],
    ans: 3
  },
  {
    q: "Adaptive maintenance is mainly performed to:",
    opts: ["Fix coding errors", "Improve documentation", "Adapt software to a new environment", "Reduce software size"],
    ans: 2
  },
  {
    q: "Which testing level checks whether combined modules work correctly together?",
    opts: ["Unit Testing", "Integration Testing", "Alpha Testing", "Validation Testing"],
    ans: 1
  },
  {
    q: "According to Lehman's Law, software that is used in the real world must:",
    opts: ["Remain unchanged", "Continuously change", "Be rewritten every year", "Avoid maintenance"],
    ans: 1
  }
];

const TOTAL = QUESTIONS.length;
const TIME = 30;

let state = {
  current: 0,
  answers: Array(TOTAL).fill(null),
  timeLeft: TIME,
  finished: false
};

let timer = null;

function save() {
  localStorage.setItem("quiz_state", JSON.stringify(state));
  updateResumeButton();
}

function load() {
  const raw = localStorage.getItem("quiz_state");

  if (!raw) return;

  try {
    const saved = JSON.parse(raw);

    if (saved && Array.isArray(saved.answers)) {
      state = { ...state, ...saved };
    }
  } catch (e) {}
}

function show(id) {
  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.toggle("active", screen.id === id);
  });
}

function updateResumeButton() {
  const resumeBtn = document.getElementById("resume-btn");

  if (!resumeBtn) return;

  resumeBtn.style.display =
    state.answers.some(a => a !== null) && !state.finished
      ? "inline-flex"
      : "none";
}

function render() {
  const q = QUESTIONS[state.current];

  document.getElementById("q-current").textContent = state.current + 1;

  document.getElementById("progress-fill").style.width =
    `${(state.answers.filter(a => a !== null).length / TOTAL) * 100}%`;

  document.getElementById("question-text").textContent = q.q;

  updateTimer();

  const grid = document.getElementById("options-grid");
  grid.innerHTML = "";

  q.opts.forEach((opt, i) => {
    const btn = document.createElement("button");

    btn.className = "option";
    btn.textContent = opt;

    btn.disabled = state.answers[state.current] !== null;

    if (state.answers[state.current] === i) {
      btn.classList.add("selected");
    }

    if (state.answers[state.current] !== null) {
      if (i === q.ans) {
        btn.classList.add("correct");
      } else if (i === state.answers[state.current]) {
        btn.classList.add("wrong");
      }
    }

    btn.addEventListener("click", () => choose(i));

    grid.appendChild(btn);
  });

  document.getElementById("prev-btn").disabled =
    state.current === 0;

  document.getElementById("next-btn").disabled =
    state.current === TOTAL - 1;

  if (state.answers[state.current] === null && !state.finished) {
    resetTimer();
    startTimer();
  } else {
    stopTimer();
  }
}

function choose(i) {
  if (state.answers[state.current] !== null) return;

  state.answers[state.current] = i;

  save();
  render();

  setTimeout(() => {
    if (state.current < TOTAL - 1) {
      state.current++;
      save();
      render();
    } else {
      showResults();
    }
  }, 500);
}

function updateTimer() {
  const timerText = document.getElementById("timer-text");

  timerText.textContent = state.timeLeft;

  timerText.classList.remove("timer-warn", "timer-danger");

  if (state.timeLeft <= 5) {
    timerText.classList.add("timer-danger");
  } else if (state.timeLeft <= 10) {
    timerText.classList.add("timer-warn");
  }
}

function startTimer() {
  if (timer) return;

  timer = setInterval(() => {
    state.timeLeft--;

    updateTimer();

    if (state.timeLeft <= 0) {
      stopTimer();

      if (state.answers[state.current] === null) {
        state.answers[state.current] = -1;

        save();

        if (state.current < TOTAL - 1) {
          state.current++;
          state.timeLeft = TIME;
          render();
        } else {
          showResults();
        }
      }
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(timer);
  timer = null;
}

function resetTimer() {
  stopTimer();
  state.timeLeft = TIME;
  updateTimer();
}

function score() {
  return state.answers.reduce(
    (acc, ans, i) => {
      if (ans === null || ans === -1) {
        acc.skipped++;
      } else if (ans === QUESTIONS[i].ans) {
        acc.correct++;
      } else {
        acc.wrong++;
      }

      return acc;
    },
    {
      correct: 0,
      wrong: 0,
      skipped: 0
    }
  );
}

function showResults() {
  stopTimer();

  state.finished = true;

  save();

  const { correct, wrong, skipped } = score();

  const pct = Math.round((correct / TOTAL) * 100);

  document.getElementById("res-score").textContent =
    `${correct}/${TOTAL}`;

  document.getElementById("res-correct").textContent = correct;
  document.getElementById("wrong-result").textContent = wrong;
  document.getElementById("unansred-result").textContent = skipped;

  document.getElementById("result-percent").textContent =
    `${pct}%`;

  document.getElementById("res-pct").textContent =
    `Percentage: ${pct}%`;

  document.getElementById("res-message").textContent =
    pct <= 40
      ? "Needs Improvement"
      : pct <= 70
      ? "Good Effort"
      : pct <= 90
      ? "Great Work"
      : "Excellent";

  updateResumeButton();

  show("result-screen");
}

function restart() {
  localStorage.removeItem("quiz_state");

  state = {
    current: 0,
    answers: Array(TOTAL).fill(null),
    timeLeft: TIME,
    finished: false
  };

  updateResumeButton();

  show("quiz-screen");
  render();
}

function goHome() {
  stopTimer();
  save();
  show("welcome-screen");
}

function init() {
  load();

  document.getElementById("start-btn")
    .addEventListener("click", () => {
      show("quiz-screen");
      render();
    });

  document.getElementById("resume-btn")
    .addEventListener("click", () => {
      show("quiz-screen");
      render();
    });

  document.getElementById("prev-btn")
    .addEventListener("click", () => {
      if (state.current > 0) {
        state.current--;
        save();
        render();
      }
    });

  document.getElementById("next-btn")
    .addEventListener("click", () => {
      if (state.current < TOTAL - 1) {
        state.current++;
        save();
        render();
      }
    });

  document.getElementById("finish-btn")
    .addEventListener("click", () => {
      stopTimer();
      showResults();
    });

  document.getElementById("restart-btn")
    .addEventListener("click", restart);

  document.getElementById("home-btn")
    .addEventListener("click", goHome);

  document.getElementById("home-result-btn")
    .addEventListener("click", goHome);

  updateResumeButton();

  if (state.finished) {
    showResults();
  }
}

init();