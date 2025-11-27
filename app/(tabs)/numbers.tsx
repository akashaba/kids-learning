import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Dimensions,
  Animated,
} from 'react-native';
import { Colors } from '../../constants/colors';
import { NUMBERS, TOUCH_SIZES } from '../../constants/gameConfig';
import { audioService } from '../../services/audioService';
import { storageService } from '../../services/storageService';
import { CelebrationOverlay } from '../../components/ui/CelebrationOverlay';
import { StarRating } from '../../components/ui/StarRating';

const { width } = Dimensions.get('window');
const CARD_SIZE = width * 0.28;

export default function NumbersScreen() {
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null);
  const [completedNumbers, setCompletedNumbers] = useState<number[]>([]);
  const [showCelebration, setShowCelebration] = useState(false);
  const [earnedStars, setEarnedStars] = useState(0);

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    const progress = await storageService.getProgress();
    setCompletedNumbers(progress.numbersCompleted);
  };

  const handleNumberPress = async (number: number) => {
    setSelectedNumber(number);
    await audioService.pronounceNumber(number);
  };

  const handleNumberComplete = async (number: number) => {
    if (!completedNumbers.includes(number)) {
      await storageService.completeLesson('numbersCompleted', number);
      await storageService.addStars(3);
      setCompletedNumbers([...completedNumbers, number]);
      setEarnedStars(3);
      setShowCelebration(true);
      await audioService.playCelebration();
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Learn to Count! 🔢</Text>
          <Text style={styles.subtitle}>
            Tap numbers to hear them and count objects!
          </Text>
          <StarRating
            earned={completedNumbers.length}
            total={20}
            size={30}
          />
        </View>

        <View style={styles.numbersGrid}>
          {NUMBERS.map((number) => (
            <NumberCard
              key={number}
              number={number}
              completed={completedNumbers.includes(number)}
              selected={selectedNumber === number}
              onPress={() => handleNumberPress(number)}
              onComplete={() => handleNumberComplete(number)}
            />
          ))}
        </View>

        {selectedNumber !== null && (
          <View style={styles.detailSection}>
            <NumberDetail
              number={selectedNumber}
              onClose={() => setSelectedNumber(null)}
            />
          </View>
        )}
      </ScrollView>

      <CelebrationOverlay
        visible={showCelebration}
        stars={earnedStars}
        message="You learned a number!"
        onComplete={() => setShowCelebration(false)}
      />
    </View>
  );
}

interface NumberCardProps {
  number: number;
  completed: boolean;
  selected: boolean;
  onPress: () => void;
  onComplete: () => void;
}

const NumberCard: React.FC<NumberCardProps> = ({
  number,
  completed,
  selected,
  onPress,
  onComplete,
}) => {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1.2,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
      }),
    ]).start();
    onPress();
  };

  const handleLongPress = () => {
    onComplete();
  };

  return (
    <Pressable
      onPress={handlePress}
      onLongPress={handleLongPress}
      style={styles.cardContainer}
    >
      <Animated.View
        style={[
          styles.numberCard,
          selected && styles.selectedCard,
          completed && styles.completedCard,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        <Text style={styles.numberText}>{number}</Text>
        <View style={styles.objectsContainer}>
          {Array.from({ length: Math.min(number, 5) }).map((_, i) => (
            <Text key={i} style={styles.countingObject}>
              {getCountingEmoji(number)}
            </Text>
          ))}
          {number > 5 && <Text style={styles.moreText}>+{number - 5}</Text>}
        </View>
        {completed && <Text style={styles.checkMark}>✓</Text>}
      </Animated.View>
    </Pressable>
  );
};

function getCountingEmoji(number: number): string {
  const emojis = ['⭐', '🔵', '🟢', '🔴', '🟡', '🟣', '🟠', '⚫', '⚪', '🔶'];
  return emojis[number % emojis.length];
}

interface NumberDetailProps {
  number: number;
  onClose: () => void;
}

const NumberDetail: React.FC<NumberDetailProps> = ({ number, onClose }) => {
  const scaleAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleHearIt = async () => {
    await audioService.pronounceNumber(number);
  };

  const handleCountIt = async () => {
    // Count from 1 to the number
    for (let i = 1; i <= number; i++) {
      await new Promise(resolve => setTimeout(resolve, 800));
      await audioService.pronounceNumber(i);
    }
  };

  // Generate objects to count
  const objects = Array.from({ length: Math.min(number, 10) }, (_, i) => i);

  return (
    <Animated.View style={[styles.detailCard, { transform: [{ scale: scaleAnim }] }]}>
      <Pressable onPress={onClose} style={styles.closeButton}>
        <Text style={styles.closeText}>✕</Text>
      </Pressable>

      <Text style={styles.detailNumber}>{number}</Text>

      <View style={styles.objectsContainer}>
        {objects.map((i) => (
          <Text key={i} style={styles.countObject}>
            {getCountingEmoji(number)}
          </Text>
        ))}
        {number > 10 && <Text style={styles.moreText}>... and more!</Text>}
      </View>

      <View style={styles.actionButtons}>
        <Pressable onPress={handleHearIt} style={styles.actionButton}>
          <Text style={styles.actionIcon}>🔊</Text>
          <Text style={styles.actionText}>Hear It</Text>
        </Pressable>

        <Pressable onPress={handleCountIt} style={styles.actionButton}>
          <Text style={styles.actionIcon}>🔢</Text>
          <Text style={styles.actionText}>Count It</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
    marginBottom: 12,
  },
  numbersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    gap: 12,
  },
  cardContainer: {
    marginBottom: 12,
  },
  numberCard: {
    width: CARD_SIZE,
    height: CARD_SIZE,
    backgroundColor: Colors.cardBackground,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 3,
    borderColor: Colors.numbers,
  },
  selectedCard: {
    borderColor: Colors.primary,
    backgroundColor: Colors.pastelBlue,
  },
  completedCard: {
    borderColor: Colors.success,
    backgroundColor: Colors.pastelGreen,
  },
  numberText: {
    fontSize: 56,
    fontWeight: 'bold',
    color: Colors.text,
  },
  objectsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2,
    marginTop: 6,
    maxWidth: '90%',
  },
  countingObject: {
    fontSize: 16,
  },
  moreText: {
    fontSize: 14,
    color: Colors.textLight,
    fontWeight: 'bold',
  },
  checkMark: {
    position: 'absolute',
    top: 8,
    right: 8,
    fontSize: 24,
    color: Colors.success,
  },
  detailSection: {
    marginTop: 30,
  },
  detailCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 30,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.textLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    fontSize: 24,
    color: Colors.textWhite,
  },
  detailNumber: {
    fontSize: 120,
    fontWeight: 'bold',
    color: Colors.numbers,
    marginBottom: 20,
  },
  objectsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 24,
    maxWidth: '90%',
  },
  countObject: {
    fontSize: 32,
  },
  moreText: {
    fontSize: 18,
    color: Colors.textLight,
    fontStyle: 'italic',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 20,
  },
  actionButton: {
    backgroundColor: Colors.numbers,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 20,
    alignItems: 'center',
    minWidth: 100,
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  actionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.textWhite,
  },
});
