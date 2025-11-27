import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

interface StarProps {
  size?: number;
  filled?: boolean;
  animate?: boolean;
}

export const Star: React.FC<StarProps> = ({ 
  size = 40, 
  filled = true,
  animate = false 
}) => {
  const scaleAnim = React.useRef(new Animated.Value(0)).current;
  const rotationAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (animate) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 3,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(rotationAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(rotationAnim, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    } else {
      scaleAnim.setValue(1);
    }
  }, [animate]);

  const rotation = rotationAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }, { rotate: rotation }] }}>
      <Text style={[styles.star, { fontSize: size }]}>
        {filled ? '⭐' : '☆'}
      </Text>
    </Animated.View>
  );
};

interface StarRatingProps {
  total?: number;
  earned: number;
  size?: number;
  animate?: boolean;
}

export const StarRating: React.FC<StarRatingProps> = ({
  total = 3,
  earned,
  size = 40,
  animate = false,
}) => {
  return (
    <View style={styles.container}>
      {Array.from({ length: total }).map((_, index) => (
        <Star
          key={index}
          size={size}
          filled={index < earned}
          animate={animate && index < earned}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 8,
  },
  star: {
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
});
