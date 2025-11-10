import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  Linking,
  Image,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Sharing from 'expo-sharing';
import Constants from 'expo-constants';
import { useConfigStore } from '../store/configStore';

interface SidebarProps {
  visible: boolean;
  onClose: () => void;
  onAboutPress: () => void;
  onPrivacyPress: () => void;
}

export default function Sidebar({
  visible,
  onClose,
  onAboutPress,
  onPrivacyPress,
}: SidebarProps) {
  const config = useConfigStore((state) => state.config);
  
  const primaryColor = config?.ui_config?.primary_color || '#5477EF';
  const foregroundColor = config?.ui_config?.foreground_color || '#FFFFFF';
  const appName = config?.app_info?.name || 'Selaiah Radio';
  const appVersion = config?.app_info?.version || '2.1.0';
  const logoUrl = config?.app_info?.logo_url;

  const handleRateUs = () => {
    const storeUrl = Platform.select({
      ios: 'https://apps.apple.com/app/id123456789', // Reemplazar con ID real
      android: 'https://play.google.com/store/apps/details?id=com.selaiah.radio',
    });
    
    if (storeUrl) {
      Linking.openURL(storeUrl).catch((err) =>
        console.error('Error opening store:', err)
      );
    }
  };

  const handleShare = async () => {
    const shareMessage = `¡Escucha ${appName}! 📻\n\nDescarga la app:\niOS: https://apps.apple.com/app/id123456789\nAndroid: https://play.google.com/store/apps/details?id=com.selaiah.radio`;

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync('data:text/plain;base64,' + btoa(shareMessage), {
        dialogTitle: `Compartir ${appName}`,
      });
    } else {
      // Fallback para web
      if (Platform.OS === 'web' && navigator.share) {
        navigator.share({
          title: appName,
          text: shareMessage,
        });
      }
    }
  };

  const menuItems = [
    {
      icon: 'information-circle-outline',
      title: 'Acerca de',
      onPress: onAboutPress,
      color: primaryColor,
    },
    {
      icon: 'star-outline',
      title: 'Califícanos',
      onPress: handleRateUs,
      color: '#f59e0b',
    },
    {
      icon: 'shield-checkmark-outline',
      title: 'Política de Privacidad',
      onPress: onPrivacyPress,
      color: '#10b981',
    },
    {
      icon: 'share-social-outline',
      title: 'Compartir',
      onPress: handleShare,
      color: '#3b82f6',
    },
  ];

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={[styles.sidebar, { backgroundColor: foregroundColor }]}>
          {/* Header */}
          <View style={[styles.header, { backgroundColor: primaryColor }]}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={28} color={foregroundColor} />
            </TouchableOpacity>
            
            {logoUrl && (
              <Image source={{ uri: logoUrl }} style={styles.logo} />
            )}
            
            <Text style={[styles.appName, { color: foregroundColor }]}>
              {appName}
            </Text>
            <Text style={[styles.tagline, { color: foregroundColor, opacity: 0.9 }]}>
              {config?.app_info?.tagline || 'Donde el Cielo toca la Tierra'}
            </Text>
          </View>

          {/* Menu Items */}
          <ScrollView style={styles.menuContainer}>
            <View style={styles.menuSection}>
              <Text style={styles.sectionTitle}>MENÚ</Text>
              
              {menuItems.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.menuItem}
                  onPress={() => {
                    item.onPress();
                    if (item.title !== 'Acerca de' && item.title !== 'Política de Privacidad') {
                      onClose();
                    }
                  }}
                >
                  <View style={[styles.menuIcon, { backgroundColor: `${item.color}15` }]}>
                    <Ionicons name={item.icon as any} size={24} color={item.color} />
                  </View>
                  <Text style={styles.menuItemText}>{item.title}</Text>
                  <Ionicons name="chevron-forward" size={20} color="#94a3b8" />
                </TouchableOpacity>
              ))}
            </View>

            {/* Version Info */}
            <View style={styles.versionContainer}>
              <View style={styles.versionItem}>
                <Ionicons name="code-slash-outline" size={16} color="#64748b" />
                <Text style={styles.versionText}>Versión {appVersion}</Text>
              </View>
              <View style={styles.versionItem}>
                <Ionicons name="phone-portrait-outline" size={16} color="#64748b" />
                <Text style={styles.versionText}>
                  {Platform.OS === 'ios' ? 'iOS' : 'Android'} {Platform.Version}
                </Text>
              </View>
              <View style={styles.versionItem}>
                <Ionicons name="construct-outline" size={16} color="#64748b" />
                <Text style={styles.versionText}>
                  Expo SDK {Constants.expoConfig?.sdkVersion || '54'}
                </Text>
              </View>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>
                Hecho con ❤️ para la comunidad
              </Text>
              <Text style={styles.copyrightText}>
                © 2025 {appName}
              </Text>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  sidebar: {
    width: '85%',
    maxWidth: 360,
    shadowColor: '#000',
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 16,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 32,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    padding: 8,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 20,
    marginBottom: 16,
  },
  appName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 14,
    textAlign: 'center',
  },
  menuContainer: {
    flex: 1,
  },
  menuSection: {
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94a3b8',
    paddingHorizontal: 24,
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  menuItemText: {
    flex: 1,
    fontSize: 16,
    color: '#1e293b',
    fontWeight: '500',
  },
  versionContainer: {
    paddingHorizontal: 24,
    paddingVertical: 24,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    marginTop: 24,
  },
  versionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  versionText: {
    fontSize: 13,
    color: '#64748b',
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 32,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 13,
    color: '#94a3b8',
    marginBottom: 4,
  },
  copyrightText: {
    fontSize: 12,
    color: '#cbd5e1',
  },
});
