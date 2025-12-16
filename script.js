const gameBoard = document.getElementById('game-board');
const movesElement = document.getElementById('moves');
const timeElement = document.getElementById('time');
const restartBtn = document.getElementById('restart-btn');
const victoryModal = document.getElementById('victory-modal');
const finalTimeElement = document.getElementById('final-time');
const finalMovesElement = document.getElementById('final-moves');
const playAgainBtn = document.getElementById('play-again-btn');

// Fantasy themed icons
// Game State
let icons = [];


let cards = []; // Array to store current game card objects
let flippedCards = []; // Currently flipped cards (max 2)
let matchedPairs = 0;
let moves = 0;
let timerInterval;
let seconds = 0;
let isGameActive = false;
let isProcessing = false; // To prevent clicking while waiting for mismatch unflip

async function initGame() {
    // Reset State
    cards = [];
    flippedCards = [];
    matchedPairs = 0;
    moves = 0;
    seconds = 0;
    isGameActive = false; // Wait for data
    isProcessing = false;

    // UI Reset
    movesElement.textContent = '0';
    timeElement.textContent = '00:00';
    gameBoard.innerHTML = '';
    victoryModal.classList.remove('visible');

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

    } catch (error) {
        console.error('Could not load card data:', error);
        gameBoard.innerHTML = '<p style="color:white; text-align:center;">Error loading game data. Please run on a local server. Check console for details.</p>';
        return;
    }

    isGameActive = true;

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
        frontFace.innerHTML = ''; // Image handles the back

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
        createConfetti(); // Optional polish
    }, 500);
}

// Controls
restartBtn.addEventListener('click', initGame);
playAgainBtn.addEventListener('click', initGame);

// Start
initGame();

// Optional Confetti (Simple version)
function createConfetti() {
    // This function creates simple CSS-based confetti or could be extended
    // For now, we will just rely on the modal.
}
