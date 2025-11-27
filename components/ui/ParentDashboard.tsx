import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  Dimensions,
} from 'react-native';
import { Colors } from '../../constants/colors';
import { storageService, UserProgress } from '../../services/storageService';
import { ProgressBar } from './ProgressBar';

const { width } = Dimensions.get('window');
const DEFAULT_PIN = '1234'; // Default PIN - parents should change this

interface ParentDashboardProps {
  onClose: () => void;
}

export function ParentDashboard({ onClose }: ParentDashboardProps) {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [progress, setProgress] = useState<UserProgress | null>(null);

  useEffect(() => {
    if (isUnlocked) {
      loadProgress();
    }
  }, [isUnlocked]);

  const loadProgress = async () => {
    const userProgress = await storageService.getProgress();
    setProgress(userProgress);
  };

  const handlePinSubmit = () => {
    if (pin === DEFAULT_PIN) {
      setIsUnlocked(true);
      setError('');
    } else {
      setError('Incorrect PIN. Default PIN is 1234');
      setPin('');
    }
  };

  const handleResetProgress = async () => {
    if (confirm('Are you sure you want to reset all progress?')) {
      await storageService.resetProgress();
      await loadProgress();
    }
  };

  if (!isUnlocked) {
    return (
      <View style={styles.container}>
        <View style={styles.lockScreen}>
          <Text style={styles.lockTitle}>Parent Dashboard 👨‍👩‍👧</Text>
          <Text style={styles.lockSubtitle}>Enter PIN to access</Text>

          <TextInput
            style={styles.pinInput}
            value={pin}
            onChangeText={setPin}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={4}
            placeholder="Enter PIN"
            placeholderTextColor={Colors.textLight}
            onSubmitEditing={handlePinSubmit}
          />

          {error && <Text style={styles.errorText}>{error}</Text>}

          <Pressable onPress={handlePinSubmit} style={styles.unlockButton}>
            <Text style={styles.unlockButtonText}>Unlock</Text>
          </Pressable>

          <Pressable onPress={onClose} style={styles.cancelButton}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </Pressable>

          <Text style={styles.hintText}>Default PIN: 1234</Text>
        </View>
      </View>
    );
  }

  if (!progress) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  const totalLessons = 26 + 20 + 26 + 24; // letters + numbers + phonics + words
  const completedLessons =
    progress.lettersCompleted.length +
    progress.numbersCompleted.length +
    progress.phonicsCompleted.length +
    progress.wordsCompleted.length;
  const completionRate = Math.round((completedLessons / totalLessons) * 100);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Parent Dashboard 👨‍👩‍👧</Text>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeText}>✕</Text>
          </Pressable>
        </View>

        {/* Overall Progress */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overall Progress</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{progress.totalStars}</Text>
              <Text style={styles.statLabel}>Total Stars ⭐</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{progress.currentLevel}</Text>
              <Text style={styles.statLabel}>Level 🎯</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{completionRate}%</Text>
              <Text style={styles.statLabel}>Complete 📊</Text>
            </View>
          </View>
        </View>

        {/* Module Progress */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Module Progress</Text>

          <View style={styles.moduleProgress}>
            <View style={styles.moduleRow}>
              <Text style={styles.moduleLabel}>Letters 🔤</Text>
              <Text style={styles.moduleCount}>
                {progress.lettersCompleted.length} / 26
              </Text>
            </View>
            <ProgressBar
              progress={progress.lettersCompleted.length / 26}
              color={Colors.letters}
            />
          </View>

          <View style={styles.moduleProgress}>
            <View style={styles.moduleRow}>
              <Text style={styles.moduleLabel}>Numbers 🔢</Text>
              <Text style={styles.moduleCount}>
                {progress.numbersCompleted.length} / 20
              </Text>
            </View>
            <ProgressBar
              progress={progress.numbersCompleted.length / 20}
              color={Colors.numbers}
            />
          </View>

          <View style={styles.moduleProgress}>
            <View style={styles.moduleRow}>
              <Text style={styles.moduleLabel}>Phonics 🎵</Text>
              <Text style={styles.moduleCount}>
                {progress.phonicsCompleted.length} / 26
              </Text>
            </View>
            <ProgressBar
              progress={progress.phonicsCompleted.length / 26}
              color={Colors.phonics}
            />
          </View>

          <View style={styles.moduleProgress}>
            <View style={styles.moduleRow}>
              <Text style={styles.moduleLabel}>Words 📖</Text>
              <Text style={styles.moduleCount}>
                {progress.wordsCompleted.length} / 24
              </Text>
            </View>
            <ProgressBar
              progress={progress.wordsCompleted.length / 24}
              color={Colors.words}
            />
          </View>
        </View>

        {/* Learning Insights */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Learning Insights</Text>
          <View style={styles.insightCard}>
            <Text style={styles.insightText}>
              🎉 Your child has completed {completedLessons} out of{' '}
              {totalLessons} lessons!
            </Text>
            {completionRate >= 75 && (
              <Text style={styles.insightText}>
                🌟 Excellent progress! Keep up the great work!
              </Text>
            )}
            {completionRate >= 50 && completionRate < 75 && (
              <Text style={styles.insightText}>
                💪 Great job! More than halfway there!
              </Text>
            )}
            {completionRate < 50 && (
              <Text style={styles.insightText}>
                📚 Just getting started! Encourage daily practice!
              </Text>
            )}
          </View>
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          
          <Pressable onPress={handleResetProgress} style={styles.resetButton}>
            <Text style={styles.resetButtonText}>🔄 Reset Progress</Text>
          </Pressable>

          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>Tips for Parents:</Text>
            <Text style={styles.infoText}>
              • Practice for 10-15 minutes daily{'\n'}
              • Celebrate small victories{'\n'}
              • Mix different modules to keep it fun{'\n'}
              • Let your child explore at their own pace{'\n'}
              • Use the tracing feature for letter practice
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  lockScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  lockTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 10,
  },
  lockSubtitle: {
    fontSize: 18,
    color: Colors.textLight,
    marginBottom: 30,
  },
  pinInput: {
    width: 200,
    height: 60,
    backgroundColor: Colors.cardBackground,
    borderRadius: 15,
    fontSize: 32,
    textAlign: 'center',
    letterSpacing: 15,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 20,
  },
  errorText: {
    color: Colors.error,
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  unlockButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 15,
    marginBottom: 15,
  },
  unlockButtonText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  cancelButton: {
    paddingHorizontal: 40,
    paddingVertical: 15,
  },
  cancelButtonText: {
    color: Colors.textLight,
    fontSize: 18,
  },
  hintText: {
    position: 'absolute',
    bottom: 50,
    fontSize: 14,
    color: Colors.textLight,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.textLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 15,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 15,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.cardBackground,
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 36,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 14,
    color: Colors.textLight,
    textAlign: 'center',
  },
  moduleProgress: {
    marginBottom: 20,
  },
  moduleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  moduleLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  moduleCount: {
    fontSize: 16,
    color: Colors.textLight,
  },
  insightCard: {
    backgroundColor: Colors.pastelBlue,
    borderRadius: 15,
    padding: 20,
    gap: 10,
  },
  insightText: {
    fontSize: 16,
    color: Colors.text,
    lineHeight: 24,
  },
  resetButton: {
    backgroundColor: Colors.error,
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 20,
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  infoCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 15,
    padding: 20,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 10,
  },
  infoText: {
    fontSize: 16,
    color: Colors.textLight,
    lineHeight: 24,
  },
});
