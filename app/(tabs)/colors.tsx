import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Animated,
} from 'react-native';
import { Colors } from '../../constants/colors';
import { COLORS } from '../../constants/gameConfig';
import { speak } from '../../services/audioService';
import { StarRating } from '../../components/ui/StarRating';
import { CelebrationOverlay } from '../../components/ui/CelebrationOverlay';
import { storageService } from '../../services/storageService';

export default function ColorsScreen() {
  const [selectedColor, setSelectedColor] = useState<number | null>(null);
  const [learnedColors, setLearnedColors] = useState<Set<number>>(new Set());
  const [showCelebration, setShowCelebration] = useState(false);

  const handleColorPress = async (index: number) => {
    const color = COLORS[index];
    setSelectedColor(index);

    // Speak color name and examples
    await speak(color.name);
    setTimeout(() => {
      const exampleText = `You can find ${color.name.toLowerCase()} in ${color.examples.join(', ')}`;
      speak(exampleText);
    }, 800);

    // Mark as learned
    if (!learnedColors.has(index)) {
      const newLearned = new Set(learnedColors);
      newLearned.add(index);
      setLearnedColors(newLearned);

      // Award stars for learning colors
      if (newLearned.size % 5 === 0) {
        setShowCelebration(true);
        await storageService.saveProgress({ stars: 3 });
        setTimeout(() => setShowCelebration(false), 2000);
      }
    }

    setTimeout(() => setSelectedColor(null), 2000);
  };

  const progress = (learnedColors.size / COLORS.length) * 100;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Learn Colors! 🌈</Text>
          <Text style={styles.subtitle}>
            Tap a color to learn about it
          </Text>
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
            <Text style={styles.progressText}>
              {learnedColors.size} / {COLORS.length} colors learned
            </Text>
          </View>
        </View>

        <View style={styles.colorsGrid}>
          {COLORS.map((color, index) => {
            const isSelected = selectedColor === index;
            const isLearned = learnedColors.has(index);

            return (
              <ColorCard
                key={index}
                color={color}
                isSelected={isSelected}
                isLearned={isLearned}
                onPress={() => handleColorPress(index)}
              />
            );
          })}
        </View>

        {learnedColors.size === COLORS.length && (
          <View style={styles.completionBanner}>
            <Text style={styles.completionEmoji}>🎨</Text>
            <Text style={styles.completionText}>
              Wonderful! You learned all colors!
            </Text>
            <StarRating earned={3} total={3} size={40} animate />
          </View>
        )}
      </ScrollView>

      <CelebrationOverlay
        visible={showCelebration}
        message="Great Job Learning Colors!"
        stars={3}
      />
    </View>
  );
}

interface ColorCardProps {
  color: { name: string; emoji: string; hex: string; examples: string[] };
  isSelected: boolean;
  isLearned: boolean;
  onPress: () => void;
}

function ColorCard({ color, isSelected, isLearned, onPress }: ColorCardProps) {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    if (isSelected) {
      Animated.sequence([
        Animated.spring(scaleAnim, {
          toValue: 1.1,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isSelected]);

  return (
    <Pressable onPress={onPress}>
      <Animated.View
        style={[
          styles.colorCard,
          isSelected && styles.selectedCard,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        <View style={[styles.colorCircle, { backgroundColor: color.hex }]}>
          <Text style={styles.colorEmoji}>{color.emoji}</Text>
        </View>
        <Text style={styles.colorName}>{color.name}</Text>
        <View style={styles.examplesContainer}>
          {color.examples.map((example, idx) => (
            <Text key={idx} style={styles.exampleText}>
              {example}
            </Text>
          ))}
        </View>
        {isLearned && <Text style={styles.checkMark}>✓</Text>}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: Colors.textLight,
    marginBottom: 20,
  },
  progressContainer: {
    width: '100%',
    alignItems: 'center',
  },
  progressBar: {
    width: '100%',
    height: 12,
    backgroundColor: Colors.cardBackground,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.success,
    borderRadius: 6,
  },
  progressText: {
    fontSize: 16,
    color: Colors.textLight,
    fontWeight: '600',
  },
  colorsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 15,
  },
  colorCard: {
    width: 160,
    height: 200,
    backgroundColor: Colors.cardBackground,
    borderRadius: 20,
    padding: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
    position: 'relative',
  },
  selectedCard: {
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  colorCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  colorEmoji: {
    fontSize: 40,
  },
  colorName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  examplesContainer: {
    alignItems: 'center',
    gap: 2,
  },
  exampleText: {
    fontSize: 12,
    color: Colors.textLight,
  },
  checkMark: {
    position: 'absolute',
    top: 10,
    right: 10,
    fontSize: 28,
    color: Colors.success,
    fontWeight: 'bold',
  },
  completionBanner: {
    marginTop: 30,
    backgroundColor: Colors.pastelGreen,
    padding: 25,
    borderRadius: 20,
    alignItems: 'center',
  },
  completionEmoji: {
    fontSize: 50,
    marginBottom: 10,
  },
  completionText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 15,
    textAlign: 'center',
  },
});
