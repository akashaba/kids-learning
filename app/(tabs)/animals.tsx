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
import { ANIMALS } from '../../constants/gameConfig';
import { speak } from '../../services/audioService';
import { StarRating } from '../../components/ui/StarRating';
import { CelebrationOverlay } from '../../components/ui/CelebrationOverlay';
import { storageService } from '../../services/storageService';

export default function AnimalsScreen() {
  const [selectedAnimal, setSelectedAnimal] = useState<number | null>(null);
  const [metAnimals, setMetAnimals] = useState<Set<number>>(new Set());
  const [showCelebration, setShowCelebration] = useState(false);

  const handleAnimalPress = async (index: number) => {
    const animal = ANIMALS[index];
    setSelectedAnimal(index);

    // Speak animal name, sound, and fact
    await speak(animal.name);
    setTimeout(() => speak(animal.sound), 800);
    setTimeout(() => speak(animal.fact), 2000);

    // Mark as met
    if (!metAnimals.has(index)) {
      const newMet = new Set(metAnimals);
      newMet.add(index);
      setMetAnimals(newMet);

      // Award stars for meeting animals
      if (newMet.size % 6 === 0) {
        setShowCelebration(true);
        await storageService.saveProgress({ stars: 3 });
        setTimeout(() => setShowCelebration(false), 2000);
      }
    }

    setTimeout(() => setSelectedAnimal(null), 3000);
  };

  const progress = (metAnimals.size / ANIMALS.length) * 100;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Meet Animals! 🦁</Text>
          <Text style={styles.subtitle}>
            Tap an animal to learn about it
          </Text>
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
            <Text style={styles.progressText}>
              {metAnimals.size} / {ANIMALS.length} animals met
            </Text>
          </View>
        </View>

        <View style={styles.animalsGrid}>
          {ANIMALS.map((animal, index) => {
            const isSelected = selectedAnimal === index;
            const isMet = metAnimals.has(index);

            return (
              <AnimalCard
                key={index}
                animal={animal}
                isSelected={isSelected}
                isMet={isMet}
                onPress={() => handleAnimalPress(index)}
              />
            );
          })}
        </View>

        {metAnimals.size === ANIMALS.length && (
          <View style={styles.completionBanner}>
            <Text style={styles.completionEmoji}>🎉</Text>
            <Text style={styles.completionText}>
              Amazing! You met all the animals!
            </Text>
            <StarRating earned={3} total={3} size={40} animate />
          </View>
        )}
      </ScrollView>

      <CelebrationOverlay
        visible={showCelebration}
        message="Great Job Meeting Animals!"
        stars={3}
      />
    </View>
  );
}

interface AnimalCardProps {
  animal: { name: string; emoji: string; sound: string; fact: string };
  isSelected: boolean;
  isMet: boolean;
  onPress: () => void;
}

function AnimalCard({ animal, isSelected, isMet, onPress }: AnimalCardProps) {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const bounceAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (isSelected) {
      Animated.parallel([
        Animated.sequence([
          Animated.spring(scaleAnim, {
            toValue: 1.1,
            useNativeDriver: true,
          }),
          Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(bounceAnim, {
            toValue: -10,
            duration: 150,
            useNativeDriver: true,
          }),
          Animated.spring(bounceAnim, {
            toValue: 0,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    }
  }, [isSelected]);

  return (
    <Pressable onPress={onPress}>
      <Animated.View
        style={[
          styles.animalCard,
          isSelected && styles.selectedCard,
          {
            transform: [
              { scale: scaleAnim },
              { translateY: bounceAnim },
            ],
          },
        ]}
      >
        <Text style={styles.animalEmoji}>{animal.emoji}</Text>
        <Text style={styles.animalName}>{animal.name}</Text>
        <View style={styles.soundBubble}>
          <Text style={styles.soundText}>{animal.sound}</Text>
        </View>
        <Text style={styles.factText}>{animal.fact}</Text>
        {isMet && <Text style={styles.checkMark}>✓</Text>}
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
  animalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 15,
  },
  animalCard: {
    width: 160,
    height: 220,
    backgroundColor: Colors.cardBackground,
    borderRadius: 20,
    padding: 15,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
    position: 'relative',
  },
  selectedCard: {
    backgroundColor: Colors.pastelYellow,
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  animalEmoji: {
    fontSize: 60,
    marginBottom: 8,
  },
  animalName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  soundBubble: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 8,
  },
  soundText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  factText: {
    fontSize: 12,
    color: Colors.textLight,
    textAlign: 'center',
    lineHeight: 16,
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
