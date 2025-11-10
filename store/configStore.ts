import { create } from 'zustand';
import api from '../utils/api';

interface AppInfo {
  name: string;
  tagline: string;
  description: string;
  logo_url: string;
  background_url?: string;
  version: string;
  min_version: string;
}

interface Streaming {
  stream_url: string;
  fallback_url: string;
  default_title: string;
  default_artist: string;
  default_album: string;
  default_image: string;
  autoplay?: boolean;
  album_cover?: boolean;
}

interface SocialLinks {
  youtube?: string;
  instagram?: string;
  twitter?: string;
  facebook?: string;
  whatsapp?: string;
  website?: string;
}

interface Features {
  radio_enabled: boolean;
  events_enabled: boolean;
  testimonies_enabled: boolean;
  testimonies_require_approval: boolean;
  chat_enabled: boolean;
  donations_enabled: boolean;
  bible_enabled: boolean;
  live_video_enabled: boolean;
}

interface UIConfig {
  primary_color: string;
  secondary_color: string;
  background_color: string;
  theme: string;
}

interface AppConfig {
  app_info: AppInfo;
  streaming: Streaming;
  social_links: SocialLinks;
  features: Features;
  ui_config: UIConfig;
  refresh_interval: number;
}

interface ConfigState {
  config: AppConfig | null;
  isLoading: boolean;
  lastUpdated: number | null;
  loadConfig: () => Promise<void>;
  getStreamUrl: () => string;
  getSocialLink: (platform: string) => string | undefined;
  isFeatureEnabled: (feature: string) => boolean;
}

const DEFAULT_STREAM_URL = 'https://c34.radioboss.fm:8888/stream';

export const useConfigStore = create<ConfigState>((set, get) => ({
  config: null,
  isLoading: false,
  lastUpdated: null,

  loadConfig: async () => {
    set({ isLoading: true });
    try {
      const response = await api.get('/api/app-config');
      set({ 
        config: response.data, 
        isLoading: false,
        lastUpdated: Date.now()
      });
    } catch (error) {
      console.error('Error loading app config:', error);
      set({ isLoading: false });
    }
  },

  getStreamUrl: () => {
    const { config } = get();
    return config?.streaming?.stream_url || DEFAULT_STREAM_URL;
  },

  getSocialLink: (platform: string) => {
    const { config } = get();
    return config?.social_links?.[platform as keyof SocialLinks];
  },

  isFeatureEnabled: (feature: string) => {
    const { config } = get();
    return config?.features?.[feature as keyof Features] || false;
  },
}));
