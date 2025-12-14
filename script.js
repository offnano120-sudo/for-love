/**
 * НЕБЕСНЫЕ ФОНАРИКИ ЖЕЛАНИЙ
 * Production-ready код для сайта-подарка
 * Автор: Senior Frontend Developer
 */

// ============================================
// КОНСТАНТЫ И НАСТРОЙКИ
// ============================================

const CONFIG = {
    // Цвета
    BACKGROUND_GRADIENT: {
        top: '#0a0e2a',
        bottom: '#1a1f3a'
    },
    
    // Настройки звёзд
    STARS: {
        COUNT: 150,
        MIN_SIZE: 1,
        MAX_SIZE: 3,
        TWINKLE_SPEED: 0.005,
    },
    
    // Настройки частиц
    PARTICLES: {
        COUNT: 12,
        MIN_SPEED: 0.5,
        MAX_SPEED: 2,
        SIZE: 4,
        LIFE: 40,
    },
    
    // Секретная пасхалка
    SECRET: {
        TRIGGER_COUNT: 7,
        MESSAGE: "Твои желания сбудутся, потому что ты этого достойна ❤️ Прости мен за то что уделяю тебе мало времени, я тебя очень сильно люблю 💕",
        SHOW_DURATION: 8000,
    },
    
    // Звуки
    SOUNDS: {
        VOLUME: 0.3,
    }
};

// ============================================
// ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ
// ============================================

let canvas, ctx;
let stars = [];
let lanterns = [];
let particles = [];
let animationId = null;
let lanternCount = 0;
let secretActivated = false;
let lastTime = 0;

// Текущий выбранный тип фонарика
let selectedLanternType = 'classic';

// DOM элементы
let wishInput, launchBtn, clearBtn, lanternCountEl, titleEl, secretMessageEl, notificationEl;
let lanternTypeBtns = [];
let lanternSound, secretSound;

// ============================================
// КЛАСС ЗВЕЗДЫ
// ============================================

class Star {
    constructor(width, height) {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * (CONFIG.STARS.MAX_SIZE - CONFIG.STARS.MIN_SIZE) + CONFIG.STARS.MIN_SIZE;
        this.brightness = Math.random() * 0.5 + 0.3;
        this.twinkleSpeed = Math.random() * CONFIG.STARS.TWINKLE_SPEED + 0.003;
        this.twinkleOffset = Math.random() * Math.PI * 2;
        this.color = `rgba(255, 255, 255, ${this.brightness})`;
    }
    
    update(time) {
        const twinkle = Math.sin(time * this.twinkleSpeed + this.twinkleOffset) * 0.3 + 0.7;
        this.color = `rgba(255, 255, 255, ${this.brightness * twinkle})`;
    }
    
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
    }
}

// ============================================
// БАЗОВЫЙ КЛАСС ФОНАРИКА
// ============================================

class BaseLantern {
    constructor(text, width, height, type = 'classic') {
        this.text = text;
        this.width = width;
        this.height = height;
        this.type = type;
        
        // Начальная позиция
        this.x = width / 2 + (Math.random() - 0.5) * 100;
        this.y = height + 100;
        
        // Размеры
        this.lanternHeight = Math.random() * 40 + 80;
        this.lanternWidth = this.lanternHeight * 0.65;
        
        // Физические параметры
        this.speed = Math.random() * 0.8 + 0.4;
        this.tiltAngle = 0;
        this.tiltVelocity = 0;
        this.tiltTarget = (Math.random() - 0.5) * 0.3;
        this.swingFrequency = Math.random() * 0.02 + 0.01;
        this.swingTime = Math.random() * Math.PI * 2;
        this.swingAmplitude = Math.random() * 0.3 + 0.1;
        
        // Деформация при качании
        this.deformation = 1;
        this.deformationTarget = 1;
        
        // Прозрачность
        this.alpha = 1;
        this.isFading = false;
        this.fadeStartY = height * 0.3;
        
        // Параметры пламени
        this.flameIntensity = 0.8 + Math.random() * 0.4;
        this.flamePulse = 0;
        this.flamePulseSpeed = 0.1 + Math.random() * 0.05;
        this.flameOffset = Math.random() * Math.PI * 2;
        
        // Текст
        this.textLines = this.wrapText(text, this.lanternWidth * 0.7);
        
        // Частицы дыма
        this.smokeParticles = [];
        this.smokeTimer = 0;
        
        // Текстура
        this.textureSeed = Math.random() * 1000;
        this.foldCount = Math.floor(Math.random() * 6) + 4;
        
        // Инициализация цвета в зависимости от типа
        this.initColors();
    }
    
