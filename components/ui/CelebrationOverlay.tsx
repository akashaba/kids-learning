import React from 'react';
import { View, Text, StyleSheet, Dimensions, Animated } from 'react-native';
import { Colors } from '../../constants/colors';
import { StarRating } from './StarRating';

interface CelebrationOverlayProps {
  visible: boolean;
  stars?: number;
  message?: string;
  onComplete?: () => void;
}

const { width, height } = Dimensions.get('window');

export const CelebrationOverlay: React.FC<CelebrationOverlayProps> = ({
  visible,
  stars = 3,
  message = 'Great Job!',
  onComplete,
}) => {
  const scaleAnim = React.useRef(new Animated.Value(0)).current;
  const opacityAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(opacityAnim, {
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.spring(scaleAnim, {
            toValue: 1.2,
            friction: 4,
            useNativeDriver: true,
          }),
          Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
          }),
          Animated.delay(1500),
          Animated.spring(scaleAnim, {
            toValue: 0,
            useNativeDriver: true,
          }),
        ]),
      ]).start(({ finished }) => {
        if (finished && onComplete) {
          onComplete();
        }
      });
    } else {
      scaleAnim.setValue(0);
      opacityAnim.setValue(0);
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.content,
          { transform: [{ scale: scaleAnim }], opacity: opacityAnim },
        ]}
      >
        <Text style={styles.emoji}>🎉</Text>
        <Text style={styles.message}>{message}</Text>
        <StarRating earned={stars} total={3} size={50} animate />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  content: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 30,
    padding: 40,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 20,
  },
  emoji: {
    fontSize: 80,
    marginBottom: 20,
  },
  message: {
    fontSize: 36,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 20,
    textAlign: 'center',
  },
  lottieBackground: {
    position: 'absolute',
    width: width,
    height: height,
    zIndex: 1,
  },
  lottieSuccess: {
    width: 200,
    height: 200,
    position: 'absolute',
    top: -100,
  },
});
