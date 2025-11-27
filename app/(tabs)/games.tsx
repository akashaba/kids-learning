import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { Colors } from '../../constants/colors';
import { MatchingGame } from '../../components/game/MatchingGame';
import { TimedChallenge } from '../../components/game/TimedChallenge';
import { BigButton } from '../../components/ui/BigButton';
import { storageService } from '../../services/storageService';

interface MatchingPair {
  id: string;
  draggable: string;
  target: string;
  emoji: string;
}

const LETTER_MATCHING: MatchingPair[] = [
  { id: '1', draggable: 'A', target: 'Apple', emoji: '🍎' },
  { id: '2', draggable: 'B', target: 'Ball', emoji: '⚽' },
  { id: '3', draggable: 'C', target: 'Cat', emoji: '🐱' },
  { id: '4', draggable: 'D', target: 'Dog', emoji: '🐕' },
];

const NUMBER_MATCHING: MatchingPair[] = [
  { id: '1', draggable: '1', target: 'One', emoji: '⭐' },
  { id: '2', draggable: '2', target: 'Two', emoji: '⭐⭐' },
  { id: '3', draggable: '3', target: 'Three', emoji: '⭐⭐⭐' },
  { id: '4', draggable: '4', target: 'Four', emoji: '⭐⭐⭐⭐' },
];

const SHAPE_MATCHING: MatchingPair[] = [
  { id: '1', draggable: '🔴', target: 'Circle', emoji: '🔴' },
  { id: '2', draggable: '🔵', target: 'Square', emoji: '🟦' },
  { id: '3', draggable: '🔺', target: 'Triangle', emoji: '🔺' },
  { id: '4', draggable: '⭐', target: 'Star', emoji: '⭐' },
];

type GameType = 'letter' | 'number' | 'shape' | 'timed-letter' | 'timed-number' | 'timed-shape' | null;

export default function GamesScreen() {
  const [activeGame, setActiveGame] = useState<GameType>(null);

  const handleGameComplete = () => {
    setActiveGame(null);
  };

  const handleTimedComplete = async (score: number, timeBonus: number) => {
    // Save stars based on score
    const stars = Math.min(3, Math.floor(score / 50));
    await storageService.saveProgress({ stars });
    setActiveGame(null);
  };

  if (activeGame === 'letter') {
    return (
      <MatchingGame
        pairs={LETTER_MATCHING}
        title="Match Letters to Words"
        onComplete={handleGameComplete}
        onClose={() => setActiveGame(null)}
      />
    );
  }

  if (activeGame === 'number') {
    return (
      <MatchingGame
        pairs={NUMBER_MATCHING}
        title="Match Numbers to Words"
        onComplete={handleGameComplete}
        onClose={() => setActiveGame(null)}
      />
    );
  }

  if (activeGame === 'shape') {
    return (
      <MatchingGame
        pairs={SHAPE_MATCHING}
        title="Match Shapes to Names"
        onComplete={handleGameComplete}
        onClose={() => setActiveGame(null)}
      />
    );
  }

  if (activeGame === 'timed-letter') {
    return (
      <TimedChallenge
        pairs={LETTER_MATCHING}
        title="Letter Matching"
        onComplete={handleTimedComplete}
        onClose={() => setActiveGame(null)}
      />
    );
  }

  if (activeGame === 'timed-number') {
    return (
      <TimedChallenge
        pairs={NUMBER_MATCHING}
        title="Number Matching"
        onComplete={handleTimedComplete}
        onClose={() => setActiveGame(null)}
      />
    );
  }

  if (activeGame === 'timed-shape') {
    return (
      <TimedChallenge
        pairs={SHAPE_MATCHING}
        title="Shape Matching"
        onComplete={handleTimedComplete}
        onClose={() => setActiveGame(null)}
      />
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Learning Games! 🎮</Text>
          <Text style={styles.subtitle}>
            Choose a matching game to play
          </Text>
        </View>

        <View style={styles.gamesGrid}>
          <BigButton
            title="Letters 🔤"
            icon={<Text style={{ fontSize: 40 }}>📝</Text>}
            color={Colors.letters}
            onPress={() => setActiveGame('letter')}
          />

          <BigButton
            title="Numbers 🔢"
            icon={<Text style={{ fontSize: 40 }}>🔢</Text>}
            color={Colors.numbers}
            onPress={() => setActiveGame('number')}
          />

          <BigButton
            title="Shapes ⭐"
            icon={<Text style={{ fontSize: 40 }}>🔷</Text>}
            color={Colors.secondary}
            onPress={() => setActiveGame('shape')}
          />
        </View>

        <View style={styles.comingSoon}>
          <Text style={styles.comingSoonTitle}>Coming Soon!</Text>
          <View style={styles.comingSoonGrid}>
            <View style={styles.comingSoonCard}>
              <Text style={styles.comingSoonIcon}>🎨</Text>
              <Text style={styles.comingSoonText}>Colors</Text>
            </View>
            <View style={styles.comingSoonCard}>
              <Text style={styles.comingSoonIcon}>🦁</Text>
              <Text style={styles.comingSoonText}>Animals</Text>
            </View>
            <View style={styles.comingSoonCard}>
              <Text style={styles.comingSoonIcon}>🎵</Text>
              <Text style={styles.comingSoonText}>Memory</Text>
            </View>
          </View>
        </View>

        <View style={styles.timedSection}>
          <Text style={styles.sectionTitle}>⚡ Timed Challenges</Text>
          <Text style={styles.sectionSubtitle}>
            Race against the clock!
          </Text>

          <View style={styles.gamesGrid}>
            <BigButton
              title="Letters ⚡"
              icon={<Text style={{ fontSize: 40 }}>📝</Text>}
              color={'#FF6B6B'}
              onPress={() => setActiveGame('timed-letter')}
            />

            <BigButton
              title="Numbers ⚡"
              icon={<Text style={{ fontSize: 40 }}>🔢</Text>}
              color={'#FFA500'}
              onPress={() => setActiveGame('timed-number')}
            />

            <BigButton
              title="Shapes ⚡"
              icon={<Text style={{ fontSize: 40 }}>🔷</Text>}
              color={'#9B59B6'}
              onPress={() => setActiveGame('timed-shape')}
            />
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
    textAlign: 'center',
  },
  gamesGrid: {
    gap: 20,
    marginBottom: 40,
  },
  comingSoon: {
    marginTop: 20,
  },
  comingSoonTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.textLight,
    textAlign: 'center',
    marginBottom: 20,
  },
  comingSoonGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    gap: 15,
  },
  comingSoonCard: {
    width: 100,
    height: 100,
    backgroundColor: Colors.cardBackground,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.5,
    borderWidth: 2,
    borderColor: Colors.textLight,
    borderStyle: 'dashed',
  },
  comingSoonIcon: {
    fontSize: 36,
  },
  comingSoonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginTop: 8,
  },
  timedSection: {
    marginTop: 40,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
    marginBottom: 20,
  },
});
