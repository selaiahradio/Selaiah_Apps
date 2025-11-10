import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { showMessage } from 'react-native-flash-message';
import api from '../../utils/api';
import { useAuthStore } from '../../store/authStore';

export default function CommunityScreen() {
  const user = useAuthStore((state) => state.user);
  const [refreshing, setRefreshing] = useState(false);
  const [testimonies, setTestimonies] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newTestimony, setNewTestimony] = useState({ title: '', content: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchTestimonies();
  }, []);

  const fetchTestimonies = async () => {
    try {
      const response = await api.get('/api/testimonies');
      setTestimonies(response.data);
    } catch (error) {
      console.error('Error fetching testimonies:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchTestimonies();
    setRefreshing(false);
  };

  const handleAddTestimony = () => {
    if (!user) {
      showMessage({
        message: 'Debes iniciar sesión para compartir un testimonio',
        type: 'info',
      });
      return;
    }
    setModalVisible(true);
  };

  const handleSubmitTestimony = async () => {
    if (!newTestimony.title || !newTestimony.content) {
      showMessage({
        message: 'Por favor completa todos los campos',
        type: 'warning',
      });
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/api/testimonies', newTestimony);
      showMessage({
        message: 'Testimonio enviado. Será revisado antes de publicarse.',
        type: 'success',
      });
      setNewTestimony({ title: '', content: '' });
      setModalVisible(false);
      await fetchTestimonies();
    } catch (error: any) {
      showMessage({
        message: error.response?.data?.detail || 'Error al enviar testimonio',
        type: 'danger',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Comunidad</Text>
          <Text style={styles.headerSubtitle}>Testimonios de fe</Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={handleAddTestimony}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#8b5cf6" />
        }
      >
        {testimonies.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={64} color="#334155" />
            <Text style={styles.emptyText}>No hay testimonios disponibles</Text>
            <TouchableOpacity
              style={styles.createButton}
              onPress={handleAddTestimony}
            >
              <Text style={styles.createButtonText}>Compartir Testimonio</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.testimoniesList}>
            {testimonies.map((testimony: any) => (
              <View key={testimony.id} style={styles.testimonyCard}>
                <View style={styles.testimonyHeader}>
                  <View style={styles.userAvatar}>
                    <Ionicons name="person" size={20} color="#8b5cf6" />
                  </View>
                  <View style={styles.userInfo}>
                    <Text style={styles.userName}>{testimony.user_name}</Text>
                    <Text style={styles.testimonyDate}>
                      {new Date(testimony.created_at).toLocaleDateString('es-ES')}
                    </Text>
                  </View>
                </View>
                <Text style={styles.testimonyTitle}>{testimony.title}</Text>
                <Text style={styles.testimonyContent}>{testimony.content}</Text>
              </View>
            ))}
          </View>
        )}
        <View style={{ height: 32 }} />
      </ScrollView>

      {/* Create Testimony Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Compartir Testimonio</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>

            <ScrollView>
              <TextInput
                style={styles.input}
                placeholder="Título"
                placeholderTextColor="#64748b"
                value={newTestimony.title}
                onChangeText={(text) => setNewTestimony({ ...newTestimony, title: text })}
              />

              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Comparte tu testimonio..."
                placeholderTextColor="#64748b"
                value={newTestimony.content}
                onChangeText={(text) => setNewTestimony({ ...newTestimony, content: text })}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
              />

              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleSubmitTestimony}
                disabled={submitting}
              >
                <Text style={styles.submitButtonText}>
                  {submitting ? 'Enviando...' : 'Publicar Testimonio'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#94a3b8',
    marginTop: 4,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#8b5cf6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  testimoniesList: {
    paddingHorizontal: 16,
  },
  testimonyCard: {
    backgroundColor: '#1e293b',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  testimonyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  testimonyDate: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  testimonyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  testimonyContent: {
    fontSize: 14,
    color: '#94a3b8',
    lineHeight: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 16,
    color: '#64748b',
    marginTop: 16,
    marginBottom: 24,
  },
  createButton: {
    backgroundColor: '#8b5cf6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1e293b',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  input: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 16,
    color: '#fff',
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  textArea: {
    height: 150,
  },
  submitButton: {
    backgroundColor: '#8b5cf6',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
