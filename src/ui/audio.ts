export type AudioFeedback = 'harvest' | 'buy' | 'reward' | 'stage';

class PresentationAudio {
  private context: AudioContext | null = null;
  private soundEnabled = true;
  private musicEnabled = false;
  private musicTimer: number | null = null;
  private musicStep = 0;

  setSoundEnabled(enabled: boolean): void {
    this.soundEnabled = enabled;
  }

  setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (enabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  play(feedback: AudioFeedback): void {
    if (!this.soundEnabled) return;
    const context = this.getContext();
    if (!context) return;
    const frequencies: Record<AudioFeedback, number[]> = {
      harvest: [420],
      buy: [520, 660],
      reward: [660, 880, 1040],
      stage: [440, 660, 880],
    };
    frequencies[feedback].forEach((frequency, index) => {
      this.tone(frequency, 0.08, index * 0.09);
    });
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioContextConstructor =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextConstructor) return null;
    if (!this.context) this.context = new AudioContextConstructor();
    if (this.context.state === 'suspended') void this.context.resume();
    return this.context;
  }

  private tone(frequency: number, duration: number, delay = 0): void {
    const context = this.getContext();
    if (!context) return;
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.08, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  private startMusic(): void {
    if (this.musicTimer !== null) return;
    const context = this.getContext();
    if (!context) return;
    const melody = [220, 261.63, 329.63, 261.63, 196, 246.94, 293.66, 246.94];
    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled) return;
      this.tone(melody[this.musicStep % melody.length], 0.34);
      this.musicStep += 1;
    }, 650);
  }

  private stopMusic(): void {
    if (this.musicTimer === null) return;
    window.clearInterval(this.musicTimer);
    this.musicTimer = null;
  }
}

export const presentationAudio = new PresentationAudio();
