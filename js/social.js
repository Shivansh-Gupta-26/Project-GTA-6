/* ==========================================================================
   GRAND THEFT AUTO VI - "VICEGRAM" & WEAZEL NEWS ENGINE
   Simulated in-game social media live stream, comments stream, and news desk
   ========================================================================== */

const RANDOM_COMMENTS = [
  { user: '@vice_drifter99', text: 'Bro that airboat chase in the swamp was insane 🔥' },
  { user: '@mud_girl_kelly', text: 'Kelly County mud tracks open tonight yall!! 🚜' },
  { user: '@leonida_daily', text: 'Watch out for gators crossing Ocean Drive again smh' },
  { user: '@downtown_lucia', text: 'The vault at Banco Leonida is guarded by clowns lol' },
  { user: '@vice_crypto_king', text: 'Buy Bleeter stock before the next heist! 🚀' },
  { user: '@cheetah_rider', text: 'Just saw a pink Grotti hitting 190mph on the bridge' },
  { user: '@weazel_inside', text: 'BREAKING: Armed robbery suspects spotted near Vice Beach' },
  { user: '@keys_fisherman', text: 'Coast Guard helicopters everywhere today 👀' },
  { user: '@neon_dreams_fl', text: 'Nothing beats sunset on Ocean Drive with Flash FM blasting' },
  { user: '@swamp_beast', text: 'Someone wrestled a 14ft gator at the gas station again' }
];

class VicegramSocial {
  constructor() {
    this.streamContainer = document.getElementById('live-comments-stream');
    this.commentInput = document.getElementById('social-comment-input');
    this.likeBtn = document.getElementById('social-like-btn');
    this.likeCounter = document.getElementById('social-likes-num');
    this.viewersCount = document.getElementById('live-viewers-count');
    this.phoneScreen = document.getElementById('phone-screen');
    
    this.likes = 42890;
    this.viewers = 148520;
    this.commentInterval = null;

    this.init();
  }

  init() {
    // Likes handler
    if (this.likeBtn) {
      this.likeBtn.addEventListener('click', () => {
        this.addLike();
      });
    }

    // Custom comment submission
    if (this.commentInput) {
      this.commentInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const text = this.commentInput.value.trim();
          if (text) {
            this.pushComment('@You (Vice Resident)', text);
            this.commentInput.value = '';
            if (window.gtaAudio) window.gtaAudio.playClick();
          }
        }
      });
    }

    // Auto-stream incoming comments
    this.commentInterval = setInterval(() => {
      const sample = RANDOM_COMMENTS[Math.floor(Math.random() * RANDOM_COMMENTS.length)];
      this.pushComment(sample.user, sample.text);
      this.updateViewers();
    }, 3200);
  }

  pushComment(username, message) {
    if (!this.streamContainer) return;

    const bubble = document.createElement('div');
    bubble.className = 'comment-bubble';
    bubble.innerHTML = `<span class="comment-user">${username}:</span> <span class="comment-text">${message}</span>`;
    
    this.streamContainer.appendChild(bubble);

    // Keep only last 6 comments
    while (this.streamContainer.children.length > 6) {
      this.streamContainer.removeChild(this.streamContainer.firstChild);
    }
  }

  addLike() {
    this.likes++;
    if (this.likeCounter) {
      this.likeCounter.textContent = (this.likes / 1000).toFixed(1) + 'k';
    }

    if (window.gtaAudio) window.gtaAudio.playClick();

    // Spawn floating heart
    if (this.phoneScreen) {
      const heart = document.createElement('div');
      heart.className = 'floating-heart';
      heart.textContent = '💖';
      heart.style.left = (Math.random() * 60 + 20) + '%';
      heart.style.bottom = '80px';
      this.phoneScreen.appendChild(heart);

      setTimeout(() => heart.remove(), 1200);
    }
  }

  updateViewers() {
    if (!this.viewersCount) return;
    const delta = Math.floor(Math.random() * 40) - 18;
    this.viewers = Math.max(120000, this.viewers + delta);
    this.viewersCount.textContent = (this.viewers / 1000).toFixed(1) + 'k watching';
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.vicegramSocial = new VicegramSocial();
});
