/* ==========================================================================
   GRAND THEFT AUTO VI - MAIN APPLICATION COORDINATOR
   Canvas background, countdown timer, trailer modal, character tilt,
   vehicle showroom, atmosphere switcher, and pre-order checkout.
   ========================================================================== */

// Vehicle Data
const VEHICLES_DATABASE = {
  'cheetah': {
    name: 'Grotti Cheetah Classic',
    maker: 'GROTTI AUTOMOBILI',
    class: 'SPORTS CLASSIC',
    desc: 'The iconic mid-engine Italian stallion of 1980s Vice City. Screaming V12 engine, pop-up headlights, and aerodynamic side strakes made for high-speed cruising along Ocean Drive.',
    speed: 94,
    accel: 90,
    handling: 88,
    armor: 45,
    price: '$865,000',
    img: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=800&auto=format&fit=crop&q=80'
  },
  'gauntlet': {
    name: 'Bravado Gauntlet Hellfire',
    maker: 'BRAVADO MOTORS',
    class: 'SUPERCHARGED MUSCLE',
    desc: 'Unapologetic raw American horsepower with a supercharged 6.2-liter HEMI roaring through Kelly County. Tires smoke at every green light and the exhaust sets off car alarms.',
    speed: 89,
    accel: 96,
    handling: 74,
    armor: 62,
    price: '$745,000',
    img: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop&q=80'
  },
  'torero': {
    name: 'Pegassi Torero XO',
    maker: 'PEGASSI HYPERCARS',
    class: 'HYPERCAR',
    desc: 'A scissor-doored missile built for billionaires and syndicate kingpins. Twin-turbo hybrid power with active aerodynamics that keep you glued to the pavement past 220 MPH.',
    speed: 99,
    accel: 98,
    handling: 95,
    armor: 50,
    price: '$2,890,000',
    img: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&auto=format&fit=crop&q=80'
  },
  'airboat': {
    name: 'Everglades Swamp Gator Airboat',
    maker: 'LEONIDA WATERWORKS',
    class: 'AMPHIBIOUS SPECIAL',
    desc: 'Massive aircraft propeller mounted on a flat-bottom aluminum hull. Skims across shallow muddy swamp grasses and alligator territory where standard police cruisers cannot follow.',
    speed: 78,
    accel: 85,
    handling: 82,
    armor: 55,
    price: '$120,000',
    img: 'https://images.unsplash.com/photo-1569263979104-865ab7cd8d17?w=800&auto=format&fit=crop&q=80'
  }
};

class GTA6App {
  constructor() {
    this.canvas = document.getElementById('bg-canvas');
    this.ctx = null;
    this.particles = [];
    this.targetReleaseDate = new Date('2026-10-26T00:00:00');
    this.selectedEdition = 'deluxe';
    this.selectedPlatform = 'ps5';

    this.init();
  }

  init() {
    this.setupCanvas();
    this.setupCountdown();
    this.setupAtmosphereSwitcher();
    this.setupTrailerModal();
    this.setupCharacterDossier();
    this.setupVehicles();
    this.setupRadioUI();
    this.setupPreorderPortal();
    this.setupNavigation();
  }

