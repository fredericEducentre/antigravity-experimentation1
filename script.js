const gameBoard = document.getElementById('game-board');
const movesElement = document.getElementById('moves');
const timeElement = document.getElementById('time');
const restartBtn = document.getElementById('restart-btn');
const victoryModal = document.getElementById('victory-modal');
const finalTimeElement = document.getElementById('final-time');
const finalMovesElement = document.getElementById('final-moves');
const playAgainBtn = document.getElementById('play-again-btn');

// Leaderboard Elements
const leaderboardView = document.getElementById('leaderboard-view');
const gameView = document.getElementById('game-view');
const leaderboardTableBody = document.querySelector('#leaderboard-table tbody');
const startGameBtn = document.getElementById('start-game-btn');
const saveScoreBtn = document.getElementById('save-score-btn');
const playerNameInput = document.getElementById('player-name');
const backToMenuBtn = document.getElementById('back-to-menu-btn');

// Game State
let icons = []; // Loaded from JSON
let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let moves = 0;
let timerInterval;
let seconds = 0;
let isGameActive = false;
let isProcessing = false;

// Config Loaded State
let isConfigLoaded = false;

// --- Initialization ---

async function loadConfig() {
    try {
        const response = await fetch('cards.json');
        const data = await response.json();

        // Handle Game Config
        if (data.theme) {
            document.body.style.background = data.theme.background;
            if (data.theme.accent) {
                document.documentElement.style.setProperty('--accent', data.theme.accent);
            }
        }

        if (data.cardBackUrl) {
            document.documentElement.style.setProperty('--card-back-image', `url('${data.cardBackUrl}')`);
        }

        icons = data.cards || [];
        isConfigLoaded = true;

    } catch (error) {
        console.error('Could not load card data:', error);
        alert('Error loading game data. Please run on a local server.');
    }
}

function initApp() {
    loadConfig();
    renderLeaderboard();
}

// --- Leaderboard Logic ---

function getLeaderboard() {
    const stored = localStorage.getItem('memoryGameLeaderboard');
    return stored ? JSON.parse(stored) : [];
}

function saveLeaderboard(data) {
    localStorage.setItem('memoryGameLeaderboard', JSON.stringify(data));
}

function renderLeaderboard() {
    const data = getLeaderboard();
    leaderboardTableBody.innerHTML = '';

    if (data.length === 0) {
        const tr = document.createElement('tr');
        tr.innerHTML = '<td colspan="4" style="text-align:center; opacity:0.6;">No scores yet. Be the first!</td>';
        leaderboardTableBody.appendChild(tr);
        return;
    }

    data.forEach((entry, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${index + 1}</td>
            <td>${entry.name}</td>
            <td>${entry.moves}</td>
            <td>${entry.time}</td>
        `;
        leaderboardTableBody.appendChild(tr);
    });
}

function handleSaveScore() {
    const name = playerNameInput.value.trim() || 'Anonymous';
    const currentScore = {
        name: name,
        moves: moves,
        time: timeElement.textContent,
        seconds: seconds // For easier sorting if needed, though we sort by moves/time string
    };

    let leaderboard = getLeaderboard();
    leaderboard.push(currentScore);

    // Sort: Fewest Moves first, then Lowest Time
    leaderboard.sort((a, b) => {
        if (a.moves !== b.moves) return a.moves - b.moves;
        return a.seconds - b.seconds;
    });

    // Keep top 10
    if (leaderboard.length > 10) leaderboard = leaderboard.slice(0, 10);

    saveLeaderboard(leaderboard);

    // Close modal and go to leaderboard
    victoryModal.classList.remove('visible');
    renderLeaderboard();
    switchView('leaderboard');
}

// --- View Switching ---

function switchView(viewName) {
    if (viewName === 'game') {
        leaderboardView.classList.add('hidden');
        gameView.classList.remove('hidden');
        // Ensure config is loaded before starting
        if (isConfigLoaded) {
            initGame();
        } else {
            // Retry briefly or alert (simple retry here)
            setTimeout(() => {
                if (isConfigLoaded) initGame();
                else alert("Still loading configuration...");
            }, 500);
        }
    } else {
        gameView.classList.add('hidden');
        leaderboardView.classList.remove('hidden');
        clearInterval(timerInterval);
    }
}

// --- Game Logic ---

function initGame() {
    // Reset State
    cards = [];
    flippedCards = [];
    matchedPairs = 0;
    moves = 0;
    seconds = 0;
    isGameActive = true;
    isProcessing = false;

    // UI Reset
    movesElement.textContent = '0';
    timeElement.textContent = '00:00';
    gameBoard.innerHTML = '';
    victoryModal.classList.remove('visible');
    playerNameInput.value = ''; // Clear previous input

    // Stop any existing timer
    clearInterval(timerInterval);
    startTimer();

    // Create Pairs
    const cardIcons = [...icons, ...icons];

    // Shuffle
    shuffle(cardIcons);

    // Generate DOM
    cardIcons.forEach((icon, index) => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.dataset.icon = icon;
        card.dataset.index = index;

        const frontFace = document.createElement('div');
        frontFace.classList.add('card-face', 'cover');

        const backFace = document.createElement('div');
        backFace.classList.add('card-face', 'content');
        backFace.innerHTML = `<i class="fas ${icon}"></i>`;

        card.appendChild(frontFace);
        card.appendChild(backFace);

        card.addEventListener('click', () => flipCard(card));

        gameBoard.appendChild(card);
        cards.push(card);
    });
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function startTimer() {
    timerInterval = setInterval(() => {
        seconds++;
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        timeElement.textContent = `${mins}:${secs}`;
    }, 1000);
}

function flipCard(card) {
    if (!isGameActive || isProcessing || card.classList.contains('flipped') || card.classList.contains('matched')) {
        return;
    }

    card.classList.add('flipped');
    flippedCards.push(card);

    if (flippedCards.length === 2) {
        moves++;
        movesElement.textContent = moves;
        checkMatch();
    }
}

function checkMatch() {
    isProcessing = true;
    const [card1, card2] = flippedCards;
    const icon1 = card1.dataset.icon;
    const icon2 = card2.dataset.icon;

    if (icon1 === icon2) {
        // Match found
        card1.classList.add('matched');
        card2.classList.add('matched');
        matchedPairs++;
        flippedCards = [];
        isProcessing = false;

        if (matchedPairs === icons.length) {
            endGame();
        }
    } else {
        // No match
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            flippedCards = [];
            isProcessing = false;
        }, 1000);
    }
}

function endGame() {
    isGameActive = false;
    clearInterval(timerInterval);

    // Show Modal
    finalTimeElement.textContent = timeElement.textContent;
    finalMovesElement.textContent = moves;

    // Small delay for drama
    setTimeout(() => {
        victoryModal.classList.add('visible');
    }, 500);
}

// --- Event Listeners ---

restartBtn.addEventListener('click', initGame);

playAgainBtn.addEventListener('click', () => {
    // "Play Again" inside modal now just restarts without saving
    // Or we could make it go back to menu. Let's restart game.
    initGame();
});

startGameBtn.addEventListener('click', () => switchView('game'));

saveScoreBtn.addEventListener('click', handleSaveScore);

backToMenuBtn.addEventListener('click', () => switchView('leaderboard'));

// Start
initApp();
