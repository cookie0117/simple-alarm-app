let alarms = [];

const hoursInput = document.getElementById('hours');
const minutesInput = document.getElementById('minutes');
const setBtn = document.getElementById('setBtn');
const alarmList = document.getElementById('alarmList');

const audioContext = new (window.AudioContext || window.webkitAudioContext)();

setBtn.addEventListener('click', addAlarm);
document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addAlarm();
});

function addAlarm() {
    const hours = parseInt(hoursInput.value) || 0;
    const minutes = parseInt(minutesInput.value) || 0;

    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
        alert('Please enter valid time (00:00 - 23:59)');
        return;
    }

    const alarmTime = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

    alarms.push({ id: Date.now(), time: alarmTime });

    hoursInput.value = '';
    minutesInput.value = '';
    hoursInput.focus();

    renderAlarms();
}

function deleteAlarm(id) {
    alarms = alarms.filter(alarm => alarm.id !== id);
    renderAlarms();
}

function renderAlarms() {
    alarmList.innerHTML = '';

    if (alarms.length === 0) {
        alarmList.innerHTML = '<li class="empty-message">No alarms set</li>';
        return;
    }

    alarms.forEach(alarm => {
        const li = document.createElement('li');
        li.className = 'alarm-item';
        li.innerHTML = `
            <span class="alarm-time">${alarm.time}</span>
            <button class="delete-btn" onclick="deleteAlarm(${alarm.id})">Delete</button>
        `;
        alarmList.appendChild(li);
    });
}

function checkAlarms() {
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    alarms.forEach(alarm => {
        if (alarm.time === currentTime && !alarm.triggered) {
            alarm.triggered = true;
            triggerAlarm();
            setTimeout(() => {
                alarm.triggered = false;
            }, 60000);
        }
    });
}

function triggerAlarm() {
    alert('⏰ Alarm! Time\'s up!');
    playSound();
}

function playSound() {
    const now = audioContext.currentTime;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.connect(gain);
    gain.connect(audioContext.destination);

    osc.frequency.value = 800;
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

    osc.start(now);
    osc.stop(now + 0.5);
}

setInterval(checkAlarms, 1000);
renderAlarms();
hoursInput.focus();
