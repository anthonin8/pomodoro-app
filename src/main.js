const { getCurrentWindow, LogicalSize } = window.__TAURI__.window;
const { sendNotification } = window.__TAURI__.notification;

let timeLeft = 0;
let timerId = null;
let isPaused = false;
let isChronoMode = false;
let currentFontSize = 56;

const menu = document.querySelector('#menu');
const timerView = document.querySelector('#timer-view');
const timerText = document.querySelector('#timer-text');
const inputTime = document.querySelector('#input-time');

async function updateWindowSize(w, h) {
    const appWindow = getCurrentWindow();
    await appWindow.setSize(new LogicalSize(w, h));
}

function showTimer() {
    menu.classList.add('hidden');
    timerView.style.display = 'flex';
    
    // Correction couleur : on s'assure que le timer n'est pas grisé au lancement
    isPaused = false;
    timerText.style.opacity = "1";
    
    const w = Math.floor(currentFontSize * 4);
    const h = Math.floor(currentFontSize * 2.2);
    updateWindowSize(w, h);
    
    // Mise à jour immédiate de l'affichage avant de lancer l'intervalle
    updateDisplay();
    startLogic();
}

async function backToMenu() {
    if (timerId) {
        clearInterval(timerId);
        timerId = null;
    }
    timerView.style.display = 'none';
    menu.classList.remove('hidden');
    
    const appWindow = getCurrentWindow();
    await appWindow.setSize(new LogicalSize(300, 250));
    await appWindow.center(); 
}

function updateDisplay() {
    const totalSeconds = Math.abs(timeLeft);
    const mins = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const secs = (totalSeconds % 60).toString().padStart(2, '0');
    timerText.textContent = `${mins}:${secs}`;
}

function startLogic() {
    if (timerId) clearInterval(timerId);
    
    timerId = setInterval(() => {
        if (!isPaused) {
            if (isChronoMode) {
                timeLeft++;
            } else {
                if (timeLeft > 0) {
                    timeLeft--;
                } else {
                    clearInterval(timerId);
                    timerId = null;
                    sendNotification({ title: "Terminé !", body: "Le temps est écoulé." });
                }
            }
            updateDisplay();
        }
    }, 1000);
}

// BOUTONS
document.querySelector('#btn-pomodoro').addEventListener('click', () => {
    const val = parseInt(inputTime.value) || 25;
    timeLeft = val * 60;
    isChronoMode = false;
    showTimer();
});

document.querySelector('#btn-chrono').addEventListener('click', () => {
    timeLeft = 0;
    isChronoMode = true;
    showTimer();
});

// DÉPLACEMENT MENU
menu.addEventListener('mousedown', async (e) => {
    if (e.target === menu || e.target.tagName === 'DIV') {
        const appWindow = getCurrentWindow();
        await appWindow.startDragging();
    }
});

// DÉPLACEMENT TIMER + RETOUR CLIC MILIEU
timerText.addEventListener('mousedown', async (e) => {
    const appWindow = getCurrentWindow();
    if (e.button === 0) { // Clic gauche
        await appWindow.startDragging();
    } else if (e.button === 1) { // Clic molette
        backToMenu();
    }
});

// CLIC DROIT : PAUSE
window.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (timerView.style.display === 'flex') {
        isPaused = !isPaused;
        timerText.style.opacity = isPaused ? "0.4" : "1";
    }
});

// ZOOM MOLETTE
window.addEventListener('wheel', (e) => {
    if (timerView.style.display === 'flex') {
        if (e.deltaY < 0) currentFontSize += 4;
        else if (currentFontSize > 20) currentFontSize -= 4;
        
        timerText.style.fontSize = `${currentFontSize}px`;
        const w = Math.floor(currentFontSize * 4);
        const h = Math.floor(currentFontSize * 2.2);
        updateWindowSize(w, h);
    }
});

window.addEventListener('DOMContentLoaded', () => {
    updateWindowSize(300, 250);
});