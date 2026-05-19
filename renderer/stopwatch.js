// === Stopwatch Module ===

let swRunning = false;
let swStartTime = 0;
let swElapsed = 0;       // accumulated ms before pause
let swInterval = null;
let swLapCount = 0;
let swLastLapTime = 0;    // accumulated ms at last lap

const swDisplay = document.getElementById('sw-display');
const swStartBtn = document.getElementById('sw-start-btn');
const swLapBtn = document.getElementById('sw-lap-btn');
const swResetBtn = document.getElementById('sw-reset-btn');
const swLapList = document.getElementById('lap-list');

function swFormatTime(ms) {
  const totalCs = Math.floor(ms / 10);
  const cs = totalCs % 100;
  const totalSec = Math.floor(totalCs / 100);
  const s = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const m = totalMin % 60;
  const h = Math.floor(totalMin / 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

function swUpdateDisplay() {
  const now = Date.now();
  const totalMs = swElapsed + (swRunning ? now - swStartTime : 0);
  swDisplay.textContent = swFormatTime(totalMs);
}

function swStart() {
  if (swRunning) return;
  swRunning = true;
  swStartTime = Date.now();
  swStartBtn.textContent = '暂停';
  swLapBtn.disabled = false;
  swResetBtn.disabled = true;

  swInterval = setInterval(swUpdateDisplay, 20);
}

function swPause() {
  if (!swRunning) return;
  swRunning = false;
  swElapsed += Date.now() - swStartTime;
  clearInterval(swInterval);
  swInterval = null;
  swStartBtn.textContent = '继续';
  swLapBtn.disabled = true;
  swResetBtn.disabled = false;
  swUpdateDisplay();
}

function swReset() {
  swRunning = false;
  swElapsed = 0;
  swLastLapTime = 0;
  swLapCount = 0;
  if (swInterval) {
    clearInterval(swInterval);
    swInterval = null;
  }
  swDisplay.textContent = '00:00:00.00';
  swStartBtn.textContent = '开始';
  swLapBtn.disabled = true;
  swResetBtn.disabled = false;
  swLapList.innerHTML = '';
}

function swLap() {
  if (!swRunning) return;
  const now = Date.now();
  const totalMs = swElapsed + (now - swStartTime);
  const lapMs = totalMs - swLastLapTime;
  swLastLapTime = totalMs;
  swLapCount++;

  const item = document.createElement('div');
  item.className = 'lap-item';
  item.innerHTML = `
    <span class="lap-num">计次 ${swLapCount}</span>
    <span class="lap-time">${swFormatTime(lapMs)}</span>
  `;
  swLapList.prepend(item);
}

swStartBtn.addEventListener('click', () => {
  if (swRunning) {
    swPause();
  } else {
    swStart();
  }
});

swLapBtn.addEventListener('click', swLap);
swResetBtn.addEventListener('click', swReset);
