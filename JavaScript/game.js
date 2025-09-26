// ==================== DOM Elements ====================
const playerNameEl = document.querySelector(".level-name .name");
const paragraphEl = document.querySelector(".keyboard .text");
const keyButtons = Array.from(document.querySelectorAll(".key"));
const shiftKey = document.querySelector(".shift");
const reloadBtn = document.getElementById("reload");
const speedCircle = document.getElementById("speed");
const accuracyCircle = document.getElementById("accuracy");
const svgCircles = document.querySelectorAll("svg");
const resultsEl = document.querySelector(".results");
const durationEl = document.querySelector(".results .duration span");
const wpmEl = document.querySelector(".wpm");
const accuracyValueEl = document.querySelector(".percentage");
const fontSize = document.getElementById("size");
const size = document.querySelectorAll(".font-size div ");
const toggle = document.querySelector(".toggle-checkbox");
const setting = document.getElementById("setting");

setting.onclick = () => {
  document.querySelector(".setting").classList.toggle("flex");
  document.querySelector(".setting").classList.toggle("hidden");
};

let block;
toggle.onclick = () => {
  if (toggle.checked) {
    block = true;
  } else {
    block = false;
  }

  if (block === true) {
    localStorage.setItem("block", "true");
  } else {
    localStorage.removeItem("block");
  }

  document.querySelector(".setting").classList.toggle("flex");
  document.querySelector(".setting").classList.toggle("hidden");
};

window.onload = function () {
  let isBlock = localStorage.getItem("block");
  if (isBlock === "true") {
    block = true;
    toggle.setAttribute("checked", "");
  } else {
    block = false;
  }
};

fontSize.onclick = () => {
  document.querySelector(".font-size").classList.toggle("flex");
  document.querySelector(".font-size").classList.toggle("hidden");
};

forEachElement(size, (el) => {
  el.addEventListener("click", () => {
    paragraphEl.classList.remove("small", "normal", "large");
    paragraphEl.classList.add(el.classList);
    document.querySelector(".font-size").classList.toggle("flex");
    document.querySelector(".font-size").classList.toggle("hidden");
  });
});

// ==================== Helper Functions ====================
function forEachElement(elements, callback) {
  elements.forEach(callback);
}

