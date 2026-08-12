// CYBER-RUNNER 2D ARCADE ENGINE
class CyberAudioEngine {
  constructor() {
    this.ctx = null;
  }
  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
  }
  playJump() {
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(250, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(700, this.ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);
    osc.connect(gain); gain.connect(this.ctx.destination);
    osc.start(); osc.stop(this.ctx.currentTime + 0.15);
  }
  playCoin() {
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(987.77, this.ctx.currentTime);
    osc.frequency.setValueAtTime(1318.51, this.ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);
    osc.connect(gain); gain.connect(this.ctx.destination);
    osc.start(); osc.stop(this.ctx.currentTime + 0.25);
  }
  playHit() {
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.2);
    gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);
    osc.connect(gain); gain.connect(this.ctx.destination);
    osc.start(); osc.stop(this.ctx.currentTime + 0.2);
  }
}

export const cyberAudio = new CyberAudioEngine();

export class CyberRunnerGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.width = 800;
    this.height = 380;
    this.score = 0;
    this.player = { x: 80, y: 260, width: 34, height: 48, velocityY: 0, gravity: 0.85, jumpPower: -15, isGrounded: true };
    this.groundY = 310;
    this.obstacles = [];
    this.collectibles = [];
    this.spawnTimer = 0;
    this.init();
  }

  init() {
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        if (this.player.isGrounded) {
          this.player.velocityY = this.player.jumpPower;
          this.player.isGrounded = false;
          cyberAudio.playJump();
        }
      }
    });
    this.gameLoop();
  }

  gameLoop() {
    this.player.velocityY += this.player.gravity;
    this.player.y += this.player.velocityY;
    if (this.player.y >= this.groundY - this.player.height) {
      this.player.y = this.groundY - this.player.height;
      this.player.velocityY = 0;
      this.player.isGrounded = true;
    }
    this.spawnTimer++;
    if (this.spawnTimer % 90 === 0) {
      this.obstacles.push({ x: this.width + 20, y: this.groundY - 36, width: 26, height: 36 });
    }
    if (this.spawnTimer % 140 === 0) {
      this.collectibles.push({ x: this.width + 40, y: this.groundY - 60, radius: 12 });
    }

    this.ctx.fillStyle = '#040509';
    this.ctx.fillRect(0, 0, this.width, this.height);
    this.ctx.strokeStyle = '#00f3ff';
    this.ctx.beginPath(); this.ctx.moveTo(0, this.groundY); this.ctx.lineTo(this.width, this.groundY); this.ctx.stroke();

    this.ctx.fillStyle = '#00f3ff';
    this.ctx.fillRect(this.player.x, this.player.y, this.player.width, this.player.height);

    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.x -= 6;
      this.ctx.fillStyle = '#ff0055';
      this.ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
      if (obs.x < -40) this.obstacles.splice(i, 1);
    }

    for (let i = this.collectibles.length - 1; i >= 0; i--) {
      const c = this.collectibles[i];
      c.x -= 5;
      this.ctx.fillStyle = '#ffe600';
      this.ctx.beginPath(); this.ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2); this.ctx.fill();
      const dist = Math.hypot((this.player.x + 17) - c.x, (this.player.y + 24) - c.y);
      if (dist < c.radius + 20) {
        cyberAudio.playCoin();
        this.collectibles.splice(i, 1);
      } else if (c.x < -30) {
        this.collectibles.splice(i, 1);
      }
    }

    requestAnimationFrame(() => this.gameLoop());
  }
}
