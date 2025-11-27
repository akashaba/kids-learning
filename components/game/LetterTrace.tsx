import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Dimensions } from 'react-native';
import { Canvas, Path, Skia, SkPath } from '@shopify/react-native-skia';
import { Colors } from '../../constants/colors';
import { playSuccess, playEncouragement } from '../../services/audioService';

const { width, height } = Dimensions.get('window');
const CANVAS_SIZE = Math.min(width * 0.9, 400);

interface LetterTraceProps {
  letter: string;
  onComplete: () => void;
  onClose: () => void;
}

// Letter path guides (simplified SVG paths)
const LETTER_PATHS: Record<string, string> = {
  'A': 'M 50 200 L 150 50 L 250 200 M 100 140 L 200 140',
  'B': 'M 80 50 L 80 200 M 80 50 Q 180 50 180 100 Q 180 125 80 125 M 80 125 Q 200 125 200 175 Q 200 200 80 200',
  'C': 'M 200 80 Q 100 50 100 125 Q 100 200 200 170',
  'D': 'M 80 50 L 80 200 M 80 50 Q 220 50 220 125 Q 220 200 80 200',
  'E': 'M 200 50 L 80 50 L 80 125 L 180 125 M 80 125 L 80 200 L 200 200',
  'F': 'M 200 50 L 80 50 L 80 125 L 180 125 M 80 125 L 80 200',
  'G': 'M 200 80 Q 100 50 100 125 Q 100 200 200 170 L 200 125 L 150 125',
  'H': 'M 80 50 L 80 200 M 220 50 L 220 200 M 80 125 L 220 125',
  'I': 'M 100 50 L 200 50 M 150 50 L 150 200 M 100 200 L 200 200',
  'J': 'M 80 50 L 200 50 M 150 50 L 150 180 Q 150 210 120 210 Q 90 210 90 180',
  'K': 'M 80 50 L 80 200 M 220 50 L 80 125 L 220 200',
  'L': 'M 80 50 L 80 200 L 200 200',
  'M': 'M 60 200 L 60 50 L 150 120 L 240 50 L 240 200',
  'N': 'M 80 200 L 80 50 L 220 200 L 220 50',
  'O': 'M 150 50 Q 220 50 220 125 Q 220 200 150 200 Q 80 200 80 125 Q 80 50 150 50',
  'P': 'M 80 200 L 80 50 Q 200 50 200 100 Q 200 125 80 125',
  'Q': 'M 150 50 Q 220 50 220 125 Q 220 200 150 200 Q 80 200 80 125 Q 80 50 150 50 M 170 170 L 220 220',
  'R': 'M 80 200 L 80 50 Q 200 50 200 100 Q 200 125 80 125 L 200 200',
  'S': 'M 200 70 Q 100 50 100 90 Q 100 125 200 125 Q 200 160 100 180 Q 100 200 200 180',
  'T': 'M 80 50 L 220 50 M 150 50 L 150 200',
  'U': 'M 80 50 L 80 170 Q 80 200 150 200 Q 220 200 220 170 L 220 50',
  'V': 'M 80 50 L 150 200 L 220 50',
  'W': 'M 60 50 L 90 200 L 150 120 L 210 200 L 240 50',
  'X': 'M 80 50 L 220 200 M 220 50 L 80 200',
  'Y': 'M 80 50 L 150 125 L 220 50 M 150 125 L 150 200',
  'Z': 'M 80 50 L 220 50 L 80 200 L 220 200',
};

export function LetterTrace({ letter, onComplete, onClose }: LetterTraceProps) {
  const [currentPath, setCurrentPath] = useState<SkPath>(Skia.Path.Make());
  const [completedPaths, setCompletedPaths] = useState<SkPath[]>([]);
  const [isTracing, setIsTracing] = useState(false);
  const [progress, setProgress] = useState(0);

  const guidePath = Skia.Path.MakeFromSVGString(LETTER_PATHS[letter.toUpperCase()] || LETTER_PATHS['A']);

  const handleDrawing = () => {
    // Simplified - in real app, use touch gestures
    setProgress(prev => Math.min(prev + 10, 100));
    
    if (progress >= 70) {
      playSuccess();
      setTimeout(() => {
        onComplete();
      }, 500);
    }
  };

  const checkProgress = (path: SkPath) => {
    // Simplified progress - just count strokes
    // In a real app, you'd use more sophisticated path matching
  };

  const handleReset = () => {
    setCurrentPath(Skia.Path.Make());
    setCompletedPaths([]);
    setProgress(0);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Trace the letter {letter.toUpperCase()}</Text>
        <Pressable onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeText}>✕</Text>
        </Pressable>
      </View>

      <View style={styles.canvasContainer}>
        <Canvas style={styles.canvas}>
          {/* Guide path (dotted) */}
          {guidePath && (
            <Path
              path={guidePath}
              color={Colors.secondary}
              style="stroke"
              strokeWidth={8}
              strokeCap="round"
              strokeJoin="round"
              opacity={0.3}
            />
          )}

          {/* Completed paths */}
          {completedPaths.map((path, index) => (
            <Path
              path={path}
              color={Colors.primary}
              style="stroke"
              strokeWidth={12}
              strokeCap="round"
              strokeJoin="round"
            />
          ))}

          {/* Current drawing path */}
          <Path
            path={currentPath}
            color={Colors.primary}
            style="stroke"
            strokeWidth={12}
            strokeCap="round"
            strokeJoin="round"
          />
        </Canvas>
        
        <Pressable onPress={handleDrawing} style={styles.canvasOverlay}>
          <Text style={styles.instructionText}>Tap to practice!</Text>
        </Pressable>
      </View>

      <View style={styles.controls}>
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>Progress: {Math.round(progress)}%</Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
        </View>

        <Pressable onPress={handleReset} style={styles.resetButton}>
          <Text style={styles.resetText}>🔄 Try Again</Text>
        </Pressable>
      </View>

      {progress > 70 && (
        <View style={styles.successBanner}>
          <Text style={styles.successText}>🌟 Great job! 🌟</Text>
        </View>
      )}
    </View>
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
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.error,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  canvasContainer: {
    width: CANVAS_SIZE,
    height: CANVAS_SIZE,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 4,
    borderColor: Colors.primary,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  canvas: {
    flex: 1,
  },
  canvasOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  instructionText: {
    fontSize: 20,
    color: Colors.textLight,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    padding: 10,
    borderRadius: 10,
  },
  controls: {
    marginTop: 30,
    gap: 20,
  },
  progressContainer: {
    gap: 10,
  },
  progressText: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
    textAlign: 'center',
  },
  progressBar: {
    height: 30,
    backgroundColor: '#E0E0E0',
    borderRadius: 15,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.success,
    borderRadius: 15,
  },
  resetButton: {
    backgroundColor: Colors.secondary,
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 15,
    alignSelf: 'center',
  },
  resetText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  successBanner: {
    position: 'absolute',
    top: 100,
    left: 0,
    right: 0,
    backgroundColor: Colors.success,
    paddingVertical: 20,
    alignItems: 'center',
  },
  successText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});