    initColors() {
        // Базовые цвета по умолчанию
        this.paperColors = {
            main: '#f8a86c',
            dark: '#d95a2e', 
            light: '#ffd1a4'
        };
        
        // Тип пламени
        this.flameType = 'warm'; // warm или cool
    }
    
    wrapText(text, maxWidth) {
        if (!text || typeof text !== 'string') return [];
        
        const words = text.split(' ');
        const lines = [];
        let currentLine = words[0];
        
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.font = `${this.lanternHeight * 0.12}px 'Dancing Script', cursive`;
        
        for (let i = 1; i < words.length; i++) {
            const word = words[i];
            const testLine = currentLine + " " + word;
            const width = tempCtx.measureText(testLine).width;
            
            if (width < maxWidth) {
                currentLine = testLine;
            } else {
                lines.push(currentLine);
                currentLine = word;
            }
        }
        
        lines.push(currentLine);
        return lines;
    }
    
    update(time) {
        // Подъем
        this.y -= this.speed;
        
        // Маятниковое качание
        this.swingTime += this.swingFrequency;
        const swing = Math.sin(this.swingTime) * this.swingAmplitude;
        
        // Плавное изменение угла наклона
        this.tiltVelocity += (this.tiltTarget - this.tiltAngle) * 0.02;
        this.tiltVelocity *= 0.95;
        this.tiltAngle += this.tiltVelocity + swing * 0.2;
        
        // Периодическое изменение целевого угла
        if (Math.random() < 0.01) {
            this.tiltTarget = (Math.random() - 0.5) * 0.5;
        }
        
        // Деформация при качании
        this.deformationTarget = 1 - Math.abs(this.tiltAngle) * 0.3;
        this.deformation += (this.deformationTarget - this.deformation) * 0.1;
        
        // Пульсация пламени
        this.flamePulse = Math.sin(time * this.flamePulseSpeed + this.flameOffset) * 0.3 + 0.7;
        
        // Генерация дыма
        this.updateSmoke();
        
        // Исчезновение
        this.updateFading();
        
        return this.alpha > 0.05 && this.lanternHeight > 20;
    }
    
    updateSmoke() {
        this.smokeTimer++;
        if (this.smokeTimer > 10 && this.alpha > 0.5) {
            this.smokeTimer = 0;
            
            // Цвет дыма в зависимости от типа фонарика
            let smokeColor = { r: 200, g: 200, b: 200 };
            if (this.flameType === 'cool') {
                smokeColor = { r: 180, g: 220, b: 255 };
            }
            
            this.smokeParticles.push({
                x: (Math.random() - 0.5) * this.lanternWidth * 0.3,
                y: this.lanternHeight * 0.45,
                size: Math.random() * 3 + 2,
                alpha: Math.random() * 0.4 + 0.2,
                life: 20 + Math.random() * 30,
                vy: -0.5 - Math.random() * 1,
                vx: (Math.random() - 0.5) * 0.3,
                color: smokeColor
            });
        }
        
        // Обновление частиц дыма
        for (let i = this.smokeParticles.length - 1; i >= 0; i--) {
            const particle = this.smokeParticles[i];
            particle.y += particle.vy;
            particle.x += particle.vx;
            particle.alpha *= 0.97;
            particle.life--;
            particle.size *= 0.98;
            
            if (particle.life <= 0 || particle.alpha < 0.01) {
                this.smokeParticles.splice(i, 1);
            }
        }
    }
    
