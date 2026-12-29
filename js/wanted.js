/* ==========================================================================
   GRAND THEFT AUTO VI - WANTED LEVEL SYSTEM
   Interactive 5-star wanted HUD, sirens, helicopter spotlight, and SWAT strobe
   ========================================================================== */

class WantedSystem {
  constructor() {
    this.currentStars = 0;
    this.container = document.getElementById('wanted-container');
    this.stars = document.querySelectorAll('.star-icon');
    this.overlay = document.getElementById('wanted-overlay');
    this.searchlight = document.getElementById('heli-searchlight');
    this.init();
  }

  init() {
    if (!this.container) return;

    // Star click interaction
    this.stars.forEach((star, index) => {
      star.addEventListener('click', (e) => {
        e.stopPropagation();
        const targetStars = index + 1;
        if (this.currentStars === targetStars) {
          this.setStars(0); // click again to clear
        } else {
          this.setStars(targetStars);
        }
      });
    });

    // Clear wanted button if present
    const clearBtn = document.getElementById('clear-wanted-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => this.setStars(0));
    }
  }

  setStars(count) {
    this.currentStars = Math.max(0, Math.min(5, count));
    if (window.gtaAudio) {
      window.gtaAudio.playGunCock();
    }

    // Update star UI
    this.stars.forEach((star, i) => {
      if (i < this.currentStars) {
        star.classList.add('active');
        if (this.currentStars >= 4) {
          star.classList.add('flashing');
        } else {
          star.classList.remove('flashing');
        }
      } else {
        star.classList.remove('active', 'flashing');
      }
    });

    this.updateEffects();
  }

  increaseStars() {
    if (this.currentStars < 5) {
      this.setStars(this.currentStars + 1);
    }
  }

  clearStars() {
    this.setStars(0);
  }

  updateEffects() {
    if (!this.overlay) return;

    if (this.currentStars === 0) {
      this.overlay.classList.remove('active');
      if (this.searchlight) this.searchlight.style.display = 'none';
      if (window.gtaAudio) window.gtaAudio.stopSirens();
      document.body.classList.remove('shake-screen');
    } else if (this.currentStars < 3) {
      // 1-2 Stars: Alert active, faint sirens
      this.overlay.classList.remove('active');
      if (this.searchlight) this.searchlight.style.display = 'none';
      if (window.gtaAudio) window.gtaAudio.startSirens();
    } else if (this.currentStars < 5) {
      // 3-4 Stars: Helicopter spotlight
      this.overlay.classList.remove('active');
      if (this.searchlight) this.searchlight.style.display = 'block';
      if (window.gtaAudio) window.gtaAudio.startSirens();
    } else {
      // 5 Stars: Full SWAT strobe + helicopter + screen shake
      this.overlay.classList.add('active');
      if (this.searchlight) this.searchlight.style.display = 'block';
      if (window.gtaAudio) window.gtaAudio.startSirens();
      document.body.classList.add('shake-screen');
      setTimeout(() => {
        document.body.classList.remove('shake-screen');
      }, 600);
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.wantedSystem = new WantedSystem();
});
