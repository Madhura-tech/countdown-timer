// DOM elements
const targetDateInput = document.getElementById('targetDate');
const targetTimeInput = document.getElementById('targetTime');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const timerDisplay = document.getElementById('timerDisplay');
const message = document.getElementById('message');
const timersList = document.getElementById('timersList');

// Timer elements
const daysElement = document.getElementById('days');
const hoursElement = document.getElementById('hours');
const minutesElement = document.getElementById('minutes');
const secondsElement = document.getElementById('seconds');

// Global variables
let mainInterval = null;
let activeTimers = [];
let timerIdCounter = 1;

// Event listeners
startBtn.addEventListener('click', startCountdown);
resetBtn.addEventListener('click', resetTimer);

// Set default date and time (tomorrow at current time)
function setDefaultDateTime() {
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    
    targetDateInput.value = tomorrow.toISOString().split('T')[0];
    targetTimeInput.value = now.toTimeString().slice(0, 5);
}

// Start countdown function
function startCountdown() {
    const targetDate = targetDateInput.value;
    const targetTime = targetTimeInput.value;
    
    // Validation
    if (!targetDate || !targetTime) {
        showMessage('Please select both date and time!', 'error');
        return;
    }
    
    const targetDateTime = new Date(`${targetDate}T${targetTime}`);
    const now = new Date();
    
    if (targetDateTime <= now) {
        showMessage('Please select a future date and time!', 'error');
        return;
    }
    
    // Add to multiple timers
    addMultipleTimer(targetDateTime);
    
    // Start main countdown
    startMainCountdown(targetDateTime);
    
    // Show timer display
    timerDisplay.classList.add('active');
    showMessage('Countdown started!', 'success');
}

// Start main countdown
function startMainCountdown(targetDateTime) {
    // Clear existing interval
    if (mainInterval) {
        clearInterval(mainInterval);
    }
    
    // Update immediately
    updateMainDisplay(targetDateTime);
    
    // Update every second
    mainInterval = setInterval(() => {
        updateMainDisplay(targetDateTime);
    }, 1000);
}

// Update main display
function updateMainDisplay(targetDateTime) {
    const now = new Date();
    const timeDiff = targetDateTime - now;
    
    if (timeDiff <= 0) {
        // Timer finished
        clearInterval(mainInterval);
        daysElement.textContent = '00';
        hoursElement.textContent = '00';
        minutesElement.textContent = '00';
        secondsElement.textContent = '00';
        
        showMessage('🎉 Time\'s up! 🎉', 'success');
        playNotificationSound();
        triggerCelebration();
        return;
    }
    
    // Calculate time units
    const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);
    
    // Update display
    daysElement.textContent = String(days).padStart(2, '0');
    hoursElement.textContent = String(hours).padStart(2, '0');
    minutesElement.textContent = String(minutes).padStart(2, '0');
    secondsElement.textContent = String(seconds).padStart(2, '0');
}

// Reset timer
function resetTimer() {
    if (mainInterval) {
        clearInterval(mainInterval);
        mainInterval = null;
    }
    
    timerDisplay.classList.remove('active');
    message.textContent = '';
    message.className = 'message';
    
    // Reset display
    daysElement.textContent = '00';
    hoursElement.textContent = '00';
    minutesElement.textContent = '00';
    secondsElement.textContent = '00';
}

// Show message with animation
function showMessage(text, type = '') {
    message.textContent = text;
    message.className = `message ${type}`;
    
    // Clear message after 3 seconds
    setTimeout(() => {
        if (message.textContent === text) {
            message.textContent = '';
            message.className = 'message';
        }
    }, 3000);
}

// Add multiple timer
function addMultipleTimer(targetDateTime) {
    const timer = {
        id: timerIdCounter++,
        target: targetDateTime,
        name: `Timer ${timerIdCounter - 1}`,
        interval: null
    };
    
    activeTimers.push(timer);
    renderMultipleTimers();
    startMultipleTimer(timer);
}