    updateFading() {
        if (this.y < this.fadeStartY && !this.isFading) {
            this.isFading = true;
        }
        
        if (this.isFading) {
            const fadeProgress = 1 - (this.y / this.fadeStartY);
            this.alpha = Math.max(0.05, 1 - fadeProgress * 1.5);
            this.lanternHeight *= 0.998;
            this.lanternWidth *= 0.998;
        }
    }
    
    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.tiltAngle);
        ctx.scale(this.deformation, 1);
        ctx.globalAlpha = this.alpha;
        
        this.drawGlow();
        this.drawPaperBody();
        this.drawRims();
        this.drawLightSource();
        
        if (this.textLines.length > 0) {
            this.drawText();
        }
        
        if (this.smokeParticles.length > 0) {
            this.drawSmoke();
        }
        
        ctx.restore();
    }
    
    drawGlow() {
        const glowRadius = this.lanternHeight * 0.8 * this.flamePulse;
        const glowColor = this.getGlowColor();
        
        const glowGradient = ctx.createRadialGradient(
            0, -this.lanternHeight * 0.15, 0,
            0, -this.lanternHeight * 0.15, glowRadius
        );
        
        glowGradient.addColorStop(0, glowColor.inner);
        glowGradient.addColorStop(0.5, glowColor.middle);
        glowGradient.addColorStop(1, glowColor.outer);
        
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.beginPath();
        ctx.arc(0, -this.lanternHeight * 0.15, glowRadius, 0, Math.PI * 2);
        ctx.fillStyle = glowGradient;
        ctx.fill();
        ctx.restore();
    }
    
    getGlowColor() {
        // Базовые цвета свечения
        if (this.flameType === 'cool') {
            return {
                inner: `rgba(180, 220, 255, ${this.alpha * 0.3 * this.flameIntensity})`,
                middle: `rgba(150, 200, 255, ${this.alpha * 0.1 * this.flameIntensity})`,
                outer: `rgba(100, 170, 255, 0)`
            };
        } else {
            return {
                inner: `rgba(255, 230, 150, ${this.alpha * 0.3 * this.flameIntensity})`,
                middle: `rgba(255, 200, 100, ${this.alpha * 0.1 * this.flameIntensity})`,
                outer: `rgba(255, 150, 50, 0)`
            };
        }
    }
    
    drawPaperBody() {
        const width = this.lanternWidth;
        const height = this.lanternHeight;
        
        ctx.beginPath();
        ctx.moveTo(-width * 0.45, -height * 0.4);
        ctx.bezierCurveTo(-width * 0.5, -height * 0.45, width * 0.5, -height * 0.45, width * 0.45, -height * 0.4);
        ctx.bezierCurveTo(width * 0.48, -height * 0.35, width * 0.48, height * 0.35, width * 0.45, height * 0.4);
        ctx.bezierCurveTo(width * 0.5, height * 0.45, -width * 0.5, height * 0.45, -width * 0.45, height * 0.4);
        ctx.bezierCurveTo(-width * 0.48, height * 0.35, -width * 0.48, -height * 0.35, -width * 0.45, -height * 0.4);
        ctx.closePath();
        
        const paperGradient = ctx.createLinearGradient(0, -height * 0.5, 0, height * 0.5);
        paperGradient.addColorStop(0, this.paperColors.light);
        paperGradient.addColorStop(0.3, this.paperColors.main);
        paperGradient.addColorStop(0.7, this.paperColors.main);
        paperGradient.addColorStop(1, this.paperColors.dark);
        
        ctx.fillStyle = paperGradient;
        ctx.fill();
        
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = `rgba(100, 50, 20, ${this.alpha * 0.3})`;
        ctx.stroke();
        
        this.drawPaperTexture();
        this.drawInnerGlow();
    }
    
    drawPaperTexture() {
        const width = this.lanternWidth;
        const height = this.lanternHeight;
        
        ctx.save();
        ctx.strokeStyle = `rgba(0, 0, 0, ${this.alpha * 0.08})`;
        ctx.lineWidth = 0.8;
        ctx.globalAlpha = this.alpha * 0.3;
        
        for (let i = 0; i < this.foldCount; i++) {
            const angle = (i / this.foldCount) * Math.PI * 2;
            const x = Math.cos(angle) * width * 0.4;
            const curve = Math.sin(angle * 2 + this.textureSeed) * 0.1;
            
            ctx.beginPath();
            ctx.moveTo(x * 0.9, -height * 0.35 + curve * 10);
            
            for (let y = -height * 0.3; y <= height * 0.3; y += 20) {
                const currentX = x * (0.9 - Math.abs(y) / height * 0.3);
                const offset = Math.sin(y * 0.1 + this.textureSeed + i) * 3;
                ctx.lineTo(currentX + offset, y);
            }
            
            ctx.stroke();
        }
        
        ctx.restore();
    }
    
    drawInnerGlow() {
        const width = this.lanternWidth;
        const height = this.lanternHeight;
        
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-width * 0.4, -height * 0.35);
        ctx.bezierCurveTo(-width * 0.45, -height * 0.4, width * 0.45, -height * 0.4, width * 0.4, -height * 0.35);
        ctx.bezierCurveTo(width * 0.43, -height * 0.3, width * 0.43, height * 0.3, width * 0.4, height * 0.35);
        ctx.bezierCurveTo(width * 0.45, height * 0.4, -width * 0.45, height * 0.4, -width * 0.4, height * 0.35);
        ctx.bezierCurveTo(-width * 0.43, height * 0.3, -width * 0.43, -height * 0.3, -width * 0.4, -height * 0.35);
        ctx.clip();
        
        const glowColor = this.getGlowColor();
        const innerGlow = ctx.createRadialGradient(0, -height * 0.15, 0, 0, -height * 0.15, height * 0.6);
        innerGlow.addColorStop(0, glowColor.inner.replace('0.3', '0.15'));
        innerGlow.addColorStop(0.5, glowColor.middle.replace('0.1', '0.08'));
        innerGlow.addColorStop(1, 'rgba(255, 200, 100, 0)');
        
        ctx.fillStyle = innerGlow;
        ctx.fillRect(-width, -height, width * 2, height * 2);
        ctx.restore();
    }
    
    drawRims() {
        const width = this.lanternWidth;
        const height = this.lanternHeight;
        
        ctx.save();
        
        // Верхний обод
        ctx.beginPath();
        ctx.ellipse(0, -height * 0.4, width * 0.5, width * 0.08, 0, 0, Math.PI * 2);
        const rimGradient = ctx.createLinearGradient(0, -height * 0.45, 0, -height * 0.35);
        rimGradient.addColorStop(0, '#5d4037');
        rimGradient.addColorStop(0.5, '#8d6e63');
        rimGradient.addColorStop(1, '#5d4037');
        ctx.fillStyle = rimGradient;
        ctx.fill();
        
        // Блик
        ctx.beginPath();
        ctx.ellipse(0, -height * 0.41, width * 0.48, width * 0.04, 0, 0, Math.PI * 2);
        const highlightGradient = ctx.createLinearGradient(0, -height * 0.42, 0, -height * 0.4);
        highlightGradient.addColorStop(0, `rgba(255, 255, 255, ${this.alpha * 0.3})`);
        highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = highlightGradient;
        ctx.fill();
        
        // Нижний обод
        ctx.beginPath();
        ctx.ellipse(0, height * 0.4, width * 0.5, width * 0.08, 0, 0, Math.PI * 2);
        ctx.fillStyle = rimGradient;
        ctx.fill();
        
        ctx.beginPath();
        ctx.ellipse(0, height * 0.39, width * 0.48, width * 0.04, 0, 0, Math.PI * 2);
        ctx.fillStyle = highlightGradient;
        ctx.fill();
        
        ctx.restore();
    }
    
    drawLightSource() {
        const height = this.lanternHeight;
        const flameSize = height * 0.15 * this.flamePulse;
        
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        
        // Ядро
        ctx.beginPath();
        ctx.arc(0, -height * 0.15, flameSize * 0.3, 0, Math.PI * 2);
        const coreColor = this.flameType === 'cool' 
            ? `rgba(200, 230, 255, ${this.alpha * this.flameIntensity})`
            : `rgba(255, 255, 255, ${this.alpha * this.flameIntensity})`;
        const coreGradient = ctx.createRadialGradient(0, -height * 0.15, 0, 0, -height * 0.15, flameSize * 0.3);
        coreGradient.addColorStop(0, coreColor);
        coreGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = coreGradient;
        ctx.fill();
        
        // Основное пламя
        ctx.beginPath();
        ctx.arc(0, -height * 0.15, flameSize, 0, Math.PI * 2);
        const flameColors = this.getFlameColors();
        const flameGradient = ctx.createRadialGradient(0, -height * 0.15, 0, 0, -height * 0.15, flameSize);
        flameGradient.addColorStop(0, flameColors.inner);
        flameGradient.addColorStop(0.5, flameColors.middle);
        flameGradient.addColorStop(1, flameColors.outer);
        ctx.fillStyle = flameGradient;
        ctx.fill();
        
        this.drawFlameTongues(flameSize, height);
        ctx.restore();
    }
    
    getFlameColors() {
        if (this.flameType === 'cool') {
            return {
                inner: `rgba(180, 220, 255, ${this.alpha * 0.9 * this.flameIntensity})`,
                middle: `rgba(150, 200, 255, ${this.alpha * 0.6 * this.flameIntensity})`,
                outer: 'rgba(100, 170, 255, 0)'
            };
        } else {
            return {
                inner: `rgba(255, 255, 160, ${this.alpha * 0.9 * this.flameIntensity})`,
                middle: `rgba(255, 200, 50, ${this.alpha * 0.6 * this.flameIntensity})`,
                outer: 'rgba(255, 100, 0, 0)'
            };
        }
    }
    
    drawFlameTongues(flameSize, height) {
        const time = Date.now() * 0.001;
        
        for (let i = 0; i < 3; i++) {
            const angle = (i / 3) * Math.PI * 2;
            const pulse = Math.sin(time * 3 + i + this.flameOffset) * 0.5 + 0.5;
            
            ctx.beginPath();
            ctx.moveTo(0, -height * 0.15);
            
            const tongueLength = flameSize * (1.2 + pulse * 0.3);
            const tongueWidth = flameSize * 0.4;
            const controlX = Math.cos(angle) * tongueWidth;
            const controlY = -height * 0.15 - tongueLength * 0.5;
            const endX = Math.cos(angle) * tongueWidth * 0.3;
            const endY = -height * 0.15 - tongueLength;
            
            ctx.quadraticCurveTo(controlX, controlY, endX, endY);
            
            const tongueColor = this.flameType === 'cool'
                ? `rgba(180, 220, 255, ${this.alpha * 0.7})`
                : `rgba(255, 255, 200, ${this.alpha * 0.7})`;
            const tongueGradient = ctx.createLinearGradient(0, -height * 0.15, endX, endY);
            tongueGradient.addColorStop(0, tongueColor);
            tongueGradient.addColorStop(1, 'rgba(255, 150, 50, 0)');
            
            ctx.strokeStyle = tongueGradient;
            ctx.lineWidth = flameSize * 0.2;
            ctx.lineCap = 'round';
            ctx.stroke();
        }
    }
    
    drawText() {
        if (this.textLines.length === 0) return;
        
        ctx.save();
        const fontSize = this.lanternHeight * 0.12;
        ctx.font = `${fontSize}px 'Dancing Script', cursive`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Тень
        ctx.fillStyle = `rgba(0, 0, 0, ${this.alpha * 0.5})`;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 3;
        ctx.shadowOffsetX = 1;
        ctx.shadowOffsetY = 1;
        
        const lineHeight = fontSize * 1.4;
        const startY = -(this.textLines.length - 1) * lineHeight * 0.5;
        
        for (let i = 0; i < this.textLines.length; i++) {
            const y = startY + i * lineHeight;
            const wave = Math.sin(y * 0.02) * 2;
            
            ctx.save();
            ctx.translate(wave, 0);
            ctx.fillText(this.textLines[i], 0, y, this.lanternWidth * 0.8);
            ctx.restore();
        }
        
        // Основной текст
        const textColor = this.type === 'blue' 
            ? `rgba(20, 40, 80, ${this.alpha * 0.9})`
            : `rgba(60, 30, 10, ${this.alpha * 0.9})`;
        
        ctx.fillStyle = textColor;
        ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
        ctx.shadowBlur = 2;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        
        for (let i = 0; i < this.textLines.length; i++) {
            const y = startY + i * lineHeight;
            const wave = Math.sin(y * 0.02) * 2;
            
            ctx.save();
            ctx.translate(wave, 0);
            ctx.fillText(this.textLines[i], 0, y, this.lanternWidth * 0.8);
            ctx.restore();
        }
        
        ctx.restore();
    }
    
    drawSmoke() {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        
        for (const particle of this.smokeParticles) {
            ctx.globalAlpha = particle.alpha * this.alpha;
            
            const gradient = ctx.createRadialGradient(
                particle.x, particle.y, 0,
                particle.x, particle.y, particle.size
            );
            gradient.addColorStop(0, `rgba(${particle.color.r}, ${particle.color.g}, ${particle.color.b}, ${particle.alpha})`);
            gradient.addColorStop(1, `rgba(${particle.color.r}, ${particle.color.g}, ${particle.color.b}, 0)`);
            
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fillStyle = gradient;
            ctx.fill();
        }
        
        ctx.restore();
    }
    
    createParticles() {
        for (let i = 0; i < 15; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 2 + 1;
            const size = Math.random() * 4 + 2;
            
            particles.push({
                x: this.x,
                y: this.y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1,
                size: size,
                color: this.paperColors.main,
                life: 40 + Math.random() * 30,
                alpha: this.alpha,
                type: 'spark'
            });
        }
    }
}

