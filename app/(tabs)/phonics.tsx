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
import { PHONICS_MAP } from '../../constants/gameConfig';
import { audioService } from '../../services/audioService';
import { storageService } from '../../services/storageService';
import { CelebrationOverlay } from '../../components/ui/CelebrationOverlay';
import { StarRating } from '../../components/ui/StarRating';

const { width } = Dimensions.get('window');
const CARD_SIZE = width * 0.28;

export default function PhonicsScreen() {
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [completedPhonics, setCompletedPhonics] = useState<string[]>([]);
  const [showCelebration, setShowCelebration] = useState(false);

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    const progress = await storageService.getProgress();
    setCompletedPhonics(progress.phonicsCompleted);
  };

  const handleLetterPress = async (letter: string) => {
    setSelectedLetter(letter);
    const sound = PHONICS_MAP[letter];
    await audioService.speak(`${letter} says ${sound}`, { pitch: 1.2, rate: 0.7 });
  };

  const handlePhonicsComplete = async (letter: string) => {
    if (!completedPhonics.includes(letter)) {
      await storageService.completeLesson('phonicsCompleted', letter);
      await storageService.addStars(3);
      setCompletedPhonics([...completedPhonics, letter]);
      setShowCelebration(true);
      await audioService.playCelebration();
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Learn Letter Sounds! 🎵</Text>
          <Text style={styles.subtitle}>
            Tap to hear how each letter sounds!
          </Text>
          <StarRating
            earned={completedPhonics.length}
            total={26}
            size={30}
          />
        </View>

        <View style={styles.lettersGrid}>
          {Object.keys(PHONICS_MAP).map((letter) => (
            <PhonicsCard
              key={letter}
              letter={letter}
              sound={PHONICS_MAP[letter]}
              completed={completedPhonics.includes(letter)}
              selected={selectedLetter === letter}
              onPress={() => handleLetterPress(letter)}
              onComplete={() => handlePhonicsComplete(letter)}
            />
          ))}
        </View>
      </ScrollView>

      <CelebrationOverlay
        visible={showCelebration}
        stars={3}
        message="You learned a sound!"
        onComplete={() => setShowCelebration(false)}
      />
    </View>
  );
}

interface PhonicsCardProps {
  letter: string;
  sound: string;
  completed: boolean;
  selected: boolean;
  onPress: () => void;
  onComplete: () => void;
}

const PhonicsCard: React.FC<PhonicsCardProps> = ({
  letter,
  sound,
  completed,
  selected,
  onPress,
  onComplete,
}) => {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const rotationAnim = React.useRef(new Animated.Value(0)).current;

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
    
    Animated.sequence([
      Animated.spring(rotationAnim, {
        toValue: 5,
        useNativeDriver: true,
      }),
      Animated.spring(rotationAnim, {
        toValue: -5,
        useNativeDriver: true,
      }),
      Animated.spring(rotationAnim, {
        toValue: 0,
        useNativeDriver: true,
      }),
    ]).start();
    
    onPress();
  };

  const handleLongPress = () => {
    onComplete();
  };

  const rotation = rotationAnim.interpolate({
    inputRange: [-5, 0, 5],
    outputRange: ['-5deg', '0deg', '5deg'],
  });

  return (
    <Pressable
      onPress={handlePress}
      onLongPress={handleLongPress}
      style={styles.cardContainer}
    >
      <Animated.View
        style={[
          styles.phonicsCard,
          selected && styles.selectedCard,
          completed && styles.completedCard,
          { transform: [{ scale: scaleAnim }, { rotate: rotation }] },
        ]}
      >
        <Text style={styles.letterText}>{letter}</Text>
        <Text style={styles.soundText}>{sound.split(' ')[0]}</Text>
        <Text style={styles.cardEmoji}>{getEmojiForPhonics(letter)}</Text>
        {completed && <Text style={styles.checkMark}>✓</Text>}
      </Animated.View>
    </Pressable>
  );
};

function getEmojiForPhonics(letter: string): string {
  const emojis: Record<string, string> = {
    A: '🍎', B: '🐝', C: '🐱', D: '🦆',
    E: '🍳', F: '🐠', G: '🎇', H: '🏠',
    I: '🍦', J: '🏋', K: '🦘', L: '🦁',
    M: '🐵', N: '💃', O: '🐙', P: '🍕',
    Q: '👸', R: '🐰', S: '🐍', T: '🍇',
    U: '☂️', V: '🎻', W: '💧', X: '🎅',
    Y: '🧩', Z: '🦓',
  };
  return emojis[letter] || '';
}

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
  lettersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    gap: 12,
  },
  cardContainer: {
    marginBottom: 12,
  },
  phonicsCard: {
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
    borderColor: Colors.phonics,
  },
  selectedCard: {
    borderColor: Colors.primary,
    backgroundColor: Colors.pastelYellow,
  },
  completedCard: {
    borderColor: Colors.success,
    backgroundColor: Colors.pastelGreen,
  },
  letterText: {
    fontSize: 56,
    fontWeight: 'bold',
    color: Colors.text,
  },
  soundText: {
    fontSize: 20,
    color: Colors.textLight,
    marginTop: 4,
  },
  cardEmoji: {
    fontSize: 28,
    marginTop: 6,
  },
  checkMark: {
    position: 'absolute',
    top: 8,
    right: 8,
    fontSize: 24,
    color: Colors.success,
  },
});
