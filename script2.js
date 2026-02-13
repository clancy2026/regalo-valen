const canvas = document.getElementById('heartCanvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let heartList = [];
let trailHearts = []; // Estela infinita
const colors = ['#ff2a6d', '#ff5a8d', '#ff85a2', '#ff0033', '#ffffff', '#ffb3c1'];
const bgColors = ['#5a0020', '#3d0314', '#2d0b1d', '#4a001a', '#1a0005'];

// Función corazón
function drawHeartShape(x, y, size, color, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = opacity;
    ctx.fillStyle = color;
    ctx.beginPath();
    const s = size;
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-s * 0.8, -s * 0.8, -s * 1.5, s * 0.2, 0, s);
    ctx.bezierCurveTo(s * 1.5, s * 0.2, s * 0.8, -s * 0.8, 0, 0);
    ctx.fill();
    ctx.restore();
}

class FallingHeart {
    constructor() { this.reset(); }
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = -50;
        this.size = Math.random() * 15 + 10;
        this.speedY = Math.random() * 1.5 + 0.5;
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.opacity = Math.random() * 0.5 + 0.3;
        this.oscillation = Math.random() * Math.PI * 2;
    }
    update() {
        this.y += this.speedY;
        this.oscillation += 0.02;
        this.x += Math.sin(this.oscillation) * 0.5;
        if (this.y > canvas.height + 50) this.reset();
    }
    draw() {
        drawHeartShape(this.x, this.y, this.size, this.color, this.opacity);
    }
}

// Clase para los corazones de la estela
class TrailHeart {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 8 + 5;
        this.speedX = (Math.random() - 0.5) * 3;
        this.speedY = (Math.random() - 0.5) * 3;
        this.opacity = 1;
        this.color = colors[Math.floor(Math.random() * colors.length)];
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.opacity -= 0.015; // Velocidad de desvanecimiento
    }
    draw() {
        drawHeartShape(this.x, this.y, this.size, this.color, this.opacity);
    }
}

window.addEventListener('click', () => {
    const randomColor = bgColors[Math.floor(Math.random() * bgColors.length)];
    document.body.style.background = `radial-gradient(circle, ${randomColor} 0%, #0a0005 100%)`;
});

window.addEventListener('mousemove', (e) => {
    // Varios corazones por cada movimiento para estela densa
    for (let i = 0; i < 2; i++) {
        trailHearts.push(new TrailHeart(e.clientX, e.clientY));
    }
});

window.addEventListener('touchmove', (e) => {
    const touch = e.touches[0];
    for (let i = 0; i < 2; i++) {
        trailHearts.push(new TrailHeart(touch.clientX, touch.clientY));
    }
});

function init() {
    heartList = [];
    trailHearts = [];
    for (let i = 0; i < 60; i++) heartList.push(new FallingHeart());
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Corazones de fondo
    heartList.forEach(heart => { heart.update(); heart.draw(); });
    
    // Corazones de la estela
    for (let i = 0; i < trailHearts.length; i++) {
        trailHearts[i].update();
        trailHearts[i].draw();
        if (trailHearts[i].opacity <= 0) {
            trailHearts.splice(i, 1);
            i--;
        }
    }
    requestAnimationFrame(animate);
}

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    init();
});

init();
animate();