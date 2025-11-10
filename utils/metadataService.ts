import axios from 'axios';

interface ItunesSearchResult {
  results: Array<{
    artworkUrl100?: string;
    artworkUrl600?: string;
    artistName?: string;
    trackName?: string;
    collectionName?: string;
  }>;
}

export interface StreamMetadata {
  artist: string;
  track: string;
  artworkUrl?: string;
}

/**
 * Busca artwork en iTunes API basado en artista y canción
 */
export const searchItunesArtwork = async (
  artist: string,
  track: string
): Promise<string | null> => {
  try {
    const searchTerm = `${artist} ${track}`.trim();
    if (!searchTerm || searchTerm.length < 3) return null;

    const response = await axios.get<ItunesSearchResult>(
      'https://itunes.apple.com/search',
      {
        params: {
          term: searchTerm,
          media: 'music',
          entity: 'song',
          limit: 1,
        },
        timeout: 5000,
      }
    );

    if (response.data.results && response.data.results.length > 0) {
      const result = response.data.results[0];
      // Usar imagen de 600x600 para mejor calidad
      return result.artworkUrl600 || result.artworkUrl100 || null;
    }

    return null;
  } catch (error) {
    console.error('Error searching iTunes artwork:', error);
    return null;
  }
};

/**
 * Intenta parsear metadata del stream de radio
 * Formato típico: "Artista - Canción" o "Canción - Artista"
 */
export const parseStreamMetadata = (metadata: string): StreamMetadata => {
  if (!metadata || metadata.trim() === '') {
    return {
      artist: 'Selaiah Radio',
      track: 'En Vivo',
    };
  }

  // Intentar separar por " - "
  const parts = metadata.split(' - ');
  
  if (parts.length >= 2) {
    return {
      artist: parts[0].trim(),
      track: parts[1].trim(),
    };
  }

  // Si no hay separador, asumir que es el título
  return {
    artist: 'Selaiah Radio',
    track: metadata.trim(),
  };
};

/**
 * Obtiene metadata del endpoint del backend
 */
export const fetchStreamMetadata = async (apiUrl: string): Promise<StreamMetadata | null> => {
  try {
    const response = await axios.get(`${apiUrl}/api/now-playing`, {
      timeout: 5000,
    });

    if (response.data) {
      return {
        artist: response.data.artist_name || 'Selaiah Radio',
        track: response.data.song_title || 'En Vivo',
        artworkUrl: response.data.artist_image_url,
      };
    }

    return null;
  } catch (error) {
    console.error('Error fetching stream metadata:', error);
    return null;
  }
};

/**
 * Obtiene metadata directamente del stream ICY/Shoutcast
 * Nota: expo-av no expone metadata ICY directamente, 
 * así que dependemos del backend o de polling a iTunes
 */
export const getStreamMetadataWithArtwork = async (
  artist: string,
  track: string,
  currentArtwork?: string
): Promise<StreamMetadata> => {
  // Si ya tenemos artwork, no buscar de nuevo
  if (currentArtwork && currentArtwork.startsWith('http')) {
    return { artist, track, artworkUrl: currentArtwork };
  }

  // Buscar artwork en iTunes
  const artworkUrl = await searchItunesArtwork(artist, track);
  
  return {
    artist,
    track,
    artworkUrl: artworkUrl || undefined,
  };
};

/**
 * Verifica si la metadata ha cambiado
 */
export const hasMetadataChanged = (
  current: StreamMetadata,
  previous: StreamMetadata
): boolean => {
  return (
    current.artist !== previous.artist ||
    current.track !== previous.track
  );
};
