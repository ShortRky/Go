const BOARD_SIZE = 19;
const CELL_SIZE = 40;
const STONE_RADIUS = 16;
const BOARD_MARGIN = 40;

let board = [];
let currentPlayer = 1; // 1: black, 2: white
let gameMode = 'local'; // 'local' or 'bot'
let gameOver = false;
let blackScore = 0;
let whiteScore = 0;

const canvas = document.getElementById('goBoard');
const ctx = canvas.getContext('2d');
const turnInfo = document.getElementById('turnInfo');
const gameStatus = document.getElementById('gameStatus');
const blackScoreSpan = document.getElementById('blackScore');
const whiteScoreSpan = document.getElementById('whiteScore');

document.getElementById('localBtn').onclick = () => { resetGame('local'); };
document.getElementById('botBtn').onclick = () => { resetGame('bot'); };

function resetGame(mode) {
    board = Array.from({length: BOARD_SIZE}, () => Array(BOARD_SIZE).fill(0));
    currentPlayer = 1;
    gameMode = mode;
    gameOver = false;
    blackScore = 0;
    whiteScore = 0;
    updateScores();
    turnInfo.textContent = 'Black to move';
    gameStatus.textContent = '';
    drawBoard();
}

function drawBoard() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Draw grid
    ctx.strokeStyle = '#000';
    for (let i = 0; i < BOARD_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(BOARD_MARGIN, BOARD_MARGIN + i * CELL_SIZE);
        ctx.lineTo(BOARD_MARGIN + (BOARD_SIZE - 1) * CELL_SIZE, BOARD_MARGIN + i * CELL_SIZE);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(BOARD_MARGIN + i * CELL_SIZE, BOARD_MARGIN);
        ctx.lineTo(BOARD_MARGIN + i * CELL_SIZE, BOARD_MARGIN + (BOARD_SIZE - 1) * CELL_SIZE);
        ctx.stroke();
    }
    // Draw star points
    const starPoints = [3, 9, 15];
    for (let x of starPoints) {
        for (let y of starPoints) {
            ctx.beginPath();
            ctx.arc(BOARD_MARGIN + x * CELL_SIZE, BOARD_MARGIN + y * CELL_SIZE, 5, 0, 2 * Math.PI);
            ctx.fillStyle = '#000';
            ctx.fill();
        }
    }
    // Draw stones
    for (let y = 0; y < BOARD_SIZE; y++) {
        for (let x = 0; x < BOARD_SIZE; x++) {
            if (board[y][x] === 1 || board[y][x] === 2) {
                ctx.beginPath();
                ctx.arc(BOARD_MARGIN + x * CELL_SIZE, BOARD_MARGIN + y * CELL_SIZE, STONE_RADIUS, 0, 2 * Math.PI);
                ctx.fillStyle = board[y][x] === 1 ? '#111' : '#fff';
                ctx.strokeStyle = '#000';
                ctx.fill();
                ctx.stroke();
            }
        }
    }
}

canvas.addEventListener('click', (e) => {
    if (gameOver) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.round((e.clientX - rect.left - BOARD_MARGIN) / CELL_SIZE);
    const y = Math.round((e.clientY - rect.top - BOARD_MARGIN) / CELL_SIZE);
    if (x < 0 || x >= BOARD_SIZE || y < 0 || y >= BOARD_SIZE) return;
    if (board[y][x] !== 0) return;
    if (gameMode === 'bot' && currentPlayer === 2) return;
    makeMove(x, y);
    if (gameMode === 'bot' && !gameOver && currentPlayer === 2) {
        setTimeout(botMove, 500);
    }
});

function makeMove(x, y) {
    if (board[y][x] !== 0) return;
    board[y][x] = currentPlayer;
    let captured = removeCapturedStones(3 - currentPlayer, true);
    if (currentPlayer === 1) blackScore += captured;
    else whiteScore += captured;
    updateScores();
    drawBoard();
    if (isBoardFull()) {
        gameOver = true;
        gameStatus.textContent = 'Game over: Board full!';
        return;
    }
    currentPlayer = 3 - currentPlayer;
    turnInfo.textContent = (currentPlayer === 1 ? 'Black' : 'White') + ' to move';
}

function isBoardFull() {
    return board.every(row => row.every(cell => cell !== 0));
}

function removeCapturedStones(player, countOnly = false) {
    let visited = Array.from({length: BOARD_SIZE}, () => Array(BOARD_SIZE).fill(false));
    let totalRemoved = 0;
    for (let y = 0; y < BOARD_SIZE; y++) {
        for (let x = 0; x < BOARD_SIZE; x++) {
            if (board[y][x] === player && !hasLiberty(x, y, player, visited)) {
                totalRemoved += removeGroup(x, y, player, countOnly);
            }
        }
    }
    return totalRemoved;
}

function hasLiberty(x, y, player, visited) {
    let stack = [[x, y]];
    let group = [];
    while (stack.length) {
        let [cx, cy] = stack.pop();
        if (cx < 0 || cy < 0 || cx >= BOARD_SIZE || cy >= BOARD_SIZE) continue;
        if (visited[cy][cx]) continue;
        visited[cy][cx] = true;
        if (board[cy][cx] === 0) return true;
        if (board[cy][cx] !== player) continue;
        group.push([cx, cy]);
        stack.push([cx+1, cy], [cx-1, cy], [cx, cy+1], [cx, cy-1]);
    }
    return false;
}

function removeGroup(x, y, player, countOnly = false) {
    let stack = [[x, y]];
    let removed = 0;
    while (stack.length) {
        let [cx, cy] = stack.pop();
        if (cx < 0 || cy < 0 || cx >= BOARD_SIZE || cy >= BOARD_SIZE) continue;
        if (board[cy][cx] !== player) continue;
        if (!countOnly) board[cy][cx] = 0;
        removed++;
        stack.push([cx+1, cy], [cx-1, cy], [cx, cy+1], [cx, cy-1]);
    }
    return removed;
}

function updateScores() {
    blackScoreSpan.textContent = `Black: ${blackScore}`;
    whiteScoreSpan.textContent = `White: ${whiteScore}`;
}

function botMove() {
    // Simple bot: random valid move
    let moves = [];
    for (let y = 0; y < BOARD_SIZE; y++) {
        for (let x = 0; x < BOARD_SIZE; x++) {
            if (board[y][x] === 0) moves.push([x, y]);
        }
    }
    if (moves.length === 0) return;
    let [x, y] = moves[Math.floor(Math.random() * moves.length)];
    makeMove(x, y);
}

resetGame('local');