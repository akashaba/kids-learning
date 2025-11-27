import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserProgress {
  lettersCompleted: string[];
  numbersCompleted: number[];
  phonicsCompleted: string[];
  wordsCompleted: string[];
  totalStars: number;
  currentLevel: number;
  lastPlayedDate: string;
  totalPlayTimeMinutes: number;
  unlockedBadges: string[];
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  parentalPin: string | null;
  childName: string | null;
}

class StorageService {
  private readonly PROGRESS_KEY = '@kids_learning:progress';
  private readonly SETTINGS_KEY = '@kids_learning:settings';

  // Get user progress
  async getProgress(): Promise<UserProgress> {
    try {
      const data = await AsyncStorage.getItem(this.PROGRESS_KEY);
      if (data) {
        return JSON.parse(data);
      }
    } catch (error) {
      console.error('Failed to load progress:', error);
    }

    // Return default progress
    return {
      lettersCompleted: [],
      numbersCompleted: [],
      phonicsCompleted: [],
      wordsCompleted: [],
      totalStars: 0,
      currentLevel: 1,
      lastPlayedDate: new Date().toISOString(),
      totalPlayTimeMinutes: 0,
      unlockedBadges: [],
    };
  }

  // Save user progress
  async saveProgress(progress: Partial<UserProgress>): Promise<void> {
    try {
      const currentProgress = await this.getProgress();
      const updatedProgress = {
        ...currentProgress,
        ...progress,
        lastPlayedDate: new Date().toISOString(),
      };
      await AsyncStorage.setItem(
        this.PROGRESS_KEY,
        JSON.stringify(updatedProgress)
      );
    } catch (error) {
      console.error('Failed to save progress:', error);
    }
  }

  // Mark letter as completed
  async completeLesson(type: keyof Pick<UserProgress, 'lettersCompleted' | 'numbersCompleted' | 'phonicsCompleted' | 'wordsCompleted'>, item: string | number): Promise<void> {
    const progress = await this.getProgress();
    const completedArray = progress[type] as any[];
    
    if (!completedArray.includes(item)) {
      completedArray.push(item);
      await this.saveProgress({ [type]: completedArray });
    }
  }

  // Add stars
  async addStars(stars: number): Promise<void> {
    const progress = await this.getProgress();
    await this.saveProgress({ totalStars: progress.totalStars + stars });
  }

  // Get settings
  async getSettings(): Promise<GameSettings> {
    try {
      const data = await AsyncStorage.getItem(this.SETTINGS_KEY);
      if (data) {
        return JSON.parse(data);
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }

    // Return default settings
    return {
      soundEnabled: true,
      musicEnabled: true,
      parentalPin: null,
      childName: null,
    };
  }

  // Save settings
  async saveSettings(settings: Partial<GameSettings>): Promise<void> {
    try {
      const currentSettings = await this.getSettings();
      const updatedSettings = { ...currentSettings, ...settings };
      await AsyncStorage.setItem(
        this.SETTINGS_KEY,
        JSON.stringify(updatedSettings)
      );
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  }

  // Verify parental PIN
  async verifyParentalPin(pin: string): Promise<boolean> {
    const settings = await this.getSettings();
    return settings.parentalPin === pin;
  }

  // Set parental PIN
  async setParentalPin(pin: string): Promise<void> {
    await this.saveSettings({ parentalPin: pin });
  }

  // Track play time
  async addPlayTime(minutes: number): Promise<void> {
    const progress = await this.getProgress();
    await this.saveProgress({
      totalPlayTimeMinutes: progress.totalPlayTimeMinutes + minutes,
    });
  }

  // Clear all data (for testing or reset)
  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([this.PROGRESS_KEY, this.SETTINGS_KEY]);
    } catch (error) {
      console.error('Failed to clear data:', error);
    }
  }

  // Reset progress to initial state
  async resetProgress(): Promise<void> {
    try {
      const initialProgress: UserProgress = {
        currentLevel: 1,
        totalStars: 0,
        lettersCompleted: [],
        numbersCompleted: [],
        phonicsCompleted: [],
        wordsCompleted: [],
        lastPlayedDate: new Date().toISOString(),
        totalPlayTimeMinutes: 0,
        unlockedBadges: [],
      };
      await AsyncStorage.setItem(
        this.PROGRESS_KEY,
        JSON.stringify(initialProgress)
      );
    } catch (error) {
      console.error('Failed to reset progress:', error);
    }
  }
}

export const storageService = new StorageService();
