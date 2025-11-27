import React, { useState, useEffect } from 'react';
import { View, Pressable, StyleSheet, Text } from 'react-native';
import { Colors } from '../../constants/colors';
import { audioService } from '../../services/audioService';

export function MusicToggle() {
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const toggleMusic = async () => {
    if (isMusicPlaying) {
      await audioService.stopMusic();
      setIsMusicPlaying(false);
    } else {
      // Note: Background music file not included yet
      // await audioService.playMusic(require('@/assets/sounds/music/background-music.mp3'));
      setIsMusicPlaying(true);
    }
  };

  const toggleMute = () => {
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);
    audioService.setMuted(newMutedState);
  };

  return (
    <View style={styles.container}>
      <Pressable onPress={toggleMute} style={styles.button}>
        <Text style={styles.icon}>{isMuted ? '🔇' : '🔊'}</Text>
      </Pressable>
      
      <Pressable onPress={toggleMusic} style={[styles.button, styles.disabled]}>
        <Text style={styles.icon}>{isMusicPlaying ? '⏸️' : '🎵'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 10,
    padding: 10,
  },
  button: {
    width: 50,
    height: 50,
    backgroundColor: Colors.cardBackground,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  disabled: {
    opacity: 0.5,
  },
  icon: {
    fontSize: 24,
  },
});
