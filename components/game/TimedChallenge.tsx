import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { GestureDetector, Gesture, GestureHandlerRootView } from 'react-native-gesture-handler';
import { Colors } from '../../constants/colors';
import { playSuccess, playCelebration, playEncouragement } from '../../services/audioService';

const ITEM_SIZE = 80;
const TARGET_SIZE = 100;
const TIME_LIMIT = 60; // 60 seconds

interface MatchingPair {
  id: string;
  draggable: string;
  target: string;
  emoji: string;
}

interface TimedChallengeProps {
  pairs: MatchingPair[];
  title: string;
  onComplete: (score: number, timeBonus: number) => void;
  onClose: () => void;
}

export function TimedChallenge({ pairs, title, onComplete, onClose }: TimedChallengeProps) {
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [currentDragging, setCurrentDragging] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [isComplete, setIsComplete] = useState(false);
  const timerInterval = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Start countdown timer
    timerInterval.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerInterval.current) {
        clearInterval(timerInterval.current);
      }
    };
  }, []);

  useEffect(() => {
    if (matchedPairs.length === pairs.length && !isComplete) {
      handleComplete();
    }
  }, [matchedPairs]);

  const handleComplete = () => {
    if (timerInterval.current) {
      clearInterval(timerInterval.current);
    }
    setIsComplete(true);
    playCelebration();
    
    // Calculate score and time bonus
    const baseScore = matchedPairs.length * 10;
    const timeBonus = Math.floor(timeLeft * 2);
    const totalScore = baseScore + timeBonus;
    
    setTimeout(() => {
      onComplete(totalScore, timeBonus);
    }, 1500);
  };

  const handleTimeUp = () => {
    if (timerInterval.current) {
      clearInterval(timerInterval.current);
    }
    setIsComplete(true);
    
    const score = matchedPairs.length * 10;
    setTimeout(() => {
      onComplete(score, 0);
    }, 1500);
  };

  const handleMatch = (pairId: string) => {
    if (!matchedPairs.includes(pairId)) {
      setMatchedPairs([...matchedPairs, pairId]);
      playSuccess();
    }
  };

  const handleMismatch = () => {
    playEncouragement();
  };

  const timerColor = timeLeft > 20 ? Colors.success : timeLeft > 10 ? '#FFA500' : Colors.error;
  const progressWidth = (matchedPairs.length / pairs.length) * 100;

  return (
    <GestureHandlerRootView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleSection}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>⚡ Speed Challenge</Text>
        </View>
        <Text style={styles.closeButton} onPress={onClose}>✕</Text>
      </View>

      <View style={styles.statsBar}>
        <View style={styles.timerContainer}>
          <Text style={[styles.timerLabel, { color: timerColor }]}>⏱️ Time</Text>
          <Text style={[styles.timerValue, { color: timerColor }]}>
            {timeLeft}s
          </Text>
        </View>
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreLabel}>Matched</Text>
          <Text style={styles.scoreValue}>
            {matchedPairs.length}/{pairs.length}
          </Text>
        </View>
      </View>

      <View style={styles.progressBarContainer}>
        <View style={styles.progressBar}>
          <Animated.View
            style={[styles.progressFill, { width: `${progressWidth}%` }]}
          />
        </View>
      </View>

      <View style={styles.gameArea}>
        <View style={styles.draggablesContainer}>
          <Text style={styles.sectionTitle}>Drag from here</Text>
          <View style={styles.itemsGrid}>
            {pairs.map((pair) => (
              <DraggableItem
                key={pair.id}
                pair={pair}
                isMatched={matchedPairs.includes(pair.id)}
                onDragStart={() => setCurrentDragging(pair.id)}
                onDragEnd={() => setCurrentDragging(null)}
              />
            ))}
          </View>
        </View>

        <View style={styles.targetsContainer}>
          <Text style={styles.sectionTitle}>Match here</Text>
          <View style={styles.itemsGrid}>
            {pairs.map((pair) => (
              <DropTarget
                key={pair.id}
                pair={pair}
                isMatched={matchedPairs.includes(pair.id)}
                currentDragging={currentDragging}
                onMatch={() => handleMatch(pair.id)}
                onMismatch={handleMismatch}
              />
            ))}
          </View>
        </View>
      </View>

      {isComplete && (
        <View style={styles.completionOverlay}>
          <Text style={styles.completionEmoji}>
            {matchedPairs.length === pairs.length ? '🏆' : '⏰'}
          </Text>
          <Text style={styles.completionTitle}>
            {matchedPairs.length === pairs.length ? 'Perfect!' : 'Time Up!'}
          </Text>
          <Text style={styles.completionScore}>
            Score: {matchedPairs.length * 10}
            {timeLeft > 0 && ` + ${Math.floor(timeLeft * 2)} time bonus`}
          </Text>
        </View>
      )}
    </GestureHandlerRootView>
  );
}