// ============================================
// КЛАССИЧЕСКИЙ ФОНАРИК
// ============================================

class ClassicLantern extends BaseLantern {
    constructor(text, width, height) {
        super(text, width, height, 'classic');
    }
    
    initColors() {
        this.paperColors = {
            main: '#f8a86c',
            dark: '#d95a2e', 
            light: '#ffd1a4'
        };
        this.flameType = 'warm';
    }
}

// ============================================
// СИНИЙ ФОНАРИК
// ============================================

class BlueLantern extends BaseLantern {
    constructor(text, width, height) {
        super(text, width, height, 'blue');
    }
    
    initColors() {
        this.paperColors = {
            main: '#6ab7ff',
            dark: '#1a73e8',
            light: '#bbdefb'
        };
        this.flameType = 'cool';
    }
}

// ============================================
// ФОНАРИК-СЕРДЕЧКО
// ============================================

class HeartLantern extends BaseLantern {
    constructor(text, width, height) {
        super(text, width, height, 'heart');
    }
    
    initColors() {
        this.paperColors = {
            main: '#ff6b8b',
            dark: '#d81b60',
            light: '#ffcdd2'
        };
        this.flameType = 'warm';
    }
    
    drawPaperBody() {
        const width = this.lanternWidth;
        const height = this.lanternHeight;
        
        // Рисуем форму сердца
        ctx.beginPath();
        
        // Левая верхняя кривая
        ctx.moveTo(0, -height * 0.3);
        ctx.bezierCurveTo(
            -width * 0.4, -height * 0.5,
            -width * 0.6, -height * 0.2,
            -width * 0.3, height * 0.1
        );
        
        // Правая верхняя кривая
        ctx.bezierCurveTo(
            -width * 0.1, height * 0.4,
            width * 0.1, height * 0.4,
            width * 0.3, height * 0.1
        );
        
        // Правая нижняя кривая
        ctx.bezierCurveTo(
            width * 0.6, -height * 0.2,
            width * 0.4, -height * 0.5,
            0, -height * 0.3
        );
        
        ctx.closePath();
        
        const paperGradient = ctx.createLinearGradient(0, -height * 0.5, 0, height * 0.5);
        paperGradient.addColorStop(0, this.paperColors.light);
        paperGradient.addColorStop(0.3, this.paperColors.main);
        paperGradient.addColorStop(0.7, this.paperColors.main);
        paperGradient.addColorStop(1, this.paperColors.dark);
        
        ctx.fillStyle = paperGradient;
        ctx.fill();
        
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = `rgba(100, 50, 20, ${this.alpha * 0.3})`;
        ctx.stroke();
        
        this.drawHeartTexture(width, height);
        this.drawInnerGlow();
    }
    