  /* ---------------- 1. CANVAS ATMOSPHERE ANIMATION ---------------- */
  static escapeHtml(value = '') {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  static getFallbackImage(text, bg1 = '#201538', bg2 = '#0d091a') {
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="${bg1}"/><radialGradient id="g" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="%23ff2a85" stop-opacity="0.3"/><stop offset="100%" stop-color="${bg2}" stop-opacity="0.9"/></radialGradient><rect width="800" height="500" fill="url(%23g)"/><text x="50%" y="45%" fill="%2300f0ff" font-family="Impact, sans-serif" font-size="36" letter-spacing="4" text-anchor="middle">LEONIDA // ${encodeURIComponent(text)}</text><text x="50%" y="55%" fill="%23ffffff" font-family="sans-serif" font-size="16" letter-spacing="2" text-anchor="middle" opacity="0.7">GRAND THEFT AUTO VI</text></svg>`;
  }

  setupCanvas() {
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());

    // Initialize floating ambient particles
    for (let i = 0; i < 45; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        radius: Math.random() * 2 + 1,
        color: ['#ff2a85', '#00f0ff', '#ff7700', '#ffd000'][Math.floor(Math.random() * 4)],
        vx: (Math.random() - 0.5) * 0.4,
        vy: -Math.random() * 0.6 - 0.2,
        alpha: Math.random() * 0.7 + 0.3
      });
    }

    this.renderCanvas();
  }

  resizeCanvas() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  renderCanvas() {
    if (!this.ctx) return;
    const w = this.canvas.width;
    const h = this.canvas.height;

    this.ctx.clearRect(0, 0, w, h);

    // Draw ambient particles
    this.particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.y < 0) {
        p.y = h + 10;
        p.x = Math.random() * w;
      }
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;

      this.ctx.save();
      this.ctx.globalAlpha = p.alpha;
      this.ctx.fillStyle = p.color;
      this.ctx.shadowBlur = 8;
      this.ctx.shadowColor = p.color;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    });

    requestAnimationFrame(() => this.renderCanvas());
  }

  /* ---------------- 2. COUNTDOWN TIMER ---------------- */
  setupCountdown() {
    const daysEl = document.getElementById('cd-days');
    const hoursEl = document.getElementById('cd-hours');
    const minsEl = document.getElementById('cd-mins');
    const secsEl = document.getElementById('cd-secs');

    if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

    const updateTimer = () => {
      const now = new Date();
      const diff = this.targetReleaseDate - now;

      if (diff <= 0) {
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minsEl.textContent = '00';
        secsEl.textContent = '00';
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      daysEl.textContent = String(days).padStart(3, '0');
      hoursEl.textContent = String(hours).padStart(2, '0');
      minsEl.textContent = String(mins).padStart(2, '0');
      secsEl.textContent = String(secs).padStart(2, '0');
    };

    updateTimer();
    setInterval(updateTimer, 1000);
  }

  /* ---------------- 3. ATMOSPHERE / THEME SWITCHER ---------------- */
  setupAtmosphereSwitcher() {
    const themeBtn = document.getElementById('theme-toggle-btn');
    const themes = ['theme-sunset', 'theme-night', 'theme-storm', 'theme-day'];
    let themeIndex = 0;

    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        themeIndex = (themeIndex + 1) % themes.length;
        document.body.className = themes[themeIndex];
        if (window.gtaAudio) window.gtaAudio.playClick();
      });
    }

    // Audio mute button in HUD
    const muteBtn = document.getElementById('mute-toggle-btn');
    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        if (window.gtaAudio) {
          const isMuted = window.gtaAudio.toggleMute();
          muteBtn.classList.toggle('active', !isMuted);
          muteBtn.innerHTML = isMuted 
            ? `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>`
            : `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>`;
        }
      });
    }
  }

  /* ---------------- 4. TRAILER MODAL ---------------- */
  setupTrailerModal() {
    const openBtn = document.getElementById('open-trailer-btn');
    const heroCard = document.getElementById('hero-trailer-card');
    const modal = document.getElementById('trailer-modal');
    const closeBtn = document.getElementById('close-trailer-modal');
    const iframe = document.getElementById('trailer-iframe');

    const openModal = () => {
      if (!modal) return;
      modal.classList.add('active');
      if (iframe) {
        // Embed official GTA VI Trailer 1 with autoplay
        iframe.src = 'https://www.youtube-nocookie.com/embed/QdBZY2fkU-0?autoplay=1&rel=0&modestbranding=1';
      }
      if (window.gtaAudio) window.gtaAudio.playGunCock();
    };

    const closeModal = () => {
      if (!modal) return;
      modal.classList.remove('active');
      if (iframe) {
        iframe.src = '';
      }
      if (window.gtaAudio) window.gtaAudio.playClick();
    };

    if (openBtn) openBtn.addEventListener('click', openModal);
    if (heroCard) heroCard.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
        closeModal();
      }
    });
  }

  /* ---------------- 5. CHARACTERS SECTION ---------------- */
  setupCharacterDossier() {
    const tabButtons = document.querySelectorAll('.char-tab-btn');
    const charCards = document.querySelectorAll('.character-card');

    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const charId = btn.getAttribute('data-char');
        tabButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        charCards.forEach(card => {
          if (card.id === `card-${charId}`) {
            card.classList.add('active');
            // Animate stat bars inside the card
            card.querySelectorAll('.stat-bar-fill').forEach(fill => {
              const targetWidth = fill.getAttribute('data-pct') || '85%';
              fill.style.width = '0%';
              setTimeout(() => {
                fill.style.width = targetWidth;
              }, 50);
            });
          } else {
            card.classList.remove('active');
          }
        });

        if (window.gtaAudio) window.gtaAudio.playGunCock();
      });
    });

    // Trigger initial stat animations for active card
    const activeCard = document.querySelector('.character-card.active');
    if (activeCard) {
      activeCard.querySelectorAll('.stat-bar-fill').forEach(fill => {
        const targetWidth = fill.getAttribute('data-pct') || '85%';
        setTimeout(() => {
          fill.style.width = targetWidth;
        }, 300);
      });
    }

    // 3D Tilt Effect on mousemove over cards
    charCards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        const rotX = (y / (rect.height / 2)) * -6;
        const rotY = (x / (rect.width / 2)) * 6;
        card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.01, 1.01, 1.01)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      });
    });
  }

  /* ---------------- 6. VEHICLES SHOWCASE ---------------- */
  setupVehicles() {
    const tabs = document.querySelectorAll('.veh-tab-btn');
    const nameEl = document.getElementById('veh-name');
    const makerEl = document.getElementById('veh-maker');
    const classEl = document.getElementById('veh-class');
    const descEl = document.getElementById('veh-desc');
    const speedEl = document.getElementById('veh-speed-bar');
    const accelEl = document.getElementById('veh-accel-bar');
    const handEl = document.getElementById('veh-hand-bar');
    const armorEl = document.getElementById('veh-armor-bar');
    const priceEl = document.getElementById('veh-price');
    const imgEl = document.getElementById('veh-img');

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const vehKey = tab.getAttribute('data-veh');
        const data = VEHICLES_DATABASE[vehKey];
        if (!data) return;

        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        if (nameEl) nameEl.textContent = data.name;
        if (makerEl) makerEl.textContent = data.maker;
        if (classEl) classEl.textContent = data.class;
        if (descEl) descEl.textContent = data.desc;
        if (priceEl) priceEl.textContent = data.price;

        if (speedEl) speedEl.style.width = data.speed + '%';
        if (accelEl) accelEl.style.width = data.accel + '%';
        if (handEl) handEl.style.width = data.handling + '%';
        if (armorEl) armorEl.style.width = data.armor + '%';

        if (imgEl) {
          imgEl.style.opacity = '0.3';
          imgEl.onerror = () => {
            imgEl.onerror = null;
            imgEl.src = GTA6App.getFallbackImage(data.name);
            imgEl.style.opacity = '1';
          };
          imgEl.src = data.img;
          imgEl.onload = () => {
            imgEl.style.opacity = '1';
          };
        }

        if (window.gtaAudio) window.gtaAudio.playGunCock();
      });
    });
  }

  /* ---------------- 7. RADIO STATION PLAYER ---------------- */
  setupRadioUI() {
    const playBtn = document.getElementById('play-radio-btn');
    const stationBtns = document.querySelectorAll('.station-btn');
    const trackNow = document.getElementById('track-now-playing');
    const stationTitle = document.getElementById('current-station-title');
    const stationGenre = document.getElementById('current-station-genre');
    const volSlider = document.getElementById('radio-vol-slider');
    const vizBars = document.querySelectorAll('.viz-bar');

    const stationTrackMap = {
      'flash': { title: 'Flash FM', genre: '80S SYNTH-POP & RETRO DANCE', track: 'Hall & Oates - Out of Touch (Vice 2026 Mix)' },
      'fever': { title: 'Fever 105', genre: 'DISCO, FUNK & BOOGIE GROOVE', track: 'The Whispers - And the Beat Goes On' },
      'nightride': { title: 'Nightride Wave', genre: 'DARK RETROWAVE & SYNTH-CHILL', track: 'Kavinsky & The Weeknd - Nightcall Leonida' },
      'vrock': { title: 'V-Rock', genre: 'HARD ROCK, METAL & POWER RIFFS', track: 'Judas Priest - You\'ve Got Another Thing Comin\'' }
    };

    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (!window.gtaAudio) return;

        if (window.gtaAudio.isPlayingRadio) {
          window.gtaAudio.stopRadio();
          playBtn.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`;
          vizBars.forEach(b => b.classList.remove('active'));
        } else {
          window.gtaAudio.startRadio();
          playBtn.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`;
          vizBars.forEach(b => b.classList.add('active'));
        }
      });
    }

    stationBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const stationKey = btn.getAttribute('data-station');
        stationBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const info = stationTrackMap[stationKey];
        if (info) {
          if (stationTitle) stationTitle.textContent = info.title;
          if (stationGenre) stationGenre.textContent = info.genre;
          if (trackNow) trackNow.innerHTML = `ON AIR: <span>${info.track}</span>`;
        }

        if (window.gtaAudio) {
          window.gtaAudio.setStation(stationKey);
          if (!window.gtaAudio.isPlayingRadio) {
            window.gtaAudio.startRadio();
            if (playBtn) playBtn.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`;
            vizBars.forEach(b => b.classList.add('active'));
          }
        }
      });
    });

    if (volSlider) {
      volSlider.addEventListener('input', (e) => {
        if (window.gtaAudio) {
          window.gtaAudio.setVolume(parseFloat(e.target.value));
        }
      });
    }
  }

  /* ---------------- 8. PRE-ORDER & RECEIPT CHECKOUT ---------------- */
  setupPreorderPortal() {
    const modal = document.getElementById('preorder-modal');
    const openBtns = document.querySelectorAll('.preorder-open-btn');
    const closeBtn = document.getElementById('close-preorder-modal');
    const form = document.getElementById('preorder-form');
    const receiptBox = document.getElementById('receipt-container');
    const platformBtns = document.querySelectorAll('.preorder-platform-pill');

    const openModal = () => {
      if (modal) modal.classList.add('active');
      if (window.gtaAudio) window.gtaAudio.playGunCock();
    };

    const closeModal = () => {
      if (modal) modal.classList.remove('active');
      if (window.gtaAudio) window.gtaAudio.playClick();
    };

    openBtns.forEach(btn => btn.addEventListener('click', openModal));
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
        closeModal();
      }
    });

    // Platform pill selectors
    platformBtns.forEach(pill => {
      pill.addEventListener('click', () => {
        platformBtns.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        this.selectedPlatform = pill.getAttribute('data-platform') || 'ps5';
        if (window.gtaAudio) window.gtaAudio.playClick();
      });
    });

    // Form submission generates authentic digital order receipt
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const gamerTagInput = document.getElementById('preorder-gamertag');
        const gamerTag = (gamerTagInput && gamerTagInput.value.trim()) || 'ViceOutlaw2026';
        const editionSelect = document.getElementById('preorder-edition-select');
        const editionName = (editionSelect && editionSelect.options[editionSelect.selectedIndex].text) || 'Deluxe Vice Edition ($89.99)';

        const randomSerial = 'RSTAR-VI-' + Math.random().toString(36).substring(2, 7).toUpperCase() + '-' + Math.random().toString(36).substring(2, 7).toUpperCase();

        if (receiptBox) {
          receiptBox.innerHTML = `
            <div class="receipt-box">
              <div class="receipt-header">
                <h3 style="color: #ff2a85; font-size: 1.8rem; margin-bottom: 4px;">ORDER CONFIRMED</h3>
                <p style="font-size: 0.85rem; color: #00f0ff;">ROCKSTAR GAMES SOCIAL CLUB RESERVATION</p>
              </div>
              <div style="margin: 15px 0; font-size: 0.95rem; line-height: 1.8;">
                <div><strong>OPERATIVE:</strong> ${GTA6App.escapeHtml(gamerTag)}</div>
                <div><strong>EDITION:</strong> ${GTA6App.escapeHtml(editionName)}</div>
                <div><strong>PLATFORM:</strong> ${GTA6App.escapeHtml(this.selectedPlatform.toUpperCase())}</div>
                <div><strong>STATUS:</strong> ALLOCATED & DIGITALLY SECURED</div>
                <div><strong>EXPECTED LAUNCH:</strong> AUTUMN 2026</div>
              </div>
              <div class="receipt-code">${randomSerial}</div>
              <p style="font-size: 0.75rem; color: #a39eb8; text-align: center;">
                Save this key. Pre-load authorization and bonus Vice City In-Game Cash ($1,000,000) will be credited to your Social Club ID upon release.
              </p>
            </div>
          `;
          form.style.display = 'none';
        }

        if (window.gtaAudio) window.gtaAudio.playCash();

        // Trigger money rain celebration
        if (window.cheatEngine) {
          window.cheatEngine.cheatMoneyRain();
        }
      });
    }
  }

  /* ---------------- 9. MOBILE NAVIGATION ---------------- */
  setupNavigation() {
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const nav = document.getElementById('hud-nav');

    if (mobileBtn && nav) {
      mobileBtn.addEventListener('click', () => {
        nav.classList.toggle('open');
        if (window.gtaAudio) window.gtaAudio.playClick();
      });

      nav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          nav.classList.remove('open');
          if (window.gtaAudio) window.gtaAudio.playClick();
        });
      });
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.gtaApp = new GTA6App();
});
