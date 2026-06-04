/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export class SoundManager {
  private static ctx: AudioContext | null = null;
  private static enabled: boolean = true; // Enabled by default, init on first user interaction

  static init() {
    try {
      if (!this.ctx) {
        this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }
    } catch (e) {
      console.warn("AudioContext not supported or failed to initialize", e);
    }
  }

  static toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.init();
      this.playBeep(880, "sine", 0.1, 0.05); // feedback for turning on
    }
    return this.enabled;
  }

  static isEnabled() {
    return this.enabled;
  }

  static playBeep(freq = 440, type: OscillatorType = "sine", duration = 0.1, vol = 0.05) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      
      gainNode.gain.setValueAtTime(vol, this.ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio playback failed", e);
    }
  }

  static playClick() {
    this.playBeep(600, "square", 0.05, 0.1);
  }

  static playHover() {
    this.playBeep(400, "sine", 0.03, 0.05);
  }

  static playSelect() {
    this.playBeep(1200, "triangle", 0.1, 0.15);
  }

  static playError() {
    this.playBeep(150, "sawtooth", 0.2, 0.2);
  }
}