    drawHeartTexture(width, height) {
        ctx.save();
        ctx.strokeStyle = `rgba(0, 0, 0, ${this.alpha * 0.08})`;
        ctx.lineWidth = 0.8;
        ctx.globalAlpha = this.alpha * 0.3;
        
        // Вертикальные линии для текстуры
        for (let i = 0; i < 5; i++) {
            const x = (i / 4 - 0.5) * width * 0.6;
            
            ctx.beginPath();
            ctx.moveTo(x, -height * 0.2);
            
            // Следуем форме сердца
            for (let y = -height * 0.15; y <= height * 0.3; y += 15) {
                const heartShape = this.getHeartShapeOffset(x, y, width, height);
                ctx.lineTo(x + heartShape.xOffset, y + heartShape.yOffset);
            }
            
            ctx.stroke();
        }
        
        ctx.restore();
    }
    
    getHeartShapeOffset(x, y, width, height) {
        // Простая имитация формы сердца для текстуры
        const heartFactor = Math.sin(y * 0.05 + this.textureSeed) * 10;
        const xOffset = Math.sin(x * 0.1 + y * 0.05 + this.textureSeed) * 3;
        const yOffset = Math.cos(x * 0.05 + this.textureSeed) * 2;
        
        return { xOffset, yOffset };
    }
    
