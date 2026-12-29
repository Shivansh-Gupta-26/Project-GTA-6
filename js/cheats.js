/* ==========================================================================
   GRAND THEFT AUTO VI - CHEAT CODE ENGINE
   Interactive retro terminal with classic GTA cheats, explosions, and easter eggs
   ========================================================================== */

class CheatEngine {
  constructor() {
    this.drawer = document.getElementById('cheat-drawer');
    this.input = document.getElementById('cheat-input');
    this.submitBtn = document.getElementById('cheat-submit');
    this.banner = document.getElementById('cheat-alert');
    this.bannerTimeout = null;
    this.isOpen = false;

    this.cheats = {
      'BIGBANG': () => this.cheatBigBang(),
      'ASPIRINE': () => this.cheatAspirine(),
      'MONEYRAIN': () => this.cheatMoneyRain(),
      'PANZER': () => this.cheatPanzer(),
      'TURNINGUPTHEHEAT': () => this.cheatHeat(),
      'LEAVEMEALONE': () => this.cheatClearWanted(),
      'VICEVIBES': () => this.cheatViceVibes()
    };

    this.init();
  }

  init() {
    // Keyboard shortcut (Tilde `~`)
    window.addEventListener('keydown', (e) => {
      const targetTag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      const isTypingElsewhere = (targetTag === 'input' || targetTag === 'textarea' || targetTag === 'select') && e.target !== this.input;
      if ((e.key === '`' || e.key === '~') && !isTypingElsewhere) {
        e.preventDefault();
        this.toggle();
      }
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    });

    // Toggle button in HUD
    const hudBtn = document.getElementById('cheat-hud-btn');
    if (hudBtn) {
      hudBtn.addEventListener('click', () => this.toggle());
    }

    // Submit handler
    if (this.submitBtn && this.input) {
      this.submitBtn.addEventListener('click', () => this.submit());
      this.input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') this.submit();
      });
    }

    // Quick chips
    document.querySelectorAll('.cheat-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const code = chip.getAttribute('data-code');
        if (code) this.execute(code);
      });
    });
  }

  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  open() {
    this.isOpen = true;
    if (this.drawer) this.drawer.classList.add('open');
    if (this.input) {
      setTimeout(() => this.input.focus(), 150);
    }
    if (window.gtaAudio) window.gtaAudio.playClick();
  }

  close() {
    this.isOpen = false;
    if (this.drawer) this.drawer.classList.remove('open');
  }

  submit() {
    if (!this.input) return;
    const val = this.input.value.trim().toUpperCase();
    this.input.value = '';
    this.execute(val);
  }

  execute(code) {
    if (this.cheats[code]) {
      this.cheats[code]();
      this.showBanner(`CHEAT ACTIVATED: ${code}`);
      this.close();
    } else {
      this.showBanner(`INVALID CHEAT: ${code}`);
      if (window.gtaAudio) window.gtaAudio.playClick();
    }
  }

  showBanner(msg) {
    if (!this.banner) return;
    if (this.bannerTimeout) {
      clearTimeout(this.bannerTimeout);
    }
    this.banner.textContent = msg;
    this.banner.classList.add('show');
    this.bannerTimeout = setTimeout(() => {
      this.banner.classList.remove('show');
      this.bannerTimeout = null;
    }, 2800);
  }

  /* ---------------- CHEAT IMPLEMENTATIONS ---------------- */

  cheatBigBang() {
    if (window.gtaAudio) window.gtaAudio.playExplosion();
    document.body.classList.add('shake-screen');
    setTimeout(() => {
      document.body.classList.remove('shake-screen');
    }, 500);

    // Particle explosion
    for (let i = 0; i < 40; i++) {
      const spark = document.createElement('div');
      spark.style.position = 'fixed';
      spark.style.left = '50%';
      spark.style.top = '50%';
      spark.style.width = Math.random() * 8 + 4 + 'px';
      spark.style.height = spark.style.width;
      spark.style.background = ['#ff2a85', '#ff7700', '#ffd000', '#fff'][Math.floor(Math.random() * 4)];
      spark.style.borderRadius = '50%';
      spark.style.boxShadow = '0 0 10px #ff2a85';
      spark.style.pointerEvents = 'none';
      spark.style.zIndex = '9999';
      document.body.appendChild(spark);

      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * 400 + 100;
      const destX = Math.cos(angle) * dist;
      const destY = Math.sin(angle) * dist;

      spark.animate([
        { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
        { transform: `translate(calc(-50% + ${destX}px), calc(-50% + ${destY}px)) scale(0)`, opacity: 0 }
      ], {
        duration: Math.random() * 600 + 400,
        easing: 'cubic-bezier(0.1, 0.8, 0.2, 1)'
      }).onfinish = () => spark.remove();
    }
  }

  cheatAspirine() {
    if (window.gtaAudio) window.gtaAudio.playHeal();
    const flash = document.createElement('div');
    flash.className = 'heal-flash';
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 700);
  }

  cheatMoneyRain() {
    if (window.gtaAudio) window.gtaAudio.playCash();
    const container = document.createElement('div');
    container.className = 'money-rain-container';
    document.body.appendChild(container);

    for (let i = 0; i < 70; i++) {
      setTimeout(() => {
        const bill = document.createElement('div');
        bill.className = 'falling-bill';
        bill.textContent = '$100';
        bill.style.left = Math.random() * 95 + 'vw';
        bill.style.animationDuration = (Math.random() * 2 + 1.8) + 's';
        container.appendChild(bill);

        setTimeout(() => bill.remove(), 4000);
      }, i * 35);
    }

    setTimeout(() => container.remove(), 6000);
  }

  cheatPanzer() {
    if (window.gtaAudio) window.gtaAudio.playExplosion();
    document.body.classList.add('shake-screen');
    setTimeout(() => document.body.classList.remove('shake-screen'), 500);

    const tank = document.createElement('div');
    tank.className = 'panzer-tank-drop';
    tank.textContent = '🪖';
    document.body.appendChild(tank);

    setTimeout(() => {
      tank.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500 }).onfinish = () => tank.remove();
    }, 2500);
  }

  cheatHeat() {
    if (window.wantedSystem) {
      window.wantedSystem.increaseStars();
    }
  }

  cheatClearWanted() {
    if (window.wantedSystem) {
      window.wantedSystem.clearStars();
    }
  }

  cheatViceVibes() {
    if (window.gtaAudio) {
      window.gtaAudio.setStation('flash');
      window.gtaAudio.startRadio();
      const radioBtn = document.getElementById('play-radio-btn');
      if (radioBtn) {
        radioBtn.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`;
      }
      const vizBars = document.querySelectorAll('.viz-bar');
      vizBars.forEach(b => b.classList.add('active'));
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.cheatEngine = new CheatEngine();
});