// Start multiple timer
function startMultipleTimer(timer) {
    timer.interval = setInterval(() => {
        updateMultipleTimer(timer);
    }, 1000);
    
    // Update immediately
    updateMultipleTimer(timer);
}

// Update multiple timer
function updateMultipleTimer(timer) {
    const now = new Date();
    const timeDiff = timer.target - now;
    
    if (timeDiff <= 0) {
        // Timer finished
        clearInterval(timer.interval);
        removeTimer(timer.id);
        playNotificationSound();
        showMessage(`${timer.name} finished!`, 'success');
        return;
    }
    
    // Calculate time units
    const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);
    
    // Update timer display
    const timerElement = document.getElementById(`timer-${timer.id}`);
    if (timerElement) {
        const countdownElement = timerElement.querySelector('.timer-countdown');
        countdownElement.textContent = `${days}d ${hours}h ${minutes}m ${seconds}s`;
    }
}

// Render multiple timers
function renderMultipleTimers() {
    timersList.innerHTML = '';
    
    activeTimers.forEach(timer => {
        const timerElement = document.createElement('div');
        timerElement.className = 'timer-item';
        timerElement.id = `timer-${timer.id}`;
        
        timerElement.innerHTML = `
            <div class="timer-info">
                <div class="timer-name">${timer.name}</div>
                <div class="timer-target">${timer.target.toLocaleString()}</div>
            </div>
            <div class="timer-countdown">Calculating...</div>
            <button class="delete-timer" onclick="removeTimer(${timer.id})">Delete</button>
        `;
        
        timersList.appendChild(timerElement);
    });
}

// Remove timer
function removeTimer(timerId) {
    const timerIndex = activeTimers.findIndex(timer => timer.id === timerId);
    if (timerIndex !== -1) {
        const timer = activeTimers[timerIndex];
        if (timer.interval) {
            clearInterval(timer.interval);
        }
        activeTimers.splice(timerIndex, 1);
        renderMultipleTimers();
    }
}

// Play notification sound
function playNotificationSound() {
    try {
        // Create audio context for sound effect
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        // Create oscillator for beep sound
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
        console.log('Audio not supported');
    }
}

// Trigger celebration animation
function triggerCelebration() {
    // Add celebration class to timer units
    document.querySelectorAll('.time-unit').forEach(unit => {
        unit.style.animation = 'celebration 1s ease-in-out';
    });
    
    // Create confetti effect
    createConfetti();
    
    // Reset animation after 1 second
    setTimeout(() => {
        document.querySelectorAll('.time-unit').forEach(unit => {
            unit.style.animation = '';
        });
    }, 1000);
}

// Create confetti effect
function createConfetti() {
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7'];
    
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.style.position = 'fixed';
        confetti.style.width = '10px';
        confetti.style.height = '10px';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.left = Math.random() * 100 + 'vw';
        confetti.style.top = '-10px';
        confetti.style.zIndex = '1000';
        confetti.style.borderRadius = '50%';
        confetti.style.pointerEvents = 'none';
        
        document.body.appendChild(confetti);
        
        // Animate confetti falling
        const animation = confetti.animate([
            { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
            { transform: `translateY(100vh) rotate(360deg)`, opacity: 0 }
        ], {
            duration: Math.random() * 2000 + 1000,
            easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
        });
        
        animation.onfinish = () => {
            confetti.remove();
        };
    }
}

// Initialize app
function init() {
    setDefaultDateTime();
    
    // Focus on date input
    targetDateInput.focus();
}

// Start app when page loads
window.addEventListener('load', init);

// Cleanup intervals when page unloads
window.addEventListener('beforeunload', () => {
    if (mainInterval) {
        clearInterval(mainInterval);
    }
    activeTimers.forEach(timer => {
        if (timer.interval) {
            clearInterval(timer.interval);
        }
    });
});