    drawRims() {
        const width = this.lanternWidth;
        const height = this.lanternHeight;
        
        ctx.save();
        
        // Верхний обод (в форме сердца)
        ctx.beginPath();
        ctx.moveTo(0, -height * 0.3);
        ctx.bezierCurveTo(
            -width * 0.4, -height * 0.5,
            -width * 0.6, -height * 0.2,
            -width * 0.3, height * 0.1
        );
        ctx.bezierCurveTo(
            -width * 0.1, height * 0.4,
            width * 0.1, height * 0.4,
            width * 0.3, height * 0.1
        );
        ctx.bezierCurveTo(
            width * 0.6, -height * 0.2,
            width * 0.4, -height * 0.5,
            0, -height * 0.3
        );
        
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#8d6e63';
        ctx.stroke();
        
        ctx.restore();
    }
}

// ============================================
// ИНИЦИАЛИЗАЦИЯ
// ============================================

function init() {
    canvas = document.getElementById('skyCanvas');
    if (!canvas) {
        console.error('Canvas element not found!');
        return;
    }
    
    ctx = canvas.getContext('2d');
    
    // Получаем DOM элементы
    wishInput = document.getElementById('wishInput');
    launchBtn = document.getElementById('launchBtn');
    clearBtn = document.getElementById('clearBtn');
    lanternCountEl = document.getElementById('lanternCount');
    titleEl = document.getElementById('title');
    secretMessageEl = document.getElementById('secretMessage');
    notificationEl = document.getElementById('notification');
    
    // Кнопки выбора типа фонарика
    lanternTypeBtns = document.querySelectorAll('.lantern-type-btn');
    
    // Аудио элементы
    lanternSound = document.getElementById('lanternSound');
    secretSound = document.getElementById('secretSound');
    
    // Проверяем существование элементов
    if (!wishInput || !launchBtn || !lanternCountEl) {
        console.error('Required DOM elements not found!');
        return;
    }
    
    // Настройка громкости
    if (lanternSound) lanternSound.volume = CONFIG.SOUNDS.VOLUME;
    if (secretSound) secretSound.volume = CONFIG.SOUNDS.VOLUME;
    
    // Инициализация Canvas
    setupCanvas();
    
    // Создаём звёзды
    createStars();
    
    // Настройка событий
    setupEventListeners();
    
    // Обновляем состояние кнопки
    updateLaunchButton();
    
    // Запускаем анимацию
    lastTime = performance.now();
    animate();
}

