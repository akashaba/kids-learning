import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  Modal,
  Pressable,
} from 'react-native';
import { Colors } from '../../constants/colors';
import { BADGES } from '../../constants/gameConfig';
import { speak } from '../../services/audioService';

interface Badge {
  id: string;
  name: string;
  emoji: string;
  requirement: string;
}

interface BadgeCollectionProps {
  visible: boolean;
  onClose: () => void;
  unlockedBadges: string[];
  totalStars?: number;
}

export function BadgeCollection({
  visible,
  onClose,
  unlockedBadges,
  totalStars = 0,
}: BadgeCollectionProps) {
  const progress = (unlockedBadges.length / BADGES.length) * 100;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Achievement Badges 🏆</Text>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </Pressable>
          </View>

          <View style={styles.progressSection}>
            <Text style={styles.progressText}>
              {unlockedBadges.length} / {BADGES.length} badges unlocked
            </Text>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
            <Text style={styles.starsText}>⭐ Total Stars: {totalStars}</Text>
          </View>

          <ScrollView contentContainerStyle={styles.badgesGrid}>
            {BADGES.map((badge) => {
              const isUnlocked = unlockedBadges.includes(badge.id);
              return (
                <BadgeCard
                  key={badge.id}
                  badge={badge}
                  isUnlocked={isUnlocked}
                />
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

interface BadgeCardProps {
  badge: Badge;
  isUnlocked: boolean;
}

function BadgeCard({ badge, isUnlocked }: BadgeCardProps) {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const [justUnlocked, setJustUnlocked] = useState(false);

  useEffect(() => {
    if (isUnlocked && !justUnlocked) {
      setJustUnlocked(true);
      Animated.sequence([
        Animated.spring(scaleAnim, {
          toValue: 1.2,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isUnlocked]);

  const handlePress = () => {
    if (isUnlocked) {
      speak(`You unlocked ${badge.name}!`);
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
  };

  return (
    <Pressable onPress={handlePress}>
      <Animated.View
        style={[
          styles.badgeCard,
          !isUnlocked && styles.lockedBadge,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        <Text style={[styles.badgeEmoji, !isUnlocked && styles.lockedEmoji]}>
          {badge.emoji}
        </Text>
        <Text style={[styles.badgeName, !isUnlocked && styles.lockedText]}>
          {badge.name}
        </Text>
        <Text style={[styles.requirement, !isUnlocked && styles.lockedText]}>
          {badge.requirement}
        </Text>
        {isUnlocked && <Text style={styles.unlockMark}>✓</Text>}
        {!isUnlocked && <Text style={styles.lockIcon}>🔒</Text>}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxHeight: '85%',
    backgroundColor: Colors.background,
    borderRadius: 25,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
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
    backgroundColor: Colors.cardBackground,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 24,
    color: Colors.error,
    fontWeight: 'bold',
  },
  progressSection: {
    backgroundColor: Colors.cardBackground,
    padding: 15,
    borderRadius: 15,
    marginBottom: 20,
    alignItems: 'center',
  },
  progressText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 10,
  },
  progressBar: {
    width: '100%',
    height: 12,
    backgroundColor: Colors.background,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.success,
    borderRadius: 6,
  },
  starsText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
  },
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 15,
    paddingBottom: 20,
  },
  badgeCard: {
    width: 150,
    height: 170,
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
    borderWidth: 2,
    borderColor: Colors.success,
  },
  lockedBadge: {
    backgroundColor: '#E8E8E8',
    borderColor: Colors.textLight,
    opacity: 0.6,
  },
  badgeEmoji: {
    fontSize: 50,
    marginBottom: 10,
  },
  lockedEmoji: {
    opacity: 0.4,
  },
  badgeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 5,
  },
  requirement: {
    fontSize: 11,
    color: Colors.textLight,
    textAlign: 'center',
    lineHeight: 14,
  },
  lockedText: {
    opacity: 0.5,
  },
  unlockMark: {
    position: 'absolute',
    top: 8,
    right: 8,
    fontSize: 24,
    color: Colors.success,
    fontWeight: 'bold',
  },
  lockIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
    fontSize: 20,
  },
});
