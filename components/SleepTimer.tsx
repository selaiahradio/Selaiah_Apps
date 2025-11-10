import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useConfigStore } from '../store/configStore';

interface SleepTimerProps {
  visible: boolean;
  onClose: () => void;
  onTimerEnd: () => void;
}

export default function SleepTimer({ visible, onClose, onTimerEnd }: SleepTimerProps) {
  const config = useConfigStore((state) => state.config);
  const [duration, setDuration] = useState(5 * 60); // 5 minutos en segundos
  const [timeLeft, setTimeLeft] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const primaryColor = config?.ui_config?.primary_color || '#5477EF';
  const foregroundColor = config?.ui_config?.foreground_color || '#FFFFFF';

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            stopTimer();
            onTimerEnd();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isActive, timeLeft]);

  const startTimer = () => {
    setTimeLeft(duration);
    setIsActive(true);
  };

  const stopTimer = () => {
    setIsActive(false);
    setTimeLeft(0);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes} minutos`;
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: foregroundColor }]}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.headerTitle, { color: primaryColor }]}>
              Temporizador de Sueño
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={28} color="#64748b" />
            </TouchableOpacity>
          </View>

          {/* Circular Progress Display */}
          <View style={styles.timerDisplay}>
            <View
              style={[
                styles.circularProgress,
                {
                  borderColor: isActive ? primaryColor : '#e2e8f0',
                  borderWidth: 8,
                },
              ]}
            >
              <View style={styles.timerContent}>
                <Text style={[styles.timerLabel, { color: primaryColor }]}>
                  {isActive ? 'Tiempo Restante' : 'Duración'}
                </Text>
                <Text style={[styles.timerValue, { color: primaryColor }]}>
                  {isActive ? formatTime(timeLeft) : formatTime(duration)}
                </Text>
              </View>
            </View>
          </View>

          {/* Slider para ajustar duración */}
          {!isActive && (
            <View style={styles.sliderContainer}>
              <Text style={[styles.sliderLabel, { color: '#64748b' }]}>
                Ajustar Duración: {formatDuration(duration)}
              </Text>
              <Slider
                style={styles.slider}
                value={duration}
                onValueChange={setDuration}
                minimumValue={60} // 1 minuto
                maximumValue={14400} // 4 horas
                step={60}
                minimumTrackTintColor={primaryColor}
                maximumTrackTintColor="#e2e8f0"
                thumbTintColor={primaryColor}
              />
              <View style={styles.sliderLabels}>
                <Text style={styles.sliderLabelText}>1 min</Text>
                <Text style={styles.sliderLabelText}>4 horas</Text>
              </View>
            </View>
          )}

          {/* Botones de Control */}
          <View style={styles.controlButtons}>
            {!isActive ? (
              <TouchableOpacity
                style={[styles.button, { backgroundColor: primaryColor }]}
                onPress={startTimer}
              >
                <Ionicons name="moon" size={24} color={foregroundColor} />
                <Text style={[styles.buttonText, { color: foregroundColor }]}>
                  Iniciar Temporizador
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.button, styles.stopButton]}
                onPress={stopTimer}
              >
                <Ionicons name="stop" size={24} color="#ef4444" />
                <Text style={[styles.buttonText, { color: '#ef4444' }]}>
                  Detener Temporizador
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Info */}
          <View style={styles.infoContainer}>
            <Ionicons name="information-circle-outline" size={20} color="#64748b" />
            <Text style={styles.infoText}>
              La radio se detendrá automáticamente cuando finalice el temporizador
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: width * 0.9,
    maxWidth: 400,
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 4,
  },
  timerDisplay: {
    alignItems: 'center',
    marginVertical: 32,
  },
  circularProgress: {
    width: 220,
    height: 220,
    borderRadius: 110,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerContent: {
    alignItems: 'center',
  },
  timerLabel: {
    fontSize: 14,
    marginBottom: 8,
  },
  timerValue: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  sliderContainer: {
    marginBottom: 24,
  },
  sliderLabel: {
    fontSize: 16,
    marginBottom: 12,
    textAlign: 'center',
    fontWeight: '600',
  },
  slider: {
    width: '100%',
    height: 40,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  sliderLabelText: {
    fontSize: 12,
    color: '#94a3b8',
  },
  controlButtons: {
    marginBottom: 16,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  stopButton: {
    backgroundColor: '#fee2e2',
    borderWidth: 2,
    borderColor: '#ef4444',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: '#64748b',
    lineHeight: 18,
  },
});
