type SoundKind = 'navigate' | 'confirm' | 'back' | 'toggle';

interface Tone {
  frequency: number;
  duration: number;
  gain: number;
  slideTo?: number;
}

const TONES: Record<SoundKind, Tone> = {
  navigate: { frequency: 520, duration: 0.055, gain: 0.05, slideTo: 620 },
  confirm: { frequency: 740, duration: 0.11, gain: 0.07, slideTo: 980 },
  back: { frequency: 420, duration: 0.09, gain: 0.055, slideTo: 300 },
  toggle: { frequency: 640, duration: 0.13, gain: 0.065, slideTo: 860 },
};

class SoundEngine {
  private enabled = true;
  private volume = 0.5;
  private context: AudioContext | null = null;

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  setVolume(volume: number): void {
    this.volume = Math.min(1, Math.max(0, volume));
  }

  play(kind: SoundKind): void {
    if (!this.enabled || this.volume <= 0 || typeof window === 'undefined') return;

    try {
      if (!this.context) {
        const AudioCtor =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtor) return;
        this.context = new AudioCtor();
      }

      const context = this.context;
      if (context.state === 'suspended') {
        context.resume().catch(() => undefined);
      }

      const tone = TONES[kind];
      const now = context.currentTime;
      const oscillator = context.createOscillator();
      const gainNode = context.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(tone.frequency, now);
      if (tone.slideTo) {
        oscillator.frequency.exponentialRampToValueAtTime(
          tone.slideTo,
          now + tone.duration,
        );
      }

      const peak = Math.max(0.0001, tone.gain * this.volume);
      gainNode.gain.setValueAtTime(0.0001, now);
      gainNode.gain.exponentialRampToValueAtTime(peak, now + 0.012);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + tone.duration);

      oscillator.connect(gainNode);
      gainNode.connect(context.destination);
      oscillator.start(now);
      oscillator.stop(now + tone.duration + 0.02);
    } catch {
      // Sem áudio disponível: ignora.
    }
  }
}

export const soundEngine = new SoundEngine();