function animateCircle(circle, from, to, duration) {
  let start = null;
  function step(timestamp) {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const currentOffset = from + (to - from) * progress;
    circle.style.strokeDashoffset = currentOffset;
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function updateCircle(circle, progress, circumference) {
  const offset = circumference - progress * circumference;
  const currentOffset =
    parseFloat(circle.style.strokeDashoffset) || circumference;
  animateCircle(circle, currentOffset, offset, 500);
}

// ==================== Initialize ====================
const savedName = localStorage.getItem("username") || "Player";
playerNameEl.textContent += savedName;

const circleRadius = 70;
const circleCircumference = 2 * Math.PI * circleRadius;

forEachElement(svgCircles, (circle) => {
  circle.style.strokeDasharray = circleCircumference;
  circle.style.strokeDashoffset = circleCircumference;
});

reloadBtn.addEventListener("click", () => window.location.reload());

// ==================== Timer ====================
let seconds = 0;
let minutes = 0;
let formattedTime = "";

const timerInterval = setInterval(() => {
  seconds++;
  if (seconds === 60) {
    seconds = 0;
    minutes++;
  }
  formattedTime = `0${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
}, 1000);

// ==================== Game Variables ====================
let lettersArray = [];
let wordsArray = [];
let currentLetterIndex = 0;
let currentWordIndex = 0;
let currentWordLetters = [];

// ==================== Fetch Quote ====================
fetch("quotes.json")
  .then((res) => res.json())
  .then((data) => {
    const randomQuote = data[Math.floor(Math.random() * data.length)].quote;
    const parts = randomQuote.split("|");

    parts.forEach((word) => {
      const wordDiv = document.createElement("div");
      wordDiv.classList.add("word");

      word.split("").forEach((char) => {
        const span = document.createElement("span");
        span.classList.add("letter");
        span.textContent = char;
        wordDiv.appendChild(span);
      });

      paragraphEl.appendChild(wordDiv);
    });

    lettersArray = Array.from(document.querySelectorAll(".letter"));
    wordsArray = Array.from(document.querySelectorAll(".word"));
    const smallLetters = ["i", "l", "'", " ", "f", "t", ",", "."];

    lettersArray.forEach((el) => {
      if (smallLetters.includes(el.textContent.toLowerCase())) {
        el.classList.add("small-letter");
      }
    });

    currentWordLetters = Array.from(wordsArray[currentWordIndex].children);
    wordsArray[currentWordIndex].classList.add("border-bt");

    highlightKey(currentWordLetters[0]);

    document.addEventListener("keydown", handleKeyPress);

    // Remove used quote
    const quoteIndex = data.findIndex((q) => q.quote === randomQuote);
    if (quoteIndex !== -1) data.splice(quoteIndex, 1);
  });

// ==================== Functions ====================
function handleKeyPress(event) {
  const currentLetterEl = lettersArray[currentLetterIndex];
  if (!currentLetterEl || event.key === "Shift") return;

  if (event.key === "Backspace") {
    if (currentLetterIndex > 0) {
      currentLetterIndex--;
      const prevLetterEl = lettersArray[currentLetterIndex];
      prevLetterEl.classList.remove("true", "false", "done");
      highlightKey(prevLetterEl);
    }
    return;
  }

  currentLetterEl.classList.add("done");

  // تشغيل الصوت لكل ضغطة بدون انتظار
  if (event.key === currentLetterEl.textContent) {
    currentLetterEl.classList.add("true");
    const keySound = new Audio("sounds/keypress.mp3"); // ضع هنا رابط الصوت الصحيح
    keySound.play();
    currentLetterIndex++;
  } else {
    currentLetterEl.classList.add("false");
    const errorSound = new Audio("sounds/error.mp3"); // ضع هنا رابط صوت الخطأ
    errorSound.play();

    if (block !== true) {
      currentLetterIndex++;
    } else {
      setTimeout(() => {
        currentLetterEl.classList.remove("false", "done");
      }, 500);
    }
  }

  const nextLetterEl = lettersArray[currentLetterIndex];
  highlightKey(nextLetterEl);

  updateWordBorder();
}

function updateWordBorder() {
  const allDone = currentWordLetters
    .slice(0, -1)
    .every((c) => c.classList.contains("done"));

  if (allDone && currentWordIndex + 1 < wordsArray.length) {
    wordsArray[currentWordIndex].classList.remove("border-bt");
    currentWordIndex++;
    currentWordLetters = Array.from(wordsArray[currentWordIndex].children);
    wordsArray[currentWordIndex].classList.add("border-bt");
  }
}

function highlightKey(letterEl) {
  if (!letterEl) {
    endGame();
    return;
  }

  shiftKey.classList.remove("key-pressed");
  forEachElement(keyButtons, (btn) => btn.classList.remove("key-pressed"));

  const letter = letterEl.textContent;
  const isAsciiLetter = /[a-zA-Z]/.test(letter);
  const isUppercase = isAsciiLetter && letter === letter.toUpperCase();

  if (letter === " ") {
    const spaceBtn = keyButtons.find(
      (b) => b.textContent.trim().toLowerCase() === "space"
    );
    if (spaceBtn) spaceBtn.classList.add("key-pressed");
    return;
  }

  if (isUppercase) shiftKey.classList.add("key-pressed");

  forEachElement(keyButtons, (btn) => {
    if (!btn.textContent) return;
    if (
      (isAsciiLetter &&
        btn.textContent.toLowerCase() === letter.toLowerCase()) ||
      (!isAsciiLetter && btn.textContent === letter)
    ) {
      btn.classList.add("key-pressed");
    }
  });
}

function endGame() {
  clearInterval(timerInterval);

  resultsEl.style.display = "block";
  durationEl.textContent = formattedTime;

  const wrongLetters = document.querySelectorAll(".false");
  const numOfWrongLetter = lettersArray.length
    ? (wrongLetters.length / lettersArray.length) * 100
    : 0;
  const accuracyPercent = Math.round(100 - numOfWrongLetter);

  const wordPerMinute = lettersArray.length / 5 / (minutes + seconds / 60 || 1);

  wpmEl.textContent = Math.round(wordPerMinute);
  accuracyValueEl.textContent = `${accuracyPercent}%`;

  updateCircle(
    speedCircle,
    Math.min(wordPerMinute / 80, 1),
    circleCircumference
  );
  updateCircle(accuracyCircle, accuracyPercent / 100, circleCircumference);
}

let phone = document.querySelector(".phone");

if (/Mobi|Android/i.test(navigator.userAgent)) {
  // زائر من هاتف
  phone.classList.remove("hidden");
}
