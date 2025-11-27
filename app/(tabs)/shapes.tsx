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
import { SHAPES } from '../../constants/gameConfig';
import { speak } from '../../services/audioService';
import { StarRating } from '../../components/ui/StarRating';
import { CelebrationOverlay } from '../../components/ui/CelebrationOverlay';
import { storageService } from '../../services/storageService';

export default function ShapesScreen() {
  const [selectedShape, setSelectedShape] = useState<number | null>(null);
  const [learnedShapes, setLearnedShapes] = useState<Set<number>>(new Set());
  const [showCelebration, setShowCelebration] = useState(false);

  const handleShapePress = async (index: number) => {
    const shape = SHAPES[index];
    setSelectedShape(index);

    // Speak shape name and description
    await speak(shape.name);
    setTimeout(() => speak(shape.description), 800);

    // Mark as learned
    if (!learnedShapes.has(index)) {
      const newLearned = new Set(learnedShapes);
      newLearned.add(index);
      setLearnedShapes(newLearned);

      // Award stars for learning shapes
      if (newLearned.size % 4 === 0) {
        setShowCelebration(true);
        await storageService.saveProgress({ stars: 3 });
        setTimeout(() => setShowCelebration(false), 2000);
      }
    }

    setTimeout(() => setSelectedShape(null), 1500);
  };

  const progress = (learnedShapes.size / SHAPES.length) * 100;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Learn Shapes! 🔷</Text>
          <Text style={styles.subtitle}>
            Tap a shape to learn about it
          </Text>
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
            <Text style={styles.progressText}>
              {learnedShapes.size} / {SHAPES.length} shapes learned
            </Text>
          </View>
        </View>

        <View style={styles.shapesGrid}>
          {SHAPES.map((shape, index) => {
            const isSelected = selectedShape === index;
            const isLearned = learnedShapes.has(index);

            return (
              <ShapeCard
                key={index}
                shape={shape}
                isSelected={isSelected}
                isLearned={isLearned}
                onPress={() => handleShapePress(index)}
              />
            );
          })}
        </View>

        {learnedShapes.size === SHAPES.length && (
          <View style={styles.completionBanner}>
            <Text style={styles.completionEmoji}>🎉</Text>
            <Text style={styles.completionText}>
              Amazing! You learned all shapes!
            </Text>
            <StarRating earned={3} total={3} size={40} animate />
          </View>
        )}
      </ScrollView>

      <CelebrationOverlay
        visible={showCelebration}
        message="Great Job Learning Shapes!"
        stars={3}
      />
    </View>
  );
}

interface ShapeCardProps {
  shape: { name: string; emoji: string; color: string; description: string };
  isSelected: boolean;
  isLearned: boolean;
  onPress: () => void;
}

function ShapeCard({ shape, isSelected, isLearned, onPress }: ShapeCardProps) {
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
          styles.shapeCard,
          { backgroundColor: shape.color },
          isSelected && styles.selectedCard,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        <Text style={styles.shapeEmoji}>{shape.emoji}</Text>
        <Text style={styles.shapeName}>{shape.name}</Text>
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
  shapesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 15,
  },
  shapeCard: {
    width: 160,
    height: 160,
    borderRadius: 20,
    justifyContent: 'center',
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
  shapeEmoji: {
    fontSize: 60,
    marginBottom: 10,
  },
  shapeName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  checkMark: {
    position: 'absolute',
    top: 10,
    right: 10,
    fontSize: 28,
    color: '#FFFFFF',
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
