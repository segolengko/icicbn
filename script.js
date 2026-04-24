const liveMinute = document.querySelector("#live-minute");
const lockTimer = document.querySelector("#lock-timer");
const predictionForm = document.querySelector("#prediction-form");
const predictionMessage = document.querySelector("#prediction-message");
const homeScore = document.querySelector("#home-score");
const awayScore = document.querySelector("#away-score");
const revealItems = document.querySelectorAll(".reveal");

let currentMinute = 64;
let timerMinutes = 4;
let timerSeconds = 22;

function renderLiveMinute() {
  if (!liveMinute) {
    return;
  }

  liveMinute.textContent = `${currentMinute}'`;
}

function tickLiveMinute() {
  if (currentMinute < 90) {
    currentMinute += 1;
    renderLiveMinute();
  }
}

function renderLockTimer() {
  if (!lockTimer) {
    return;
  }

  const seconds = String(timerSeconds).padStart(2, "0");
  lockTimer.textContent = `${timerMinutes}:${seconds} left`;
}

function tickLockTimer() {
  if (timerMinutes === 0 && timerSeconds === 0) {
    return;
  }

  if (timerSeconds === 0) {
    timerMinutes -= 1;
    timerSeconds = 59;
  } else {
    timerSeconds -= 1;
  }

  renderLockTimer();
}

function loadPrediction() {
  const savedPrediction = localStorage.getItem("inter-fans-prediction");

  if (!savedPrediction || !homeScore || !awayScore || !predictionMessage) {
    return;
  }

  try {
    const parsed = JSON.parse(savedPrediction);
    homeScore.value = parsed.home;
    awayScore.value = parsed.away;
    predictionMessage.textContent = `Saved locally: Inter ${parsed.home} - ${parsed.away} Rivals.`;
  } catch (error) {
    localStorage.removeItem("inter-fans-prediction");
  }
}

function savePrediction(event) {
  event.preventDefault();

  if (!homeScore || !awayScore || !predictionMessage) {
    return;
  }

  const payload = {
    home: String(homeScore.value || "0"),
    away: String(awayScore.value || "0"),
  };

  localStorage.setItem("inter-fans-prediction", JSON.stringify(payload));
  localStorage.setItem("inter-fans-watch-party", "Saturday 20:45");
  predictionMessage.textContent = `Prediction locked: Inter ${payload.home} - ${payload.away} Rivals.`;
}

function initReveal() {
  if (!revealItems.length) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.16,
    }
  );

  revealItems.forEach((item) => observer.observe(item));
}

renderLiveMinute();
renderLockTimer();
loadPrediction();
initReveal();

if (predictionForm) {
  predictionForm.addEventListener("submit", savePrediction);
}

setInterval(tickLiveMinute, 45000);
setInterval(tickLockTimer, 1000);
