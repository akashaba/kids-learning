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
import { SIGHT_WORDS } from '../../constants/gameConfig';
import { audioService } from '../../services/audioService';
import { storageService } from '../../services/storageService';
import { CelebrationOverlay } from '../../components/ui/CelebrationOverlay';
import { StarRating } from '../../components/ui/StarRating';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.4;

export default function WordsScreen() {
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [completedWords, setCompletedWords] = useState<string[]>([]);
  const [showCelebration, setShowCelebration] = useState(false);
  const [currentLevel, setCurrentLevel] = useState(1);

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    const progress = await storageService.getProgress();
    setCompletedWords(progress.wordsCompleted);
  };

  const handleWordPress = async (word: string) => {
    setSelectedWord(word);
    await audioService.pronounceWord(word);
  };

  const handleWordComplete = async (word: string) => {
    if (!completedWords.includes(word)) {
      await storageService.completeLesson('wordsCompleted', word);
      await storageService.addStars(3);
      setCompletedWords([...completedWords, word]);
      setShowCelebration(true);
      await audioService.playCelebration();
    }
  };

  const filteredWords = SIGHT_WORDS.filter(
    (item) => item.level <= currentLevel
  );

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Learn Sight Words! 📖</Text>
          <Text style={styles.subtitle}>
            Tap words to hear and learn them!
          </Text>
          <StarRating
            earned={completedWords.length}
            total={SIGHT_WORDS.length}
            size={30}
          />
        </View>

        <View style={styles.levelSelector}>
          <Text style={styles.levelLabel}>Level:</Text>
          {[1, 2, 3].map((level) => (
            <Pressable
              key={level}
              onPress={() => setCurrentLevel(level)}
              style={[
                styles.levelButton,
                currentLevel === level && styles.levelButtonActive,
              ]}
            >
              <Text
                style={[
                  styles.levelButtonText,
                  currentLevel === level && styles.levelButtonTextActive,
                ]}
              >
                {level}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.wordsGrid}>
          {filteredWords.map((item) => (
            <WordCard
              key={item.word}
              word={item.word}
              category={item.category}
              completed={completedWords.includes(item.word)}
              selected={selectedWord === item.word}
              onPress={() => handleWordPress(item.word)}
              onComplete={() => handleWordComplete(item.word)}
            />
          ))}
        </View>
      </ScrollView>

      <CelebrationOverlay
        visible={showCelebration}
        stars={3}
        message="You learned a word!"
        onComplete={() => setShowCelebration(false)}
      />
    </View>
  );
}

interface WordCardProps {
  word: string;
  category: string;
  completed: boolean;
  selected: boolean;
  onPress: () => void;
  onComplete: () => void;
}

const WordCard: React.FC<WordCardProps> = ({
  word,
  category,
  completed,
  selected,
  onPress,
  onComplete,
}) => {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1.15,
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
          styles.wordCard,
          selected && styles.selectedCard,
          completed && styles.completedCard,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        <Text style={styles.wordText}>{word}</Text>
        <Text style={styles.categoryText}>{getCategoryEmoji(category)}</Text>
        {completed && <Text style={styles.checkMark}>✓</Text>}
      </Animated.View>
    </Pressable>
  );
};

function getCategoryEmoji(category: string): string {
  const emojis: Record<string, string> = {
    pronouns: '👤',
    articles: '📝',
    verbs: '🏃',
    prepositions: '📍',
    conjunctions: '🔗',
    adjectives: '🎨',
    adverbs: '⚡',
  };
  return emojis[category] || '📚';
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
  levelSelector: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  levelLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
  },
  levelButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 15,
    backgroundColor: Colors.cardBackground,
    borderWidth: 2,
    borderColor: Colors.textLight,
  },
  levelButtonActive: {
    backgroundColor: Colors.words,
    borderColor: Colors.words,
  },
  levelButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textLight,
  },
  levelButtonTextActive: {
    color: Colors.textWhite,
  },
  wordsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    gap: 12,
  },
  cardContainer: {
    marginBottom: 12,
  },
  wordCard: {
    width: CARD_WIDTH,
    height: 100,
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
    borderColor: Colors.words,
  },
  selectedCard: {
    borderColor: Colors.primary,
    backgroundColor: Colors.pastelOrange,
  },
  completedCard: {
    borderColor: Colors.success,
    backgroundColor: Colors.pastelGreen,
  },
  wordText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.text,
  },
  categoryText: {
    fontSize: 20,
    marginTop: 4,
  },
  checkMark: {
    position: 'absolute',
    top: 8,
    right: 8,
    fontSize: 24,
    color: Colors.success,
  },
});
