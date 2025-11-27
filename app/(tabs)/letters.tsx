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
import { LETTERS, TOUCH_SIZES } from '../../constants/gameConfig';
import { audioService } from '../../services/audioService';
import { storageService } from '../../services/storageService';
import { CelebrationOverlay } from '../../components/ui/CelebrationOverlay';
import { StarRating } from '../../components/ui/StarRating';
import { LetterTrace } from '../../components/game/LetterTrace';

const { width } = Dimensions.get('window');
const CARD_SIZE = width * 0.25;

export default function LettersScreen() {
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [completedLetters, setCompletedLetters] = useState<string[]>([]);
  const [showCelebration, setShowCelebration] = useState(false);
  const [earnedStars, setEarnedStars] = useState(0);
  const [showTracing, setShowTracing] = useState(false);
  const [tracingLetter, setTracingLetter] = useState<string>('');

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    const progress = await storageService.getProgress();
    setCompletedLetters(progress.lettersCompleted);
  };

  const handleLetterPress = async (letter: string) => {
    setSelectedLetter(letter);
    await audioService.pronounceLetter(letter);
  };

  const handleLetterComplete = async (letter: string) => {
    if (!completedLetters.includes(letter)) {
      await storageService.completeLesson('lettersCompleted', letter);
      await storageService.addStars(3);
      setCompletedLetters([...completedLetters, letter]);
      setEarnedStars(3);
      setShowCelebration(true);
      await audioService.playCelebration();
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Learn the Alphabet! 🔤</Text>
          <Text style={styles.subtitle}>
            Tap any letter to hear it and see it!
          </Text>
          <StarRating
            earned={completedLetters.length}
            total={26}
            size={30}
          />
        </View>

        <View style={styles.lettersGrid}>
          {LETTERS.map((letter) => (
            <LetterCard
              key={letter}
              letter={letter}
              completed={completedLetters.includes(letter)}
              selected={selectedLetter === letter}
              onPress={() => handleLetterPress(letter)}
              onComplete={() => handleLetterComplete(letter)}
            />
          ))}
        </View>

        {selectedLetter && (
          <View style={styles.detailSection}>
            <LetterDetail
              letter={selectedLetter}
              onClose={() => setSelectedLetter(null)}
              onStartTracing={(letter) => {
                setShowTracing(true);
                setTracingLetter(letter);
              }}
            />
          </View>
        )}
      </ScrollView>

      <CelebrationOverlay
        visible={showCelebration}
        stars={earnedStars}
        message="You learned a letter!"
        onComplete={() => setShowCelebration(false)}
      />

      {showTracing && (
        <View style={styles.tracingOverlay}>
          <LetterTrace
            letter={tracingLetter}
            onComplete={() => {
              setShowTracing(false);
              handleLetterComplete(tracingLetter);
            }}
            onClose={() => setShowTracing(false)}
          />
        </View>
      )}
    </View>
  );
}

interface LetterCardProps {
  letter: string;
  completed: boolean;
  selected: boolean;
  onPress: () => void;
  onComplete: () => void;
}

const LetterCard: React.FC<LetterCardProps> = ({
  letter,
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
        toValue: 10,
        useNativeDriver: true,
      }),
      Animated.spring(rotationAnim, {
        toValue: -10,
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
    inputRange: [-10, 0, 10],
    outputRange: ['-10deg', '0deg', '10deg'],
  });

  return (
    <Pressable
      onPress={handlePress}
      onLongPress={handleLongPress}
      style={styles.cardContainer}
    >
      <Animated.View
        style={[
          styles.letterCard,
          selected && styles.selectedCard,
          completed && styles.completedCard,
          { transform: [{ scale: scaleAnim }, { rotate: rotation }] },
        ]}
      >
        <Text style={styles.letterText}>{letter}</Text>
        <Text style={styles.lowerCaseText}>{letter.toLowerCase()}</Text>
        <Text style={styles.cardEmoji}>{getEmojiForLetter(letter)}</Text>
        {completed && <Text style={styles.checkMark}>✓</Text>}
      </Animated.View>
    </Pressable>
  );
};

