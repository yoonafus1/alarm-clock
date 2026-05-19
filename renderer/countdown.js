// === Countdown Module ===

let cdRemaining = 0;       // remaining seconds
let cdTotal = 0;           // total seconds for progress
let cdInterval = null;
let cdStartTime = null;
let cdRunning = false;

const cdDisplay = document.getElementById('cd-display');
const cdHour = document.getElementById('cd-hour');
const cdMinute = document.getElementById('cd-minute');
const cdSecond = document.getElementById('cd-second');
const cdStartBtn = document.getElementById('cd-start-btn');
const cdPauseBtn = document.getElementById('cd-pause-btn');
const cdResetBtn = document.getElementById('cd-reset-btn');

function cdUpdateDisplay() {
  const h = Math.floor(cdRemaining / 3600);
  const m = Math.floor((cdRemaining % 3600) / 60);
  const s = cdRemaining % 60;
  cdDisplay.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function cdStopTimer() {
  if (cdInterval) {
    clearInterval(cdInterval);
    cdInterval = null;
  }
  cdRunning = false;
}

function cdPlayBeep() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  // Three quick beeps
  for (let i = 0; i < 3; i++) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.value = 660;
    gain.gain.value = 0.3;
    osc.start(ctx.currentTime + i * 0.25);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.25 + 0.15);
    osc.stop(ctx.currentTime + i * 0.25 + 0.15);
  }
}

function cdStart() {
  if (cdRunning) return;

  // If not resumed from pause, read inputs
  if (cdRemaining <= 0) {
    const h = parseInt(cdHour.value, 10) || 0;
    const m = parseInt(cdMinute.value, 10) || 0;
    const s = parseInt(cdSecond.value, 10) || 0;
    cdTotal = h * 3600 + m * 60 + s;
    cdRemaining = cdTotal;

    if (cdTotal <= 0) return;
  }

  cdStartTime = Date.now();
  cdRunning = true;
  cdStartBtn.disabled = true;
  cdPauseBtn.disabled = false;
  cdHour.disabled = true;
  cdMinute.disabled = true;
  cdSecond.disabled = true;

  cdInterval = setInterval(() => {
    const elapsed = Math.floor((Date.now() - cdStartTime) / 1000);
    cdRemaining = cdTotal - elapsed;

    if (cdRemaining <= 0) {
      cdRemaining = 0;
      cdUpdateDisplay();
      cdPlayBeep();
      cdDisplay.classList.add('blink');
      cdStopTimer();
      cdStartBtn.disabled = false;
      cdStartBtn.textContent = '开始';
      cdPauseBtn.disabled = true;
      cdHour.disabled = false;
      cdMinute.disabled = false;
      cdSecond.disabled = false;
      return;
    }

    cdUpdateDisplay();
  }, 200);
}

function cdPause() {
  cdStopTimer();
  cdRunning = false;
  cdStartBtn.disabled = false;
  cdStartBtn.textContent = '继续';
  cdPauseBtn.disabled = true;
  // Save current remaining as total for resume
  cdTotal = cdRemaining;
}

function cdReset() {
  cdStopTimer();
  cdRunning = false;
  cdRemaining = 0;
  cdTotal = 0;
  cdDisplay.classList.remove('blink');
  cdUpdateDisplay();
  cdStartBtn.disabled = false;
  cdStartBtn.textContent = '开始';
  cdPauseBtn.disabled = true;
  cdHour.disabled = false;
  cdMinute.disabled = false;
  cdSecond.disabled = false;
}

cdStartBtn.addEventListener('click', cdStart);
cdPauseBtn.addEventListener('click', cdPause);
cdResetBtn.addEventListener('click', cdReset);

// Initialize display
cdUpdateDisplay();