function setupCanvas() {
    function resizeCanvas() {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        
        ctx.scale(dpr, dpr);
        
        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;
        
        createStars();
    }
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Canvas теперь не взаимодействует с мышкой
    canvas.style.pointerEvents = 'none';
}

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, CONFIG.BACKGROUND_GRADIENT.top);
    gradient.addColorStop(1, CONFIG.BACKGROUND_GRADIENT.bottom);
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function createStars() {
    stars = [];
    const rect = canvas.getBoundingClientRect();
    
    for (let i = 0; i < CONFIG.STARS.COUNT; i++) {
        stars.push(new Star(rect.width, rect.height));
    }
}

function setupEventListeners() {
    // Запуск фонарика
    launchBtn.addEventListener('click', launchLantern);
    
    // Запуск по Enter
    wishInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey) {
            e.preventDefault();
            launchLantern();
        }
    });
    
    // Обновление кнопки
    wishInput.addEventListener('input', updateLaunchButton);
    
    // Очистка
    clearBtn.addEventListener('click', clearSky);
    
    // Выбор типа фонарика
    lanternTypeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Убираем активный класс у всех кнопок
            lanternTypeBtns.forEach(b => b.classList.remove('active'));
            // Добавляем активный класс нажатой кнопке
            btn.classList.add('active');
            // Обновляем выбранный тип
            selectedLanternType = btn.dataset.type;
            showNotification(`Выбран ${btn.querySelector('.lantern-type-name').textContent} фонарик`, 'info');
        });
    });
    
    // Обработка ошибок аудио
    if (lanternSound) {
        lanternSound.addEventListener('error', () => {
            console.log('Ошибка загрузки звука фонарика');
        });
    }
    
    if (secretSound) {
        secretSound.addEventListener('error', () => {
            console.log('Ошибка загрузки секретного звука');
        });
    }
}

// ============================================
// ОБРАБОТКА СОБЫТИЙ
// ============================================

