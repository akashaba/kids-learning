import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, Animated } from 'react-native';
import { GestureDetector, Gesture, GestureHandlerRootView } from 'react-native-gesture-handler';
import { Colors } from '../../constants/colors';
import { playSuccess, playCelebration, playEncouragement } from '../../services/audioService';

const { width, height } = Dimensions.get('window');
const ITEM_SIZE = 80;
const TARGET_SIZE = 100;

interface MatchingPair {
  id: string;
  draggable: string;
  target: string;
  emoji: string;
}

interface MatchingGameProps {
  pairs: MatchingPair[];
  title: string;
  onComplete: () => void;
  onClose: () => void;
}

export function MatchingGame({ pairs, title, onComplete, onClose }: MatchingGameProps) {
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [currentDragging, setCurrentDragging] = useState<string | null>(null);

  const handleMatch = (pairId: string) => {
    if (!matchedPairs.includes(pairId)) {
      setMatchedPairs([...matchedPairs, pairId]);
      playSuccess();
      
      if (matchedPairs.length + 1 === pairs.length) {
        setTimeout(() => {
          playCelebration();
          onComplete();
        }, 500);
      }
    }
  };

  const handleMismatch = () => {
    playEncouragement();
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.closeButton} onPress={onClose}>✕</Text>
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

      <View style={styles.progress}>
        <Text style={styles.progressText}>
          Matched: {matchedPairs.length} / {pairs.length}
        </Text>
      </View>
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
  const startX = useRef(0);
  const startY = useRef(0);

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
    .onEnd((event) => {
      if (isMatched) return;
      onDragEnd();
      
      // Snap back to original position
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
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
  },
  closeButton: {
    fontSize: 32,
    color: Colors.error,
    fontWeight: 'bold',
  },
  gameArea: {
    flex: 1,
    gap: 30,
  },
  draggablesContainer: {
    flex: 1,
  },
  targetsContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.textLight,
    marginBottom: 15,
    textAlign: 'center',
  },
  itemsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 15,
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
  progress: {
    backgroundColor: Colors.cardBackground,
    padding: 15,
    borderRadius: 15,
    alignItems: 'center',
  },
  progressText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
  },
});
