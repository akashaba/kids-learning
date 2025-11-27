import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  SafeAreaView,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/colors';
import { BigButton } from '../../components/ui/BigButton';
import { StarRating } from '../../components/ui/StarRating';
import { MusicToggle } from '../../components/ui/MusicToggle';
import { ParentDashboard } from '../../components/ui/ParentDashboard';
import { BadgeCollection } from '../../components/ui/BadgeCollection';
import { audioService } from '../../services/audioService';
import { storageService, UserProgress } from '../../services/storageService';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [showParentDashboard, setShowParentDashboard] = useState(false);
  const [showBadges, setShowBadges] = useState(false);

  useEffect(() => {
    // Initialize audio and load progress
    const init = async () => {
      await audioService.initialize();
      const userProgress = await storageService.getProgress();
      setProgress(userProgress);
    };
    init();

    return () => {
      audioService.cleanup();
    };
  }, []);

  const handleModulePress = async (module: string) => {
    // Audio will be played when available
    // await audioService.playSound('tap', require('../../assets/sounds/effects/tap.mp3'));
    router.push(`/(tabs)/${module}` as any);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <MusicToggle />
        <Pressable 
          style={styles.badgeButton}
          onPress={() => setShowBadges(true)}
        >
          <Text style={styles.badgeIcon}>🏆</Text>
          <Text style={styles.badgeText}>Badges</Text>
        </Pressable>
      </View>
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>🌟 Kids Learning Adventure 🌟</Text>
          <Text style={styles.subtitle}>Let's Learn and Have Fun!</Text>
          
          {progress && (
            <View style={styles.progressCard}>
              <Text style={styles.progressTitle}>Your Progress</Text>
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{progress.totalStars}</Text>
                  <Text style={styles.statLabel}>Stars ⭐</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{progress.currentLevel}</Text>
                  <Text style={styles.statLabel}>Level 🎯</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>
                    {progress.lettersCompleted.length}
                  </Text>
                  <Text style={styles.statLabel}>Letters ✓</Text>
                </View>
              </View>
            </View>
          )}
        </View>

        <View style={styles.modulesContainer}>
          <Text style={styles.sectionTitle}>Choose What to Learn:</Text>

          <View style={styles.moduleGrid}>
            <View style={styles.moduleItem}>
              <BigButton
                title="Letters"
                onPress={() => handleModulePress('letters')}
                color={Colors.letters}
                icon={<Text style={styles.moduleIcon}>🔤</Text>}
                size={width * 0.4}
              />
            </View>

            <View style={styles.moduleItem}>
              <BigButton
                title="Numbers"
                onPress={() => handleModulePress('numbers')}
                color={Colors.numbers}
                icon={<Text style={styles.moduleIcon}>🔢</Text>}
                size={width * 0.4}
              />
            </View>

            <View style={styles.moduleItem}>
              <BigButton
                title="Phonics"
                onPress={() => handleModulePress('phonics')}
                color={Colors.phonics}
                icon={<Text style={styles.moduleIcon}>🎵</Text>}
                size={width * 0.4}
              />
            </View>

            <View style={styles.moduleItem}>
              <BigButton
                title="Words"
                onPress={() => handleModulePress('words')}
                color={Colors.words}
                icon={<Text style={styles.moduleIcon}>📖</Text>}
                size={width * 0.4}
              />
            </View>

            <View style={styles.moduleItem}>
              <BigButton
                title="Games"
                onPress={() => handleModulePress('games')}
                color={Colors.secondary}
                icon={<Text style={styles.moduleIcon}>🎮</Text>}
                size={width * 0.4}
              />
            </View>

            <View style={styles.moduleItem}>
              <BigButton
                title="Shapes"
                onPress={() => handleModulePress('shapes')}
                color="#FF6B6B"
                icon={<Text style={styles.moduleIcon}>🔷</Text>}
                size={width * 0.4}
              />
            </View>

            <View style={styles.moduleItem}>
              <BigButton
                title="Colors"
                onPress={() => handleModulePress('colors')}
                color="#FFC93C"
                icon={<Text style={styles.moduleIcon}>🌈</Text>}
                size={width * 0.4}
              />
            </View>

            <View style={styles.moduleItem}>
              <BigButton
                title="Animals"
                onPress={() => handleModulePress('animals')}
                color="#95E1D3"
                icon={<Text style={styles.moduleIcon}>🦁</Text>}
                size={width * 0.4}
              />
            </View>
          </View>
        </View>

        <View style={styles.footer}>
          <Pressable onPress={() => setShowParentDashboard(true)}>
            <Text style={styles.footerText}>👨‍👩‍👧 Parent Settings</Text>
          </Pressable>
        </View>
      </ScrollView>

      {showParentDashboard && (
        <View style={styles.dashboardOverlay}>
          <ParentDashboard onClose={() => setShowParentDashboard(false)} />
        </View>
      )}

      <BadgeCollection
        visible={showBadges}
        onClose={() => setShowBadges(false)}
        unlockedBadges={progress?.unlockedBadges || []}
        totalStars={progress?.totalStars || 0}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 10,
    paddingTop: 10,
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
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 20,
    color: Colors.textLight,
    textAlign: 'center',
    marginBottom: 20,
  },
  progressCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius: 20,
    padding: 20,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  statLabel: {
    fontSize: 14,
    color: Colors.textLight,
    marginTop: 4,
  },
  modulesContainer: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 20,
    textAlign: 'center',
  },
  moduleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    gap: 20,
  },
  moduleItem: {
    marginBottom: 20,
  },
  moduleIcon: {
    fontSize: 60,
    marginBottom: 8,
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    fontSize: 16,
    color: Colors.textLight,
  },
  dashboardOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.background,
    zIndex: 1000,
  },
  badgeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.pastelYellow,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  badgeIcon: {
    fontSize: 24,
    marginRight: 5,
  },
  badgeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
  },
});
