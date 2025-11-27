import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import { AUDIO } from '../constants/gameConfig';

class AudioService {
  private sounds: Map<string, Audio.Sound> = new Map();
  private musicSound: Audio.Sound | null = null;
  private isMuted = false;

  async initialize() {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      });
    } catch (error) {
      console.error('Failed to initialize audio:', error);
    }
  }

  // Play sound effect
  async playSound(soundName: string, soundFile: any) {
    if (this.isMuted) return;

    try {
      // Check if sound is already loaded
      if (!this.sounds.has(soundName)) {
        const { sound } = await Audio.Sound.createAsync(soundFile);
        this.sounds.set(soundName, sound);
      }

      const sound = this.sounds.get(soundName);
      if (sound) {
        await sound.setPositionAsync(0);
        await sound.setVolumeAsync(AUDIO.effectsVolume);
        await sound.playAsync();
      }
    } catch (error) {
      console.error(`Failed to play sound ${soundName}:`, error);
    }
  }

  // Play background music
  async playMusic(musicFile: any, loop = true) {
    if (this.isMuted) return;

    try {
      if (this.musicSound) {
        await this.musicSound.stopAsync();
        await this.musicSound.unloadAsync();
      }

      const { sound } = await Audio.Sound.createAsync(musicFile, {
        isLooping: loop,
        volume: AUDIO.musicVolume,
      });

      this.musicSound = sound;
      await sound.playAsync();
    } catch (error) {
      console.error('Failed to play music:', error);
    }
  }

  // Stop background music
  async stopMusic() {
    if (this.musicSound) {
      try {
        await this.musicSound.stopAsync();
      } catch (error) {
        console.error('Failed to stop music:', error);
      }
    }
  }

  // Text-to-Speech for letters, numbers, and words
  async speak(text: string, options?: { pitch?: number; rate?: number }) {
    if (this.isMuted) return;

    try {
      const speaking = await Speech.isSpeakingAsync();
      if (speaking) {
        await Speech.stop();
      }

      await Speech.speak(text, {
        language: 'en-US',
        pitch: options?.pitch || AUDIO.speechPitch,
        rate: options?.rate || AUDIO.speechRate,
        onDone: () => {},
        onError: (error) => console.error('Speech error:', error),
      });
    } catch (error) {
      console.error('Failed to speak:', error);
    }
  }

  // Pronounce letter with phonics
  async pronounceLetter(letter: string) {
    await this.speak(letter, { pitch: 2.0, rate: 0.35 });
  }

  // Pronounce number
  async pronounceNumber(number: number) {
    await this.speak(number.toString(), { pitch: 2.0, rate: 0.35 });
  }

  // Pronounce word
  async pronounceWord(word: string) {
    await this.speak(word, { pitch: 2.0, rate: 0.35 });
  }

  // Play celebration sound
  async playCelebration() {
    const phrases = [
      'Yay! You did it!',
      'Super job!',
      'You\'re amazing!',
      'Wow! Great work!',
      'Fantastic!'
    ];
    const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
    await this.speak(randomPhrase, { pitch: 2.0, rate: 0.35 });
  }

  // Play encouragement
  async playEncouragement() {
    const phrases = [
      'Try again! You can do it!',
      'Keep going!',
      'Almost there!',
      "That's okay, let's try again!",
      'Good try!',
      'You\'re learning!'
    ];
    const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
    await this.speak(randomPhrase, { pitch: 2.0, rate: 0.35 });
  }

  // Play success sound
  async playSuccess() {
    const phrases = [
      'Perfect!',
      'Excellent!',
      'Great job!',
      'Well done!',
      'Amazing!'
    ];
    const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
    await this.speak(randomPhrase, { pitch: 2.0, rate: 0.35 });
  }

  // Mute/Unmute
  setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted && this.musicSound) {
      this.musicSound.setVolumeAsync(0);
    } else if (this.musicSound) {
      this.musicSound.setVolumeAsync(AUDIO.musicVolume);
    }
  }

  // Cleanup
  async cleanup() {
    try {
      // Stop and unload all sounds
      for (const [_, sound] of this.sounds) {
        await sound.stopAsync();
        await sound.unloadAsync();
      }
      this.sounds.clear();

      if (this.musicSound) {
        await this.musicSound.stopAsync();
        await this.musicSound.unloadAsync();
        this.musicSound = null;
      }
    } catch (error) {
      console.error('Failed to cleanup audio:', error);
    }
  }
}

export const audioService = new AudioService();

// Export bound functions to preserve 'this' context
export const speak = audioService.speak.bind(audioService);
export const pronounceLetter = audioService.pronounceLetter.bind(audioService);
export const pronounceNumber = audioService.pronounceNumber.bind(audioService);
export const pronounceWord = audioService.pronounceWord.bind(audioService);
export const playCelebration = audioService.playCelebration.bind(audioService);
export const playEncouragement = audioService.playEncouragement.bind(audioService);
export const playSuccess = audioService.playSuccess.bind(audioService);
export const playMusic = audioService.playMusic.bind(audioService);
export const stopMusic = audioService.stopMusic.bind(audioService);
export const setMuted = audioService.setMuted.bind(audioService);