interface LetterDetailProps {
  letter: string;
  onClose: () => void;
  onStartTracing: (letter: string) => void;
}

const LetterDetail: React.FC<LetterDetailProps> = ({ letter, onClose, onStartTracing }) => {
  const scaleAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  }, []);

  const handlePracticeTap = async () => {
    await audioService.speak(`${letter}. ${letter} as in ${getExampleWord(letter)}`);
  };

  const handleTraceTap = () => {
    audioService.speak('Trace the letter with your finger!');
    onStartTracing(letter);
  };

  return (
    <Animated.View style={[styles.detailCard, { transform: [{ scale: scaleAnim }] }]}>
      <Pressable onPress={onClose} style={styles.closeButton}>
        <Text style={styles.closeText}>✕</Text>
      </Pressable>

      <Text style={styles.detailLetter}>{letter}</Text>
      <Text style={styles.detailLowerCase}>{letter.toLowerCase()}</Text>

      <View style={styles.actionButtons}>
        <Pressable onPress={handlePracticeTap} style={styles.actionButton}>
          <Text style={styles.actionIcon}>🔊</Text>
          <Text style={styles.actionText}>Hear It</Text>
        </Pressable>

        <Pressable onPress={handleTraceTap} style={styles.actionButton}>
          <Text style={styles.actionIcon}>✏️</Text>
          <Text style={styles.actionText}>Trace It</Text>
        </Pressable>
      </View>

      <Text style={styles.exampleText}>
        {letter} is for {getExampleWord(letter)}
      </Text>
    </Animated.View>
  );
};

function getEmojiForLetter(letter: string): string {
  const emojis: Record<string, string> = {
    A: '🍎', B: '⚽', C: '🐱', D: '🐕',
    E: '🐘', F: '🐠', G: '🐐', H: '🎩',
    I: '🍦', J: '🦘', K: '🪁', L: '🦁',
    M: '🐵', N: '🪺', O: '🐙', P: '🐷',
    Q: '👸', R: '🐰', S: '☀️', T: '🐯',
    U: '☂️', V: '🚐', W: '💧', X: '🩻',
    Y: '💛', Z: '🦓',
  };
  return emojis[letter] || '';
}

function getExampleWord(letter: string): string {
  const examples: Record<string, string> = {
    A: 'Apple 🍎', B: 'Ball ⚽', C: 'Cat 🐱', D: 'Dog 🐕',
    E: 'Elephant 🐘', F: 'Fish 🐠', G: 'Goat 🐐', H: 'Hat 🎩',
    I: 'Ice Cream 🍦', J: 'Jump 🦘', K: 'Kite 🪁', L: 'Lion 🦁',
    M: 'Monkey 🐵', N: 'Nest 🪺', O: 'Octopus 🐙', P: 'Pig 🐷',
    Q: 'Queen 👸', R: 'Rabbit 🐰', S: 'Sun ☀️', T: 'Tiger 🐯',
    U: 'Umbrella ☂️', V: 'Van 🚐', W: 'Water 💧', X: 'X-ray 🩻',
    Y: 'Yellow 💛', Z: 'Zebra 🦓',
  };
  return examples[letter] || letter;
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
  letterCard: {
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
    borderColor: Colors.letters,
  },
  selectedCard: {
    borderColor: Colors.primary,
    backgroundColor: Colors.pastelPink,
  },
  completedCard: {
    borderColor: Colors.success,
    backgroundColor: Colors.pastelGreen,
  },
  letterText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: Colors.text,
  },
  lowerCaseText: {
    fontSize: 32,
    color: Colors.textLight,
    marginTop: 4,
  },
  cardEmoji: {
    fontSize: 24,
    marginTop: 4,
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
  detailLetter: {
    fontSize: 120,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 8,
  },
  detailLowerCase: {
    fontSize: 80,
    color: Colors.textLight,
    marginBottom: 24,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 20,
  },
  actionButton: {
    backgroundColor: Colors.secondary,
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
  exampleText: {
    fontSize: 20,
    color: Colors.text,
    textAlign: 'center',
  },
  tracingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.background,
    zIndex: 1000,
  },
});
