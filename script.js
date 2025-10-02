const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('highScore');
const gameOverEl = document.getElementById('gameOver');
const finalScoreEl = document.getElementById('finalScore');

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake = [{x: 10, y: 10}];
let food = {x: 15, y: 15};
let dx = 0;
let dy = 0;
let score = 0;
let highScore = parseInt(localStorage.getItem('snakeHighScore')) || 0;
let gameLoop;
let snakeColor = '#4facfe';
let difficulty = 'easy';
let speed = 150;
let obstacles = [];

highScoreEl.textContent = highScore;

// Nehézségi gombok
document.querySelectorAll('.diff-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        difficulty = btn.dataset.level;
        resetGame();
    });
});

// Színválasztó
const colorPicker = document.getElementById('colorPicker');
colorPicker.addEventListener('input', (e) => {
    snakeColor = e.target.value;
});

// Billentyűzet vezérlés
document.addEventListener('keydown', changeDirection);

function changeDirection(e) {
    const key = e.key;
    if ((key === 'ArrowLeft' || key === 'a') && dx === 0) {
        dx = -1;
        dy = 0;
    } else if ((key === 'ArrowUp' || key === 'w') && dy === 0) {
        dx = 0;
        dy = -1;
    } else if ((key === 'ArrowRight' || key === 'd') && dx === 0) {
        dx = 1;
        dy = 0;
    } else if ((key === 'ArrowDown' || key === 's') && dy === 0) {
        dx = 0;
        dy = 1;
    }
}

function generateObstacles() {
    obstacles = [];
    if (difficulty === 'medium') {
        for (let i = 0; i < 4; i++) {
            obstacles.push({
                x: Math.floor(Math.random() * (tileCount - 2)) + 1,
                y: Math.floor(Math.random() * (tileCount - 2)) + 1
            });
        }
    } else if (difficulty === 'hard') {
        for (let i = 0; i < 10; i++) {
            obstacles.push({
                x: Math.floor(Math.random() * (tileCount - 2)) + 1,
                y: Math.floor(Math.random() * (tileCount - 2)) + 1
            });
        }
    }
}

function generateFood() {
    let validPosition = false;
    while (!validPosition) {
        food.x = Math.floor(Math.random() * tileCount);
        food.y = Math.floor(Math.random() * tileCount);
        
        validPosition = !snake.some(segment => segment.x === food.x && segment.y === food.y);
        validPosition = validPosition && !obstacles.some(obs => obs.x === food.x && obs.y === food.y);
    }
}

function drawGame() {
    // Canvas törlése
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Rács rajzolása
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= tileCount; i++) {
        ctx.beginPath();
        ctx.moveTo(i * gridSize, 0);
        ctx.lineTo(i * gridSize, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * gridSize);
        ctx.lineTo(canvas.width, i * gridSize);
        ctx.stroke();
    }

    // Kígyó mozgatása
    if (dx !== 0 || dy !== 0) {
        let head = {x: snake[0].x + dx, y: snake[0].y + dy};

        // Falakon keresztül menés (wrap around)
        if (head.x < 0) head.x = tileCount - 1;
        if (head.x >= tileCount) head.x = 0;
        if (head.y < 0) head.y = tileCount - 1;
        if (head.y >= tileCount) head.y = 0;

        // Ütközés saját magával
        if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
            endGame();
            return;
        }

        // Ütközés akadályokkal
        if (obstacles.some(obs => obs.x === head.x && obs.y === head.y)) {
            endGame();
            return;
        }

        snake.unshift(head);

        // Étel megette-e
        if (head.x === food.x && head.y === food.y) {
            score++;
            scoreEl.textContent = score;
            if (score > highScore) {
                highScore = score;
                highScoreEl.textContent = highScore;
                localStorage.setItem('snakeHighScore', highScore);
            }
            generateFood();
        } else {
            snake.pop();
        }
    }

    // Akadályok rajzolása
    ctx.fillStyle = '#8b5cf6';
    obstacles.forEach(obs => {
        ctx.fillRect(obs.x * gridSize, obs.y * gridSize, gridSize - 2, gridSize - 2);
    });

    // Kígyó rajzolása
    snake.forEach((segment, index) => {
        ctx.fillStyle = index === 0 ? snakeColor : snakeColor + 'cc';
        ctx.fillRect(segment.x * gridSize + 1, segment.y * gridSize + 1, gridSize - 2, gridSize - 2);
        if (index === 0) {
            ctx.fillStyle = '#fff';
            ctx.fillRect(segment.x * gridSize + 6, segment.y * gridSize + 6, 4, 4);
            ctx.fillRect(segment.x * gridSize + 12, segment.y * gridSize + 6, 4, 4);
        }
    });

    // Étel rajzolása
    ctx.fillStyle = '#f093fb';
    ctx.beginPath();
    ctx.arc(food.x * gridSize + gridSize/2, food.y * gridSize + gridSize/2, gridSize/2 - 2, 0, Math.PI * 2);
    ctx.fill();
}

function gameStep() {
    drawGame();
}

function startGame() {
    if (gameLoop) clearInterval(gameLoop);
    speed = difficulty === 'easy' ? 150 : difficulty === 'medium' ? 100 : 70;
    gameLoop = setInterval(gameStep, speed);
}

function endGame() {
    clearInterval(gameLoop);
    finalScoreEl.textContent = score;
    gameOverEl.classList.add('show');
}

function resetGame() {
    snake = [{x: 10, y: 10}];
    dx = 0;
    dy = 0;
    score = 0;
    scoreEl.textContent = score;
    generateObstacles();
    generateFood();
    gameOverEl.classList.remove('show');
    if (gameLoop) clearInterval(gameLoop);
    drawGame();
    startGame();
}

function restartGame() {
    resetGame();
}

// Játék inicializálása
generateObstacles();
generateFood();
drawGame();
startGame();