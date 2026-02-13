const canvas = document.getElementById('canvas1');
const ctx = canvas.getContext('2d');
const cursorCorazon = document.getElementById('cursor-corazon');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let particles = [];
let stars = [];
let shootingStars = [];
let trailParticles = []; 
let fallingHearts = []; 
let moonDetails = []; 
let mouse = { x: undefined, y: undefined, radius: 100 };
const fechaInicio = new Date('2024-07-01T00:00:00');

window.addEventListener('touchmove', (e) => {
    mouse.x = e.touches[0].clientX;
    mouse.y = e.touches[0].clientY;
    for (let i = 0; i < 2; i++) {
        trailParticles.push(new TrailParticle(mouse.x, mouse.y));
    }
});

window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
    if (cursorCorazon) {
        cursorCorazon.style.left = e.x + 'px';
        cursorCorazon.style.top = e.y + 'px';
    }
    for (let i = 0; i < 3; i++) {
        trailParticles.push(new TrailParticle(mouse.x, mouse.y));
    }
});

window.addEventListener('mousedown', () => {
    particles.forEach(p => p.sonrojar());
});
window.addEventListener('touchstart', () => {
    particles.forEach(p => p.sonrojar());
});

class TrailParticle {
    constructor(x, y) {
        this.x = x; 
        this.y = y;
        this.size = Math.random() * 4 + 1;
        this.speedX = (Math.random() - 0.5) * 1.5;
        this.speedY = (Math.random() - 0.5) * 1.5;
        this.color = `hsl(${Math.random() * 60 + 330}, 100%, 75%)`; 
        this.opacity = 1;
    }
    update() { 
        this.x += this.speedX; 
        this.y += this.speedY; 
        this.opacity -= 0.025;
    }
    draw() {
        if (this.opacity <= 0) return;
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 5;
        ctx.shadowColor = this.color;
        ctx.beginPath(); 
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); 
        ctx.fill();
        ctx.restore();
    }
}

class FallingHeart {
    constructor() {
        this.reset();
        this.y = Math.random() * canvas.height; 
    }
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = -40;
        this.size = Math.random() * 20 + 10;
        this.speedY = Math.random() * 1.2 + 0.5;
        this.angle = 0;
        this.opacity = Math.random() * 0.4 + 0.2;
    }
    update() {
        this.y += this.speedY;
        this.x += Math.sin(this.angle) * 0.5;
        this.angle += 0.02;
        if (this.y > canvas.height + 20) this.reset();
    }
    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.font = `${this.size}px Arial`;
        ctx.fillText("💗", this.x, this.y);
        ctx.restore();
    }
}

