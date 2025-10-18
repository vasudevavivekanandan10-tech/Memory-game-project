const cardsArray = [
  "🍎", "🍎",
  "🍌", "🍌",
  "🍇", "🍇",
  "🍉", "🍉",
  "🍒", "🍒",
  "🍍", "🍍",
  "🥝", "🥝",
  "🍑", "🍑"
];

const gameBoard = document.getElementById("gameBoard");
const restartBtn = document.getElementById("restartBtn");
const movesText = document.getElementById("moves");
const timerText = document.getElementById("timer");
const bestScoreText = document.getElementById("bestScore");
const bestTimeText = document.getElementById("bestTime");
const popup = document.getElementById("winPopup");
const finalMoves = document.getElementById("finalMoves");
const finalTime = document.getElementById("finalTime");
const bestMoves = document.getElementById("bestMoves");
const bestTimePopup = document.getElementById("bestTimePopup");
const playAgainBtn = document.getElementById("playAgainBtn");

let hasFlippedCard = false;
let lockBoard = false;
let firstCard, secondCard;
let moves = 0;
let matchedPairs = 0;
let startTime = null;
let timerInterval = null;

let bestScore = localStorage.getItem("memoryGameBestScore")
  ? parseInt(localStorage.getItem("memoryGameBestScore"))
  : null;
let fastestTime = localStorage.getItem("memoryGameFastestTime")
  ? parseInt(localStorage.getItem("memoryGameFastestTime"))
  : null;

// --- Sounds ---
const flipSound = new Audio("https://assets.mixkit.co/sfx/preview/mixkit-soft-game-click-2324.mp3");
const matchSound = new Audio("https://assets.mixkit.co/sfx/preview/mixkit-achievement-bell-600.mp3");
const winSound = new Audio("https://assets.mixkit.co/sfx/preview/mixkit-video-game-win-2016.mp3");

function shuffle(array) {
  let currentIndex = array.length,
    randomIndex;
  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
  }
  return array;
}

function initGame() {
  gameBoard.innerHTML = "";
  const shuffledCards = shuffle([...cardsArray]);
  matchedPairs = 0;
  moves = 0;
  movesText.textContent = `Moves: ${moves}`;
  popup.classList.remove("show");
  resetTimer();
  updateBestDisplay();

  shuffledCards.forEach((emoji) => {
    const card = document.createElement("div");
    card.classList.add("card");
    card.innerHTML = `
      <div class="front">${emoji}</div>
      <div class="back"></div>
    `;
    card.addEventListener("click", flipCard);
    gameBoard.appendChild(card);
  });
}

function startTimer() {
  if (!startTime) {
    startTime = Date.now();
    timerInterval = setInterval(updateTimer, 1000);
  }
}

function updateTimer() {
  const elapsed = Math.floor((Date.now() - startTime) / 1000);
  timerText.textContent = `Time: ${elapsed}s`;
}

function resetTimer() {
  clearInterval(timerInterval);
  startTime = null;
  timerText.textContent = "Time: 0s";
}

function flipCard() {
  if (lockBoard) return;
  if (this === firstCard) return;

  startTimer();

  this.classList.add("flip");
  flipSound.currentTime = 0;
  flipSound.play();

  if (!hasFlippedCard) {
    hasFlippedCard = true;
    firstCard = this;
    return;
  }

  secondCard = this;
  moves++;
  movesText.textContent = `Moves: ${moves}`;
  checkForMatch();
}

function checkForMatch() {
  const isMatch =
    firstCard.querySelector(".front").textContent ===
    secondCard.querySelector(".front").textContent;

  isMatch ? handleMatch() : unflipCards();
}

function handleMatch() {
  firstCard.removeEventListener("click", flipCard);
  secondCard.removeEventListener("click", flipCard);
  matchedPairs++;
  matchSound.currentTime = 0;
  matchSound.play();

  if (matchedPairs === cardsArray.length / 2) {
    setTimeout(showWinPopup, 600);
  }

  resetBoard();
}

function unflipCards() {
  lockBoard = true;
  setTimeout(() => {
    firstCard.classList.remove("flip");
    secondCard.classList.remove("flip");
    resetBoard();
  }, 1000);
}

function resetBoard() {
  [hasFlippedCard, lockBoard] = [false, false];
  [firstCard, secondCard] = [null, null];
}

function showWinPopup() {
  clearInterval(timerInterval);
  const totalTime = Math.floor((Date.now() - startTime) / 1000);
  winSound.currentTime = 0;
  winSound.play();

  finalMoves.textContent = `You finished in ${moves} moves!`;
  finalTime.textContent = `Your time: ${totalTime}s`;

  // Update best stats
  if (!bestScore || moves < bestScore) {
    bestScore = moves;
    localStorage.setItem("memoryGameBestScore", bestScore);
  }

  if (!fastestTime || totalTime < fastestTime) {
    fastestTime = totalTime;
    localStorage.setItem("memoryGameFastestTime", fastestTime);
  }

  bestMoves.textContent = `🏆 Best Moves: ${bestScore}`;
  bestTimePopup.textContent = `⚡ Fastest Time: ${fastestTime}s`;

  popup.classList.add("show");
  updateBestDisplay();
}

function updateBestDisplay() {
  bestScoreText.textContent = bestScore ? `Best: ${bestScore}` : "Best: --";
  bestTimeText.textContent = fastestTime ? `Fastest: ${fastestTime}s` : "Fastest: --";
}

restartBtn.addEventListener("click", initGame);
playAgainBtn.addEventListener("click", initGame);

initGame();
