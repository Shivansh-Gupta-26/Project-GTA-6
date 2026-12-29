/* ==========================================================================
   GRAND THEFT AUTO VI - AUDIO ENGINE
   Web Audio API Procedural Synthesizer for Radio Stations and UI SFX
   Zero external asset dependencies required - 100% reliable & interactive.
   ========================================================================== */

class GTAAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isMuted = false;
    this.isPlayingRadio = false;
    this.currentStation = 'flash';
    this.radioInterval = null;
    this.radioTempo = 115;
    this.stepIndex = 0;
    this.volume = 0.6;
    this.sirenNodes = null;
  }

  init() {
    if (this.ctx) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.ctx = new AudioContext();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);
  }

  resumeContext() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setVolume(val) {
    if (!Number.isFinite(val)) return;
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
    }
    return this.isMuted;
  }

  /* ---------------- UI SOUND EFFECTS ---------------- */

  playClick() {
    this.resumeContext();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.04);
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }

  playGunCock() {
    this.resumeContext();
    // Metallic double-click
    [0, 0.09].forEach((delay, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(idx === 0 ? 1200 : 900, this.ctx.currentTime + delay);
      osc.frequency.exponentialRampToValueAtTime(200, this.ctx.currentTime + delay + 0.06);
      gain.gain.setValueAtTime(0.3, this.ctx.currentTime + delay);
      gain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + delay + 0.06);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(this.ctx.currentTime + delay);
      osc.stop(this.ctx.currentTime + delay + 0.07);
    });
  }

  playCash() {
    this.resumeContext();
    // Cash chime (E6 -> G#6 -> B6)
    const notes = [1318.51, 1661.22, 1975.53];
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime + i * 0.06);
      gain.gain.setValueAtTime(0.25, this.ctx.currentTime + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + i * 0.06 + 0.25);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(this.ctx.currentTime + i * 0.06);
      osc.stop(this.ctx.currentTime + i * 0.06 + 0.3);
    });
  }

  playExplosion() {
    this.resumeContext();
    // Filtered noise buffer
    const bufferSize = this.ctx.sampleRate * 0.8;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(50, this.ctx.currentTime + 0.75);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.6, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.78);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noise.start();
    noise.stop(this.ctx.currentTime + 0.8);
  }

  playHeal() {
    this.resumeContext();
    const chords = [523.25, 659.25, 783.99, 1046.50]; // C Major
    chords.forEach(freq => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.8);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.85);
    });
  }

  /* ---------------- SIREN SYSTEM (WANTED LEVEL) ---------------- */

  startSirens() {
    if (this.sirenNodes) return;
    this.resumeContext();
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const sirenGain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(750, this.ctx.currentTime);

    // LFO frequency modulation (European / American dual-tone wail)
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(1.2, this.ctx.currentTime);

    lfoGain.gain.setValueAtTime(250, this.ctx.currentTime);
    lfo.connect(osc.frequency);

    sirenGain.gain.setValueAtTime(0.08, this.ctx.currentTime);

    osc.connect(sirenGain);
    sirenGain.connect(this.masterGain);

    osc.start();
    lfo.start();

    this.sirenNodes = { osc, lfo, sirenGain };
  }

  stopSirens() {
    if (this.sirenNodes) {
      try {
        this.sirenNodes.osc.stop();
        this.sirenNodes.lfo.stop();
      } catch (e) {}
      this.sirenNodes = null;
    }
  }

  /* ---------------- PROCEDURAL RETRO RADIO SYNTH ---------------- */

  setStation(stationKey) {
    this.currentStation = stationKey;
    if (this.isPlayingRadio) {
      this.stepIndex = 0;
    }
  }

  startRadio() {
    this.resumeContext();
    this.isPlayingRadio = true;
    if (this.radioInterval) clearInterval(this.radioInterval);

    // Sequencer clock
    const intervalMs = (60 / this.radioTempo / 4) * 1000;
    this.radioInterval = setInterval(() => {
      this.playRadioStep();
    }, intervalMs);
  }

  stopRadio() {
    this.isPlayingRadio = false;
    if (this.radioInterval) {
      clearInterval(this.radioInterval);
      this.radioInterval = null;
    }
  }

  playRadioStep() {
    if (!this.ctx || this.isMuted) return;

    // Station sound profiles
    if (this.currentStation === 'flash') {
      // 80s Upbeat Synth-Pop (Flash FM)
      const bassNotes = [130.81, 130.81, 164.81, 174.61]; // C3, E3, F3
      const arpNotes = [523.25, 659.25, 783.99, 987.77, 1046.5];
      
      // Kick on 0, 4, 8, 12
      if (this.stepIndex % 4 === 0) {
        this.triggerKick();
      }
      // Hihat on 2, 6, 10, 14
      if (this.stepIndex % 2 === 1) {
        this.triggerHiHat();
      }
      // Synth Bass
      if (this.stepIndex % 2 === 0) {
        const bassNote = bassNotes[Math.floor(this.stepIndex / 4) % bassNotes.length];
        this.triggerSynth(bassNote, 'sawtooth', 0.1, 0.12);
      }
      // Arpeggio Lead
      const leadNote = arpNotes[(this.stepIndex * 2) % arpNotes.length];
      this.triggerSynth(leadNote, 'square', 0.04, 0.08);

    } else if (this.currentStation === 'fever') {
      // Funk / Disco Vibes (Fever 105)
      const funkBass = [98.00, 116.54, 130.81, 146.83];
      if (this.stepIndex % 4 === 0) this.triggerKick();
      if (this.stepIndex % 4 === 2) this.triggerSnare();
      if (this.stepIndex % 2 === 0) {
        const note = funkBass[Math.floor(this.stepIndex / 2) % funkBass.length];
        this.triggerSynth(note, 'triangle', 0.12, 0.15);
      }

    } else if (this.currentStation === 'nightride') {
      // Moody Dark Retrowave (Nightride FM)
      const moodyPads = [220.00, 261.63, 329.63]; // Am
      if (this.stepIndex % 8 === 0) {
        this.triggerKick();
        moodyPads.forEach(f => this.triggerSynth(f, 'sawtooth', 0.04, 0.45));
      }
      if (this.stepIndex % 4 === 2) {
        this.triggerSnare();
      }
      // Chilling 16th arp
      const arp = [440, 523, 659, 880];
      this.triggerSynth(arp[this.stepIndex % arp.length], 'sine', 0.04, 0.09);

    } else if (this.currentStation === 'vrock') {
      // Heavy Sawtooth Rock Riffs (V-Rock)
      if (this.stepIndex % 4 === 0) this.triggerKick();
      if (this.stepIndex % 4 === 2) this.triggerSnare();
      const rockRiff = [110, 110, 130.81, 146.83, 164.81];
      const note = rockRiff[this.stepIndex % rockRiff.length];
      this.triggerSynth(note, 'sawtooth', 0.08, 0.12, true);
    }

    this.stepIndex = (this.stepIndex + 1) % 16;
  }

  triggerKick() {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.frequency.setValueAtTime(140, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(35, this.ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.35, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.09);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }

  triggerSnare() {
    const noise = this.ctx.createBufferSource();
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.05, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1000;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start();
  }

  triggerHiHat() {
    const noise = this.ctx.createBufferSource();
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.02, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 6000;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.02);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start();
  }

  triggerSynth(freq, type = 'sawtooth', vol = 0.08, duration = 0.1, distortion = false) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start();
    osc.stop(this.ctx.currentTime + duration + 0.02);
  }
}

// Export singleton instance
window.gtaAudio = new GTAAudioEngine();
