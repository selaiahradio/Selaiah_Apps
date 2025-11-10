import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Image,
  ImageBackground,
  Linking,
} from 'react-native';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import api from '../utils/api';
import { useConfigStore } from '../store/configStore';
import { 
  searchItunesArtwork, 
  hasMetadataChanged,
  StreamMetadata 
} from '../utils/metadataService';
import Constants from 'expo-constants';

interface RadioPlayerProps {
  fullScreen?: boolean;
}

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL || '';

export default function RadioPlayer({ fullScreen = false }: RadioPlayerProps) {
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [volume, setVolume] = useState(50);
  const config = useConfigStore((state) => state.config);
  const getSocialLink = useConfigStore((state) => state.getSocialLink);
  
  const [nowPlaying, setNowPlaying] = useState({
    song_title: config?.streaming?.default_title || 'En Vivo',
    artist_name: config?.streaming?.default_artist || 'Selaiah Radio',
    artist_image_url: config?.streaming?.default_image || 'https://mocha-cdn.com/019a65f6-2d2d-7676-9f87-0853266b1fa6/bd7bd794-557a-4b34-b789-84a5789e77dd.jpeg',
    stream_url: config?.streaming?.stream_url || 'https://c34.radioboss.fm:8888/stream',
  });

  const [currentArtwork, setCurrentArtwork] = useState<string | null>(null);
  const previousMetadata = useRef<StreamMetadata>({ artist: '', track: '' });
  const albumCoverEnabled = config?.streaming?.album_cover ?? true;
  const autoplayEnabled = config?.streaming?.autoplay ?? true;
  const hasAutoPlayed = useRef(false);

  useEffect(() => {
    if (config?.streaming) {
      setNowPlaying({
        song_title: config.streaming.default_title,
        artist_name: config.streaming.default_artist,
        artist_image_url: config.streaming.default_image,
        stream_url: config.streaming.stream_url,
      });
      setCurrentArtwork(config.streaming.default_image);
      
      // Autoplay cuando se carga la configuración
      if (autoplayEnabled && !hasAutoPlayed.current && !sound) {
        console.log('🎵 Autoplay enabled, starting playback...');
        hasAutoPlayed.current = true;
        // Delay pequeño para asegurar que todo esté listo
        setTimeout(() => {
          togglePlayback();
        }, 1000);
      }
    }
  }, [config]);

  useEffect(() => {
    fetchNowPlaying();
    const interval = setInterval(fetchNowPlaying, 10000); // Poll cada 10 segundos
    return () => clearInterval(interval);
  }, [albumCoverEnabled]);

  useEffect(() => {
    return sound
      ? () => {
          sound.unloadAsync();
        }
      : undefined;
  }, [sound]);

  const fetchNowPlaying = async () => {
    try {
      const response = await api.get('/api/now-playing');
      const data = response.data;
      
      setNowPlaying(data);

      // Verificar si la metadata cambió
      const newMetadata: StreamMetadata = {
        artist: data.artist_name || 'Selaiah Radio',
        track: data.song_title || 'En Vivo',
      };

      if (hasMetadataChanged(newMetadata, previousMetadata.current)) {
        console.log('🎵 Metadata changed:', newMetadata);
        previousMetadata.current = newMetadata;

        // Si album cover está habilitado, buscar artwork en iTunes
        if (albumCoverEnabled && newMetadata.artist !== 'Selaiah Radio') {
          console.log('🔍 Searching iTunes artwork for:', newMetadata.artist, '-', newMetadata.track);
          const artwork = await searchItunesArtwork(newMetadata.artist, newMetadata.track);
          
          if (artwork) {
            console.log('✅ Found artwork:', artwork);
            setCurrentArtwork(artwork);
            setNowPlaying(prev => ({ ...prev, artist_image_url: artwork }));
          } else {
            console.log('❌ No artwork found, using default');
            setCurrentArtwork(config?.streaming?.default_image || data.artist_image_url);
          }
        } else {
          setCurrentArtwork(data.artist_image_url);
        }
      }
    } catch (error) {
      console.error('Error fetching now playing:', error);
    }
  };

  const togglePlayback = async () => {
    try {
      if (sound) {
        if (isPlaying) {
          await sound.pauseAsync();
          setIsPlaying(false);
        } else {
          await sound.playAsync();
          setIsPlaying(true);
        }
      } else {
        setIsLoading(true);
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          playsInSilentModeIOS: true,
          staysActiveInBackground: true,
          shouldDuckAndroid: true,
        });

        const { sound: newSound } = await Audio.Sound.createAsync(
          { uri: nowPlaying.stream_url },
          { shouldPlay: true, volume: volume / 100 },
          (status) => {
            if (status.isLoaded) {
              setIsPlaying(status.isPlaying);
            }
          }
        );
        setSound(newSound);
        setIsPlaying(true);
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Error toggling playback:', error);
      setIsLoading(false);
    }
  };

  const handleVolumeChange = async (value: number) => {
    setVolume(value);
    if (sound) {
      await sound.setVolumeAsync(value / 100);
    }
  };

  const openSocialLink = (platform: string) => {
    const url = getSocialLink(platform);
    if (url) {
      const formattedUrl = url.startsWith('http') ? url : `https://${url}`;
      Linking.openURL(formattedUrl).catch((err) => console.error('Error opening link:', err));
    }
  };

  const primaryColor = config?.ui_config?.primary_color || '#5477EF';
  const foregroundColor = config?.ui_config?.foreground_color || '#FFFFFF';
  const volumeActiveColor = config?.ui_config?.volume_active_color || '#5477EF';
  const volumeInactiveColor = config?.ui_config?.volume_inactive_color || '#B7C3EC';
  const metadataColor = config?.ui_config?.metadata_color || '#5477EF';
  const socialColor = config?.ui_config?.social_color || '#5477EF';

  if (!fullScreen) {
    // Versión compacta (mini player)
    return (
      <View style={styles.compactContainer}>
        <Image
          source={{ uri: nowPlaying.artist_image_url }}
          style={styles.compactImage}
        />
        <View style={styles.compactInfo}>
          <Text style={[styles.compactTitle, { color: metadataColor }]} numberOfLines={1}>
            {nowPlaying.song_title}
          </Text>
          <Text style={styles.compactArtist} numberOfLines={1}>
            {nowPlaying.artist_name}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.compactPlayButton, { backgroundColor: primaryColor }]}
          onPress={togglePlayback}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color={foregroundColor} size="small" />
          ) : (
            <Ionicons
              name={isPlaying ? 'pause' : 'play'}
              size={24}
              color={foregroundColor}
            />
          )}
        </TouchableOpacity>
      </View>
    );
  }

  // Versión completa (full screen player) - Estilo Flutter
  return (
    <ImageBackground
      source={{ uri: config?.app_info?.background_url || nowPlaying.artist_image_url }}
      style={styles.backgroundImage}
      blurRadius={50}
    >
      <View style={styles.overlay}>
        <View style={styles.fullScreenContainer}>
          {/* Cover Image con sombra */}
          <View style={styles.artworkContainer}>
            <Image
              source={{ uri: nowPlaying.artist_image_url }}
              style={styles.artwork}
            />
          </View>

          {/* Metadata centrada */}
          <View style={styles.metadataContainer}>
            <Text style={[styles.artistName, { color: metadataColor }]} numberOfLines={1}>
              {nowPlaying.artist_name}
            </Text>
            <Text style={[styles.trackTitle, { color: metadataColor }]} numberOfLines={1}>
              {nowPlaying.song_title}
            </Text>
          </View>

          {/* Volume Slider */}
          <View style={styles.volumeContainer}>
            <Ionicons name="volume-mute" size={28} color={volumeActiveColor} />
            <Slider
              style={styles.volumeSlider}
              value={volume}
              onValueChange={handleVolumeChange}
              minimumValue={0}
              maximumValue={100}
              minimumTrackTintColor={volumeActiveColor}
              maximumTrackTintColor={volumeInactiveColor}
              thumbTintColor={volumeActiveColor}
            />
            <Ionicons name="volume-high" size={28} color={volumeActiveColor} />
          </View>

          {/* Social Network Buttons */}
          <View style={styles.socialContainer}>
            {getSocialLink('tiktok') && (
              <TouchableOpacity
                style={styles.socialButton}
                onPress={() => openSocialLink('tiktok')}
              >
                <Ionicons name="logo-tiktok" size={36} color={socialColor} />
              </TouchableOpacity>
            )}
            {getSocialLink('instagram') && (
              <TouchableOpacity
                style={styles.socialButton}
                onPress={() => openSocialLink('instagram')}
              >
                <Ionicons name="logo-instagram" size={36} color={socialColor} />
              </TouchableOpacity>
            )}
            {getSocialLink('twitter') && (
              <TouchableOpacity
                style={styles.socialButton}
                onPress={() => openSocialLink('twitter')}
              >
                <Ionicons name="logo-twitter" size={36} color={socialColor} />
              </TouchableOpacity>
            )}
            {getSocialLink('facebook') && (
              <TouchableOpacity
                style={styles.socialButton}
                onPress={() => openSocialLink('facebook')}
              >
                <Ionicons name="logo-facebook" size={36} color={socialColor} />
              </TouchableOpacity>
            )}
            {getSocialLink('website') && (
              <TouchableOpacity
                style={styles.socialButton}
                onPress={() => openSocialLink('website')}
              >
                <Ionicons name="globe" size={36} color={socialColor} />
              </TouchableOpacity>
            )}
            {getSocialLink('whatsapp') && (
              <TouchableOpacity
                style={styles.socialButton}
                onPress={() => openSocialLink('whatsapp')}
              >
                <Ionicons name="logo-whatsapp" size={36} color={socialColor} />
              </TouchableOpacity>
            )}
          </View>

          {/* Play/Pause Button */}
          <TouchableOpacity
            style={[styles.playButtonLarge, { backgroundColor: primaryColor }]}
            onPress={togglePlayback}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={foregroundColor} size="large" />
            ) : (
              <Ionicons
                name={isPlaying ? 'pause' : 'play'}
                size={42}
                color={foregroundColor}
              />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  // Compact player styles
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  compactImage: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },
  compactInfo: {
    flex: 1,
    marginLeft: 12,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  compactArtist: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 2,
  },
  compactPlayButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },

  // Full screen player styles (Flutter design)
  backgroundImage: {
    flex: 1,
    width: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
  },
  fullScreenContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  artworkContainer: {
    width: 280,
    height: 280,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    marginBottom: 32,
  },
  artwork: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
  },
  metadataContainer: {
    alignItems: 'center',
    marginBottom: 32,
    width: '100%',
  },
  artistName: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  trackTitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  volumeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 8,
    marginBottom: 32,
  },
  volumeSlider: {
    flex: 1,
    marginHorizontal: 12,
    height: 40,
  },
  socialContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginBottom: 32,
    gap: 16,
  },
  socialButton: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButtonLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