class Star {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 1.5 + 0.5;
        this.opacity = Math.random();
        this.speed = Math.random() * 0.01 + 0.005;
        this.isDiamond = Math.random() > 0.8;
    }
    update() {
        if (this.opacity > 1 || this.opacity < 0.1) this.speed *= -1;
        this.opacity += this.speed;
    }
    draw() {
        ctx.save();
        ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
        ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fill();
        if (this.isDiamond && this.opacity > 0.8) {
            ctx.strokeStyle = `rgba(255, 255, 255, ${this.opacity - 0.5})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(this.x, this.y - this.size * 4); ctx.lineTo(this.x, this.y + this.size * 4);
            ctx.moveTo(this.x - this.size * 4, this.y); ctx.lineTo(this.x + this.size * 4, this.y);
            ctx.stroke();
        }
        ctx.restore();
    }
}

class ShootingStar {
    constructor() { this.reset(); }
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * (canvas.height / 2);
        this.len = Math.random() * 150 + 100;
        this.speed = Math.random() * 10 + 12;
        this.active = false;
        this.waitTime = Math.random() * 100;
    }
    update() {
        if (!this.active) { if (this.waitTime-- <= 0) this.active = true; }
        else { this.x += this.speed; this.y += this.speed; if (this.x > canvas.width + 200) this.reset(); }
    }
    draw() {
        if (!this.active) return;
        let grad = ctx.createLinearGradient(this.x, this.y, this.x - this.len, this.y - this.len);
        grad.addColorStop(0, "white"); grad.addColorStop(1, "transparent");
        ctx.strokeStyle = grad; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(this.x, this.y); ctx.lineTo(this.x - this.len, this.y - this.len); ctx.stroke();
    }
}

class Particle {
    constructor(x, y, targetX, targetY, color) {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.baseX = targetX; this.baseY = targetY;
        this.colorOriginal = color; this.color = color; 
        this.size = Math.random() * 2 + 1.2;
        this.density = (Math.random() * 20) + 5;
        this.speed = 0.06;
    }
    sonrojar() {
        this.color = '#ff85a2'; this.speed = 0.25;      
        setTimeout(() => { this.color = this.colorOriginal; this.speed = 0.06; }, 1000);
    }
    update(latidoScale) {
        let tX = canvas.width / 2 + (this.baseX - canvas.width / 2) * latidoScale;
        let tY = canvas.height / 2 + (this.baseY - canvas.height / 2) * latidoScale;
        let dx = mouse.x - this.x; let dy = mouse.y - this.y;
        let dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < mouse.radius) {
            let force = (mouse.radius - dist) / mouse.radius;
            this.x -= (dx / dist) * force * this.density;
            this.y -= (dy / dist) * force * this.density;
        } else {
            this.x += (tX - this.x) * this.speed;
            this.y += (tY - this.y) * this.speed;
        }
    }
    draw() {
        ctx.save();
        ctx.shadowBlur = 10; ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }
}

function init() {
    particles = []; stars = []; shootingStars = []; trailParticles = []; fallingHearts = [];
    moonDetails = [];
    const isMobile = window.innerWidth < 768;
    const heartScale = isMobile ? 12 : 22; 
    const starCount = isMobile ? 80 : 150;
    for (let i = 0; i < starCount; i++) stars.push(new Star());
    for (let i = 0; i < 6; i++) shootingStars.push(new ShootingStar());
    for (let i = 0; i < (isMobile ? 12 : 20); i++) fallingHearts.push(new FallingHeart()); 
    for (let i = 0; i < 1500; i++) {
        const t = Math.random() * Math.PI * 2;
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        particles.push(new Particle(0, 0, x * heartScale + canvas.width / 2, y * heartScale + canvas.height / 2, '#ff0040'));
    }
    for(let i=0; i<35; i++) {
        let angle = Math.random() * Math.PI * 2;
        let dist = Math.random() * 33;
        moonDetails.push({
            x: Math.cos(angle) * dist,
            y: Math.sin(angle) * dist,
            r: Math.random() * 2 + 0.5,
            opacity: Math.random() * 0.15 + 0.05
        });
    }
}

function animate() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    let latido = 1 + Math.sin(Date.now() * 0.003) * 0.05;

    const isMobile = window.innerWidth < 768;

    // --- LUNA ---
    const lx = canvas.width * (isMobile ? 0.8 : 0.85), 
          ly = canvas.height * (isMobile ? 0.1 : 0.15), 
          lr = isMobile ? 25 : 38;
    ctx.save();
    ctx.shadowBlur = 40; ctx.shadowColor = "rgba(255, 255, 240, 0.3)";
    let moonGrad = ctx.createRadialGradient(lx - (lr*0.3), ly - (lr*0.3), lr*0.1, lx, ly, lr);
    moonGrad.addColorStop(0, "#ffffff");
    moonGrad.addColorStop(0.6, "#e8e8d5");
    moonGrad.addColorStop(1, "#c5c5ab");
    ctx.fillStyle = moonGrad;
    ctx.beginPath(); ctx.arc(lx, ly, lr, 0, Math.PI * 2); ctx.fill();
    moonDetails.forEach(crater => {
        let cx = isMobile ? crater.x * 0.6 : crater.x;
        let cy = isMobile ? crater.y * 0.6 : crater.y;
        let cr = isMobile ? crater.r * 0.6 : crater.r;
        ctx.fillStyle = `rgba(0, 0, 0, ${crater.opacity})`;
        ctx.beginPath(); ctx.arc(lx + cx, ly + cy, cr, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();

    // --- SATURNO ---
    const sx = canvas.width * (isMobile ? 0.2 : 0.18), 
          sy = canvas.height * (isMobile ? 0.85 : 0.82);
    const sSize = isMobile ? 20 : 32;
    const incl = Math.PI / 8;
    
    ctx.save();
    // Aura exterior de Saturno
    ctx.shadowBlur = 50;
    ctx.shadowColor = "rgba(226, 191, 125, 0.4)";
    
    // Anillos traseros
    const drawRingLayer = (radiusX, width, color) => {
        let rX = isMobile ? radiusX * 0.6 : radiusX;
        ctx.strokeStyle = color; ctx.lineWidth = isMobile ? width * 0.6 : width;
        ctx.beginPath(); ctx.ellipse(sx, sy, rX, rX * 0.28, incl, Math.PI, 0); ctx.stroke();
    };
    drawRingLayer(70, 4, "rgba(170, 150, 110, 0.3)");
    drawRingLayer(62, 8, "rgba(210, 180, 140, 0.6)");
    drawRingLayer(52, 3, "rgba(150, 130, 90, 0.4)");

    // Saturno con degradado esférico
    ctx.save();
    ctx.beginPath(); ctx.arc(sx, sy, sSize, 0, Math.PI * 2); ctx.clip();
    let satGrad = ctx.createRadialGradient(sx - sSize/3, sy - sSize/3, sSize/4, sx, sy, sSize);
    satGrad.addColorStop(0, "#f9e5bc"); // Luz frontal
    satGrad.addColorStop(0.5, "#e2bf7d"); // Color base
    satGrad.addColorStop(1, "#8b4513");   // Sombra
    ctx.fillStyle = satGrad; ctx.fill();
    
    // Franjas del planeta
    ctx.fillStyle = "rgba(139, 69, 19, 0.15)";
    ctx.fillRect(sx - 40, sy - 8, 80, 4); 
    ctx.fillRect(sx - 40, sy + 2, 80, 2);
    ctx.restore();

    // Anillos delanteros con brillo
    const drawFrontRingLayer = (radiusX, width, color) => {
        let rX = isMobile ? radiusX * 0.6 : radiusX;
        ctx.strokeStyle = color; ctx.lineWidth = isMobile ? width * 0.6 : width;
        ctx.beginPath(); ctx.ellipse(sx, sy, rX, rX * 0.28, incl, 0, Math.PI); ctx.stroke();
    };
    ctx.shadowBlur = 10; ctx.shadowColor = "rgba(255, 255, 255, 0.5)";
    drawFrontRingLayer(70, 4, "rgba(170, 150, 110, 0.4)");
    drawFrontRingLayer(62, 8, "rgba(210, 180, 140, 0.7)");
    drawFrontRingLayer(52, 3, "rgba(150, 130, 90, 0.5)");
    ctx.restore();

    // --- OTROS ELEMENTOS ---
    stars.forEach(s => { s.update(); s.draw(); });
    shootingStars.forEach(ss => { ss.update(); ss.draw(); });
    fallingHearts.forEach(h => { h.update(); h.draw(); }); 
    trailParticles = trailParticles.filter(tp => tp.opacity > 0);
    trailParticles.forEach(tp => { tp.update(); tp.draw(); });
    particles.forEach(p => { p.update(latido); p.draw(); });

    // --- TEXTO ---
    ctx.save();
    ctx.shadowBlur = 10; ctx.shadowColor = "white"; ctx.fillStyle = "white"; ctx.textAlign = "center";
    let centroY = canvas.height / 2;
    let fontSize = isMobile ? "28px" : "40px";
    ctx.font = `italic ${fontSize} 'Brush Script MT', cursive`;
    ctx.fillText("Feliz San Valentín", canvas.width / 2, centroY - (isMobile ? 40 : 60));
    ctx.font = isMobile ? "22px Arial" : "32px Arial"; 
    ctx.fillText("💗", canvas.width / 2, centroY - 5);
    ctx.font = `italic ${fontSize} 'Brush Script MT', cursive`;
    ctx.fillText("Te amo, mi Vale", canvas.width / 2, centroY + (isMobile ? 30 : 40));
    ctx.font = isMobile ? "italic 22px 'Brush Script MT', cursive" : "italic 32px 'Brush Script MT', cursive";
    ctx.fillText("V + D", canvas.width / 2, centroY + (isMobile ? 65 : 90)); 
    ctx.restore();
    
    // --- CONTADOR --- y si estas leyendo esto... HOLA VALEEE
    const ahora = new Date(); const dif = ahora - fechaInicio;
    const d = Math.floor(dif / 86400000);
    const h = Math.floor((dif / 3600000) % 24);
    const m = Math.floor((dif / 60000) % 60);
    const s = Math.floor((dif / 1000) % 60);

    ctx.save();
    ctx.fillStyle = 'white'; 
    ctx.textAlign = isMobile ? 'center' : 'right';
    let posX = isMobile ? canvas.width / 2 : canvas.width - 30;
    ctx.font = isMobile ? 'italic 12px Monospace' : 'italic 16px Monospace';
    ctx.fillText("Juntos desde el 1 de Julio de 2024", posX, canvas.height - 55);
    ctx.font = isMobile ? 'italic bold 14px Monospace' : 'italic bold 18px Monospace'; 
    ctx.fillText(`${d}d ${h}h ${m}m ${s}s`, posX, canvas.height - 30);
    ctx.restore();
    
    requestAnimationFrame(animate);
}

init();
animate();
window.addEventListener('resize', () => { 
    canvas.width = window.innerWidth; 
    canvas.height = window.innerHeight; 
    init(); 
});