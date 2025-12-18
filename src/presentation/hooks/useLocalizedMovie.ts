import { useTranslation } from 'react-i18next';
import { Movie } from '@/domain/entities';

/**
 * Hook to get localized movie name based on current language
 * - English: shows origin_name as primary, name as secondary
 * - Vietnamese: shows name as primary, origin_name as secondary
 */
export function useLocalizedMovie() {
  const { i18n } = useTranslation();
  const isEnglish = i18n.language?.startsWith('en');

  const getMovieName = (movie: Movie) => {
    if (isEnglish && movie.origin_name) {
      return movie.origin_name;
    }
    return movie.name;
  };

  const getSecondaryName = (movie: Movie) => {
    if (isEnglish) {
      return movie.name;
    }
    return movie.origin_name;
  };

  return { getMovieName, getSecondaryName, isEnglish };
}
