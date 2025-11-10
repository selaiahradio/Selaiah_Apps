import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import RadioPlayer from '../../components/RadioPlayer';
import SleepTimer from '../../components/SleepTimer';
import Sidebar from '../../components/Sidebar';
import api from '../../utils/api';
import { useAuthStore } from '../../store/authStore';
import { Audio } from 'expo-av';

export default function HomeScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [refreshing, setRefreshing] = useState(false);
  const [events, setEvents] = useState([]);
  const [shows, setShows] = useState([]);
  const [sleepTimerVisible, setSleepTimerVisible] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const soundRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [eventsRes, showsRes] = await Promise.all([
        api.get('/api/events'),
        api.get('/api/radio-shows'),
      ]);
      setEvents(eventsRes.data.slice(0, 3));
      setShows(showsRes.data.slice(0, 3));
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const handleStopPlayback = () => {
    // Esta función será llamada cuando termine el sleep timer
    // Por ahora solo cerramos el timer, el RadioPlayer maneja el audio
    console.log('Sleep timer ended - stopping playback');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header con botones */}
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => setSidebarVisible(true)}
          style={styles.headerButton}
        >
          <Ionicons name="menu" size={28} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setSleepTimerVisible(true)}
          style={styles.headerButton}
        >
          <Ionicons name="moon" size={26} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#8b5cf6" />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>¡Hola, {user?.full_name?.split(' ')[0] || 'Invitado'}!</Text>
            <Text style={styles.subtitle}>Bienvenido a Selaiah Radio</Text>
          </View>
          <Image
            source={{ uri: 'https://mocha-cdn.com/019a65f6-2d2d-7676-9f87-0853266b1fa6/bd7bd794-557a-4b34-b789-84a5789e77dd.jpeg' }}
            style={styles.logo}
          />
        </View>

        {/* Radio Player - Full Screen */}
        <RadioPlayer fullScreen={true} />

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Acceso Rápido</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push('/(tabs)/programs')}
            >
              <View style={styles.actionIcon}>
                <Ionicons name="radio" size={24} color="#8b5cf6" />
              </View>
              <Text style={styles.actionText}>Programas</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push('/(tabs)/events')}
            >
              <View style={styles.actionIcon}>
                <Ionicons name="calendar" size={24} color="#3b82f6" />
              </View>
              <Text style={styles.actionText}>Eventos</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard}>
              <View style={styles.actionIcon}>
                <Ionicons name="book" size={24} color="#10b981" />
              </View>
              <Text style={styles.actionText}>Biblia</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push('/(tabs)/community')}
            >
              <View style={styles.actionIcon}>
                <Ionicons name="people" size={24} color="#f59e0b" />
              </View>
              <Text style={styles.actionText}>Comunidad</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Upcoming Events */}
        {events.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Próximos Eventos</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/events')}>
                <Text style={styles.seeAll}>Ver todos</Text>
              </TouchableOpacity>
            </View>
            {events.map((event: any) => (
              <View key={event.id} style={styles.eventCard}>
                <View style={styles.eventIcon}>
                  <Ionicons name="calendar-outline" size={24} color="#8b5cf6" />
                </View>
                <View style={styles.eventInfo}>
                  <Text style={styles.eventTitle}>{event.title}</Text>
                  <Text style={styles.eventDetails} numberOfLines={2}>
                    {event.description}
                  </Text>
                  {event.start_date && (
                    <Text style={styles.eventDate}>
                      {new Date(event.start_date).toLocaleDateString('es-ES', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Radio Shows */}
        {shows.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Programas Destacados</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/programs')}>
                <Text style={styles.seeAll}>Ver todos</Text>
              </TouchableOpacity>
            </View>
            {shows.map((show: any) => (
              <View key={show.id} style={styles.showCard}>
                <View style={styles.showIcon}>
                  <Ionicons name="mic" size={24} color="#3b82f6" />
                </View>
                <View style={styles.showInfo}>
                  <Text style={styles.showTitle}>{show.title}</Text>
                  <Text style={styles.showHost}>{show.host_name}</Text>
                  <Text style={styles.showSchedule}>{show.schedule}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>

      {/* Sleep Timer Modal */}
      <SleepTimer
        visible={sleepTimerVisible}
        onClose={() => setSleepTimerVisible(false)}
        onTimerEnd={handleStopPlayback}
      />

      {/* Sidebar Menu */}
      <Sidebar
        visible={sidebarVisible}
        onClose={() => setSidebarVisible(false)}
        onAboutPress={() => {
          setSidebarVisible(false);
          // TODO: Navegar a About page
          console.log('Navigate to About');
        }}
        onPrivacyPress={() => {
          setSidebarVisible(false);
          // TODO: Navegar a Privacy page
          console.log('Navigate to Privacy');
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  headerButton: {
    padding: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  greeting: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 13,
    color: '#94a3b8',
    marginTop: 4,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 10,
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  seeAll: {
    fontSize: 13,
    color: '#8b5cf6',
    fontWeight: '600',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionCard: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  actionText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '600',
    textAlign: 'center',
  },
  eventCard: {
    flexDirection: 'row',
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  eventIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  eventInfo: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  eventDetails: {
    fontSize: 14,
    color: '#94a3b8',
    marginBottom: 4,
  },
  eventDate: {
    fontSize: 12,
    color: '#64748b',
  },
  showCard: {
    flexDirection: 'row',
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  showIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  showInfo: {
    flex: 1,
  },
  showTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  showHost: {
    fontSize: 14,
    color: '#94a3b8',
    marginBottom: 2,
  },
  showSchedule: {
    fontSize: 12,
    color: '#64748b',
  },
});
