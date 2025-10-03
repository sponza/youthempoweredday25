// Game setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');

// Game state
let score = 0;
let gameRunning = true;

// Load images
const images = {};
const imageFiles = ['Dino.png', 'GroundTile.png', 'Star.png', 'Cloud.png', 'Cloud2.png'];

let imagesLoaded = 0;
imageFiles.forEach(filename => {
    images[filename] = new Image();
    images[filename].onload = () => {
        imagesLoaded++;
        if (imagesLoaded === imageFiles.length) {
            startGame();
        }
    };
    images[filename].src = filename;
});

// Game objects
const dino = {
    x: 100,
    y: 450,
    width: 64,
    height: 64,
    velocityY: 0,
    onGround: false,
    speed: 5,
    jumpPower: 15,
    gravity: 0.8
};

const ground = {
    tiles: [],
    tileWidth: 64,
    tileHeight: 64,
    y: 500
};

const stars = [];
const clouds = [];

// Input handling
const keys = {};

document.addEventListener('keydown', (e) => {
    keys[e.code] = true;
});

document.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    
    // Restart game
    if (e.code === 'KeyR') {
        restartGame();
    }
});

// Touch controls
function setupTouchControls() {
    const leftBtn = document.getElementById('leftBtn');
    const rightBtn = document.getElementById('rightBtn');
    const jumpBtn = document.getElementById('jumpBtn');
    
    // Left button
    leftBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        keys['ArrowLeft'] = true;
    });
    leftBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        keys['ArrowLeft'] = false;
    });
    leftBtn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        keys['ArrowLeft'] = true;
    });
    leftBtn.addEventListener('mouseup', (e) => {
        e.preventDefault();
        keys['ArrowLeft'] = false;
    });
    
    // Right button
    rightBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        keys['ArrowRight'] = true;
    });
    rightBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        keys['ArrowRight'] = false;
    });
    rightBtn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        keys['ArrowRight'] = true;
    });
    rightBtn.addEventListener('mouseup', (e) => {
        e.preventDefault();
        keys['ArrowRight'] = false;
    });
    
    // Jump button
    jumpBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        keys['KeyB'] = true;
    });
    jumpBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        keys['KeyB'] = false;
    });
    jumpBtn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        keys['KeyB'] = true;
    });
    jumpBtn.addEventListener('mouseup', (e) => {
        e.preventDefault();
        keys['KeyB'] = false;
    });
    
    // Prevent context menu on long press
    [leftBtn, rightBtn, jumpBtn].forEach(btn => {
        btn.addEventListener('contextmenu', (e) => e.preventDefault());
    });
}

// Initialize game objects
function initGame() {
    // Create ground tiles
    ground.tiles = [];
    for (let i = 0; i < Math.ceil(canvas.width / ground.tileWidth) + 2; i++) {
        ground.tiles.push({
            x: i * ground.tileWidth,
            y: ground.y
        });
    }
    
    // Create initial clouds
    clouds.length = 0;
    for (let i = 0; i < 3; i++) {
        clouds.push({
            x: Math.random() * canvas.width,
            y: Math.random() * 200 + 50,
            speed: Math.random() * 0.5 + 0.2,
            image: Math.random() > 0.5 ? 'Cloud.png' : 'Cloud2.png'
        });
    }
    
    // Reset dino position
    dino.x = 100;
    dino.y = 450;
    dino.velocityY = 0;
    dino.onGround = false;
    
    // Clear stars
    stars.length = 0;
    
    // Reset score
    score = 0;
    updateScore();
    
    gameRunning = true;
}

function startGame() {
    initGame();
    setupTouchControls();
    gameLoop();
}

function restartGame() {
    initGame();
}

// Game loop
function gameLoop() {
    if (!gameRunning) return;
    
    update();
    render();
    requestAnimationFrame(gameLoop);
}

function update() {
    // Handle input
    if (keys['ArrowLeft'] || keys['KeyA']) {
        dino.x -= dino.speed;
    }
    if (keys['ArrowRight'] || keys['KeyD']) {
        dino.x += dino.speed;
    }
    if ((keys['ArrowUp'] || keys['KeyW'] || keys['KeyB']) && dino.onGround) {
        dino.velocityY = -dino.jumpPower;
        dino.onGround = false;
    }
    
    // Keep dino in bounds
    dino.x = Math.max(0, Math.min(canvas.width - dino.width, dino.x));
    
    // Apply gravity
    dino.velocityY += dino.gravity;
    dino.y += dino.velocityY;
    
    // Ground collision
    if (dino.y >= ground.y - dino.height) {
        dino.y = ground.y - dino.height;
        dino.velocityY = 0;
        dino.onGround = true;
    }
    
    // Move clouds
    clouds.forEach(cloud => {
        cloud.x += cloud.speed;
        if (cloud.x > canvas.width) {
            cloud.x = -100;
            cloud.y = Math.random() * 200 + 50;
        }
    });
    
    // Spawn stars
    if (Math.random() < 0.01) {
        stars.push({
            x: Math.random() * (canvas.width - 32),
            y: -32,
            width: 32,
            height: 32,
            speed: 2 + Math.random() * 2
        });
    }
    
    // Update stars
    for (let i = stars.length - 1; i >= 0; i--) {
        const star = stars[i];
        star.y += star.speed;
        
        // Remove stars that fall off screen
        if (star.y > canvas.height) {
            stars.splice(i, 1);
            continue;
        }
        
        // Check collision with dino
        if (star.x < dino.x + dino.width &&
            star.x + star.width > dino.x &&
            star.y < dino.y + dino.height &&
            star.y + star.height > dino.y) {
            
            stars.splice(i, 1);
            score += 10;
            updateScore();
        }
    }
    
    // Check if dino falls off screen
    if (dino.y > canvas.height) {
        gameOver();
    }
}

function render() {
    // Clear canvas with sky color
    ctx.fillStyle = '#6EC5FF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw clouds
    clouds.forEach(cloud => {
        if (images[cloud.image]) {
            ctx.drawImage(images[cloud.image], cloud.x, cloud.y, 100, 60);
        }
    });
    
    // Draw ground tiles
    ground.tiles.forEach(tile => {
        if (images['GroundTile.png']) {
            ctx.drawImage(images['GroundTile.png'], tile.x, tile.y, ground.tileWidth, ground.tileHeight);
        }
    });
    
    // Draw stars
    stars.forEach(star => {
        if (images['Star.png']) {
            ctx.drawImage(images['Star.png'], star.x, star.y, star.width, star.height);
        }
    });
    
    // Draw dino
    if (images['Dino.png']) {
        ctx.drawImage(images['Dino.png'], dino.x, dino.y, dino.width, dino.height);
    }
    
    // Draw game over message
    if (!gameRunning) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#FFD700';
        ctx.font = '48px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText('Game Over!', canvas.width / 2, canvas.height / 2 - 50);
        
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '24px Courier New';
        ctx.fillText(`Final Score: ${score}`, canvas.width / 2, canvas.height / 2);
        ctx.fillText('Press R to restart', canvas.width / 2, canvas.height / 2 + 50);
    }
}

function updateScore() {
    scoreElement.textContent = score;
}

function gameOver() {
    gameRunning = false;
}

// Add some visual effects
function drawPixelText(text, x, y, size = 16, color = '#FFFFFF') {
    ctx.fillStyle = color;
    ctx.font = `${size}px Courier New`;
    ctx.textAlign = 'left';
    ctx.fillText(text, x, y);
}

// Initialize game when images are loaded
console.log('DynoByte game loaded! Use arrow keys or WASD to move and jump!');