function launchLantern() {
    const wishText = wishInput.value.trim();
    
    if (!wishText) {
        showNotification('Напиши своё желание...', 'info');
        wishInput.focus();
        return;
    }
    
    const rect = canvas.getBoundingClientRect();
    let lantern;
    
    // Создаем фонарик выбранного типа
    switch (selectedLanternType) {
        case 'blue':
            lantern = new BlueLantern(wishText, rect.width, rect.height);
            break;
        case 'heart':
            lantern = new HeartLantern(wishText, rect.width, rect.height);
            break;
        case 'classic':
        default:
            lantern = new ClassicLantern(wishText, rect.width, rect.height);
            break;
    }
    
    lanterns.push(lantern);
    lanternCount++;
    
    lanternCountEl.textContent = lanternCount;
    wishInput.value = '';
    updateLaunchButton();
    
    // Звук
    if (lanternSound) {
        try {
            lanternSound.currentTime = 0;
            lanternSound.play().catch(e => console.log('Не удалось воспроизвести звук:', e));
        } catch (e) {
            console.log('Ошибка воспроизведения звука:', e);
        }
    }
    
    checkSecret();
    showNotification('Твоё желание отправлено в небо! ✨', 'success');
}

function clearSky() {
    if (lanterns.length === 0) {
        showNotification('Небо уже чистое ✨', 'info');
        return;
    }
    
    lanterns.forEach(lantern => lantern.createParticles());
    lanterns = [];
    
    showNotification('Небо очищено. Загадай новые желания!', 'info');
}

function updateLaunchButton() {
    const hasText = wishInput.value.trim().length > 0;
    launchBtn.disabled = !hasText;
}

// ============================================
// АНИМАЦИЯ
// ============================================

function animate(currentTime = 0) {
    const deltaTime = currentTime - lastTime;
    lastTime = currentTime;
    
    // Очищаем Canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Фон
    drawBackground();
    
    // Звезды
    const timeInSeconds = currentTime * 0.001;
    stars.forEach(star => {
        star.update(timeInSeconds);
        star.draw();
    });
    
    // Фонарики
    lanterns = lanterns.filter(lantern => {
        const isAlive = lantern.update(timeInSeconds);
        
        if (isAlive) {
            lantern.draw();
            return true;
        } else {
            lantern.createParticles();
            return false;
        }
    });
    
    // Частицы
    particles = particles.filter(particle => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.life--;
        particle.alpha *= 0.96;
        
        if (particle.life > 0) {
            ctx.save();
            
            if (particle.type === 'spark') {
                ctx.globalAlpha = particle.alpha;
                ctx.fillStyle = particle.color;
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.globalCompositeOperation = 'lighter';
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.size * 1.5, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 200, 100, ${particle.alpha * 0.3})`;
                ctx.fill();
            } else {
                const gradient = ctx.createRadialGradient(
                    particle.x, particle.y, 0,
                    particle.x, particle.y, particle.size * 2
                );
                
                gradient.addColorStop(0, `rgba(255, 220, 150, ${particle.alpha})`);
                gradient.addColorStop(1, `rgba(255, 220, 150, 0)`);
                
                ctx.globalCompositeOperation = 'lighter';
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.size * 2, 0, Math.PI * 2);
                ctx.fillStyle = gradient;
                ctx.fill();
            }
            
            ctx.restore();
            return true;
        }
        return false;
    });
    
    animationId = requestAnimationFrame(animate);
}

// ============================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ============================================

function checkSecret() {
    if (!secretActivated && lanternCount >= CONFIG.SECRET.TRIGGER_COUNT) {
        secretActivated = true;
        showSecretMessage();
    }
}

function showSecretMessage() {
    if (!titleEl || !secretMessageEl) return;
    
    titleEl.textContent = "Твои желания сбываются! ✨";
    
    secretMessageEl.innerHTML = `
        <h2>Волшебство!</h2>
        <p>${CONFIG.SECRET.MESSAGE}</p>
        <p><small>Ты запустила уже ${lanternCount} фонариков</small></p>
    `;
    secretMessageEl.classList.add('active');
    
    if (secretSound) {
        try {
            secretSound.currentTime = 0;
            secretSound.play().catch(e => console.log('Не удалось воспроизвести секретный звук:', e));
        } catch (e) {
            console.log('Ошибка воспроизведения секретного звука:', e);
        }
    }
    
    setTimeout(() => {
        secretMessageEl.classList.remove('active');
    }, CONFIG.SECRET.SHOW_DURATION);
}

function showNotification(message, type = 'success') {
    if (!notificationEl) return;
    
    notificationEl.textContent = message;
    notificationEl.className = `notification ${type}`;
    
    setTimeout(() => {
        notificationEl.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notificationEl.classList.remove('show');
    }, 3000);
}

// ============================================
// ЗАПУСК ПРИЛОЖЕНИЯ
// ============================================

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}