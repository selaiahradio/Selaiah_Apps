import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../store/authStore';

export default function Index() {
  const router = useRouter();
  const { isLoading, loadUser } = useAuthStore();

  useEffect(() => {
    // Load user data if exists, but don't block navigation
    loadUser().finally(() => {
      // Always redirect to tabs (no login required)
      router.replace('/(tabs)');
    });
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#8b5cf6" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
