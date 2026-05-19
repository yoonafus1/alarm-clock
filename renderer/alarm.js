// === Alarm Module ===

const ALARM_STORAGE_KEY = 'alarms';

let alarms = [];
let alarmCheckInterval = null;

// Populate hour/minute selectors
(function initAlarmSelectors() {
  const hourSel = document.getElementById('alarm-hour');
  const minSel = document.getElementById('alarm-minute');
  for (let i = 0; i < 24; i++) {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = String(i).padStart(2, '0');
    hourSel.appendChild(opt);
  }
  for (let i = 0; i < 60; i++) {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = String(i).padStart(2, '0');
    minSel.appendChild(opt);
  }
  // Set default to current time + 1 min
  const now = new Date();
  hourSel.value = now.getHours();
  minSel.value = (now.getMinutes() + 1) % 60;
})();

// Load alarms from localStorage
function loadAlarms() {
  try {
    const data = localStorage.getItem(ALARM_STORAGE_KEY);
    alarms = data ? JSON.parse(data) : [];
  } catch {
    alarms = [];
  }
}

function saveAlarms() {
  localStorage.setItem(ALARM_STORAGE_KEY, JSON.stringify(alarms));
}

function renderAlarmList() {
  const container = document.getElementById('alarm-list');
  if (alarms.length === 0) {
    container.innerHTML = '<p class="empty-msg">暂无闹钟</p>';
    return;
  }
  container.innerHTML = alarms
    .map(
      (a, i) => `
      <div class="alarm-item">
        <div>
          <span class="alarm-time-text">${String(a.hour).padStart(2, '0')}:${String(a.minute).padStart(2, '0')}</span>
          <span class="alarm-status ${a.enabled ? '' : 'disabled'}">${a.enabled ? '● 已开启' : '○ 已关闭'}</span>
        </div>
        <div>
          <button class="btn-danger" data-index="${i}" data-action="toggle">${a.enabled ? '关闭' : '开启'}</button>
          <button class="btn-danger" data-index="${i}" data-action="delete">删除</button>
        </div>
      </div>
    `
    )
    .join('');
}

function addAlarm(hour, minute) {
  // Check duplicate
  const exists = alarms.some((a) => a.hour === hour && a.minute === minute && a.enabled);
  if (exists) return;

  alarms.push({ hour, minute, enabled: true });
  saveAlarms();
  renderAlarmList();
}

function deleteAlarm(index) {
  alarms.splice(index, 1);
  saveAlarms();
  renderAlarmList();
}

function toggleAlarm(index) {
  alarms[index].enabled = !alarms[index].enabled;
  saveAlarms();
  renderAlarmList();
}

// Alarm check loop
function startAlarmCheck() {
  if (alarmCheckInterval) return;
  alarmCheckInterval = setInterval(() => {
    const now = new Date();
    const h = now.getHours();
    const m = now.getMinutes();

    for (const alarm of alarms) {
      if (alarm.enabled && alarm.hour === h && alarm.minute === m) {
        // Avoid re-triggering
        if (alarm._lastTriggered !== `${h}:${m}`) {
          alarm._lastTriggered = `${h}:${m}`;
          saveAlarms();
          triggerAlarm(alarm);
        }
      }
    }
  }, 1000);
}

// Audio context for alarm sound
let audioCtx = null;

function playAlarmSound() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  const ctx = audioCtx;

  // Create a beeping sound
  let beepCount = 0;
  const beepInterval = setInterval(() => {
    if (beepCount >= 20) {
      clearInterval(beepInterval);
      return;
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'square';
    osc.frequency.value = 880;
    gain.gain.value = 0.3;
    osc.start();
    // Fade out
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
    osc.stop(ctx.currentTime + 0.15);
    beepCount++;
  }, 200);
}

let ringingAlarm = null;

function triggerAlarm(alarm) {
  ringingAlarm = alarm;
  const overlay = document.getElementById('alarm-overlay');
  const timeDisplay = document.getElementById('overlay-time');
  timeDisplay.textContent = `${String(alarm.hour).padStart(2, '0')}:${String(alarm.minute).padStart(2, '0')}`;
  overlay.classList.remove('hidden');

  playAlarmSound();

  // Show system notification
  if (window.electronAPI) {
    window.electronAPI.showNotification(
      '闹钟',
      `⏰ ${String(alarm.hour).padStart(2, '0')}:${String(alarm.minute).padStart(2, '0')} 闹钟响了！`
    );
  }
}

function dismissAlarm() {
  const overlay = document.getElementById('alarm-overlay');
  overlay.classList.add('hidden');
  ringingAlarm = null;
}

function snoozeAlarm() {
  if (ringingAlarm) {
    const snoozeMinute = (ringingAlarm.minute + 5) % 60;
    const snoozeHour = ringingAlarm.hour + (ringingAlarm.minute + 5 >= 60 ? 1 : 0);
    addAlarm(snoozeHour % 24, snoozeMinute);
  }
  dismissAlarm();
}

// Event listeners
document.getElementById('alarm-add-btn').addEventListener('click', () => {
  const hour = parseInt(document.getElementById('alarm-hour').value, 10);
  const minute = parseInt(document.getElementById('alarm-minute').value, 10);
  addAlarm(hour, minute);
});

document.getElementById('alarm-list').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const index = parseInt(btn.dataset.index, 10);
  if (btn.dataset.action === 'delete') deleteAlarm(index);
  if (btn.dataset.action === 'toggle') toggleAlarm(index);
});

document.getElementById('alarm-dismiss-btn').addEventListener('click', dismissAlarm);
document.getElementById('alarm-snooze-btn').addEventListener('click', snoozeAlarm);

// Initialize
loadAlarms();
renderAlarmList();
startAlarmCheck();