interface DraggableItemProps {
  pair: MatchingPair;
  isMatched: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
}

function DraggableItem({ pair, isMatched, onDragStart, onDragEnd }: DraggableItemProps) {
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;

  const gesture = Gesture.Pan()
    .onStart(() => {
      if (isMatched) return;
      onDragStart();
      Animated.spring(scale, {
        toValue: 1.2,
        useNativeDriver: true,
      }).start();
    })
    .onUpdate((event) => {
      if (isMatched) return;
      translateX.setValue(event.translationX);
      translateY.setValue(event.translationY);
    })
    .onEnd(() => {
      if (isMatched) return;
      onDragEnd();
      
      Animated.parallel([
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          useNativeDriver: true,
        }),
      ]).start();
    });

  if (isMatched) {
    return <View style={[styles.draggableItem, styles.matchedItem]} />;
  }

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[
          styles.draggableItem,
          {
            transform: [
              { translateX },
              { translateY },
              { scale },
            ],
          },
        ]}
      >
        <Text style={styles.itemEmoji}>{pair.emoji}</Text>
        <Text style={styles.itemText}>{pair.draggable}</Text>
      </Animated.View>
    </GestureDetector>
  );
}

interface DropTargetProps {
  pair: MatchingPair;
  isMatched: boolean;
  currentDragging: string | null;
  onMatch: () => void;
  onMismatch: () => void;
}

function DropTarget({ pair, isMatched, currentDragging, onMatch, onMismatch }: DropTargetProps) {
  const scale = useRef(new Animated.Value(1)).current;

  const handleDrop = () => {
    if (currentDragging === pair.id) {
      onMatch();
      Animated.sequence([
        Animated.spring(scale, {
          toValue: 1.3,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          useNativeDriver: true,
        }),
      ]).start();
    } else if (currentDragging) {
      onMismatch();
    }
  };

  return (
    <Animated.View
      style={[
        styles.dropTarget,
        isMatched && styles.matchedTarget,
        { transform: [{ scale }] },
      ]}
      onTouchEnd={handleDrop}
    >
      {isMatched ? (
        <>
          <Text style={styles.itemEmoji}>{pair.emoji}</Text>
          <Text style={styles.targetText}>{pair.target}</Text>
          <Text style={styles.checkMark}>✓</Text>
        </>
      ) : (
        <Text style={styles.targetText}>{pair.target}</Text>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  titleSection: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '600',
  },
  closeButton: {
    fontSize: 32,
    color: Colors.error,
    fontWeight: 'bold',
  },
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  timerContainer: {
    alignItems: 'center',
    backgroundColor: Colors.cardBackground,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 15,
  },
  timerLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  timerValue: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  scoreContainer: {
    alignItems: 'center',
    backgroundColor: Colors.cardBackground,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 15,
  },
  scoreLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textLight,
  },
  scoreValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  progressBarContainer: {
    marginBottom: 15,
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: Colors.cardBackground,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.success,
    borderRadius: 4,
  },
  gameArea: {
    flex: 1,
    gap: 20,
  },
  draggablesContainer: {
    flex: 1,
  },
  targetsContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.textLight,
    marginBottom: 10,
    textAlign: 'center',
  },
  itemsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },
  draggableItem: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    backgroundColor: Colors.primary,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  matchedItem: {
    opacity: 0.3,
    backgroundColor: Colors.textLight,
  },
  dropTarget: {
    width: TARGET_SIZE,
    height: TARGET_SIZE,
    backgroundColor: Colors.cardBackground,
    borderRadius: 15,
    borderWidth: 3,
    borderColor: Colors.secondary,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  matchedTarget: {
    borderColor: Colors.success,
    borderStyle: 'solid',
    backgroundColor: Colors.pastelGreen,
  },
  itemEmoji: {
    fontSize: 24,
  },
  itemText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 4,
  },
  targetText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
  },
  checkMark: {
    position: 'absolute',
    top: 4,
    right: 4,
    fontSize: 20,
    color: Colors.success,
  },
  completionOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  completionEmoji: {
    fontSize: 80,
    marginBottom: 20,
  },
  completionTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  completionScore: {
    fontSize: 24,
    color: Colors.pastelYellow,
    fontWeight: '600',
  },
});
