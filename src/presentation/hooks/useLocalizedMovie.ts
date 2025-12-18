import { useTranslation } from 'react-i18next';
import { Movie, Category, Country } from '@/domain/entities';
import { getLocalizedCategory } from '@/i18n/categories';

/**
 * Hook to get localized movie info based on current language
 */
export function useLocalizedMovie() {
  const { i18n } = useTranslation();
  const lang = i18n.language || 'vi';
  const isEnglish = lang.startsWith('en');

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

  const getCategoryName = (category: Category | Country) => {
    return getLocalizedCategory(category.slug, lang) || category.name;
  };

  return { getMovieName, getSecondaryName, getCategoryName, isEnglish };
}
