"use strict";

// El modo privado y algunos navegadores pueden denegar el almacenamiento file://.
function preference(key, fallback) {
  try { return localStorage.getItem("postal." + key) ?? fallback; }
  catch { return fallback; }
}
function remember(key, value) {
  try { localStorage.setItem("postal." + key, value); } catch { /* Solo esta sesión. */ }
}

// Una instancia por archivo. HTMLAudioElement también funciona al abrir index.html
// directamente. No se descarga ni se sintetiza ninguna pista adicional.
class AudioManager {
  constructor() {
    this.enabled = preference("sound", "off") === "on";
    this.inCard = false;
    this.music = this.track("audio/navidad-8bit.mp3", 0);
    this.music.loop = true;
    this.voices = {
      cat: this.track("audio/miau.mp3", .75),
      dog: this.track("audio/wof.mp3", .65)
    };
    this.effects = Object.values(this.voices);
    this.tracks = [this.music, ...this.effects];
    this.paused = new Set();
    this.fade = 0;
    this.duck = 0;
    this.last = 0;
    $("sound").setAttribute("aria-pressed", String(this.enabled));
  }

  track(url, volume) {
    const track = new Audio();
    track.preload = "metadata";
    track.volume = volume;
    track.src = url;
    return track;
  }

  play(track) {
    if (!this.enabled || document.hidden || track.error) return;
    // Una pista ausente o una restricción de reproducción no detienen el dibujo.
    track.play().catch(() => {});
  }

  stop(track) {
    track.pause();
    this.paused.delete(track);
    if (track.readyState) track.currentTime = 0;
  }

  open() {
    this.inCard = true;
    this.last = performance.now();
    if (this.enabled && this.music.paused) this.play(this.music);
  }

  toggle() {
    this.enabled = !this.enabled;
    remember("sound", this.enabled ? "on" : "off");
    $("sound").setAttribute("aria-pressed", String(this.enabled));
    if (!this.enabled) {
      this.paused.clear();
      this.quiet();
      this.music.pause();
      this.music.volume = this.fade = this.duck = 0;
    } else if (this.inCard) this.open();
  }

  speak(kind) {
    const clip = this.voices[kind];
    if (!this.inCard || !this.enabled || !clip.paused || this.paused.has(clip)) return;
    this.play(clip);
  }

  quiet() {
    this.effects.forEach(track => this.stop(track));
  }

  close() {
    this.inCard = false;
    this.paused.clear();
    this.quiet();
    if (this.music.paused) this.stop(this.music);
  }

  visibility(hidden) {
    if (hidden) {
      for (const track of this.tracks) {
        if (!track.paused && !track.ended) {
          this.paused.add(track);
          track.pause();
        }
      }
    } else {
      this.last = performance.now();
      if (this.enabled) for (const track of this.paused) this.play(track);
      this.paused.clear();
    }
  }

  // Las rampas se integran en el único reloj de la página. El bucle nativo
  // conserva una sola pista, con una envolvente corta en la unión de sus extremos.
  tick(now) {
    const m = this.music;
    const dt = clamp((now - this.last) / 1000);
    this.last = now;
    if (!this.enabled || m.paused) return;
    this.fade = clamp(this.fade + (this.inCard ? dt / 1.5 : -dt / .65));
    if (!this.inCard && !this.fade) { this.stop(m); m.volume = 0; return; }
    const talking = this.effects.some(track => !track.paused && !track.ended);
    this.duck = clamp(this.duck + (talking ? dt / .15 : -dt / .6));
    const seam = Number.isFinite(m.duration) ? Math.min(m.currentTime, m.duration - m.currentTime) : 1;
    m.volume = (.2 - .13 * ease(this.duck)) * ease(this.fade) * span(seam, 0, .16);
  }
}
