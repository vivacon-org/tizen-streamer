import { useTranslation } from 'react-i18next';
import { Movie, Category, Country } from '@/domain/entities';
import { getLocalizedCategory } from '@/i18n/categories';

/**
 * Hook to get localized movie info based on current language
 */
export function useLocalizedMovie() {
  const { i18n, t } = useTranslation();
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

  // Translate episode names: "Tập 01" -> "Ep 01"
  const getEpisodeName = (name: string) => {
    if (!isEnglish) return name;
    // Replace Vietnamese episode prefix with English
    return name
      .replace(/^Tập\s*/i, 'Ep ')
      .replace(/^Full$/i, 'Full')
      .replace(/^Tập Full$/i, 'Full Episode');
  };

  // Translate lang/subtitle info
  const getLangLabel = (langStr: string) => {
    if (!isEnglish) return langStr;
    return langStr
      .replace(/Vietsub/gi, t('detail.vietsub'))
      .replace(/Thuyết Minh/gi, t('detail.thuyetMinh'))
      .replace(/Lồng Tiếng/gi, 'Dubbed');
  };

  // Translate time format: "45 phút/tập" -> "45 min/ep"
  const getTimeLabel = (time: string) => {
    if (!isEnglish) return time;
    return time
      .replace(/phút\/tập/gi, 'min/ep')
      .replace(/phút/gi, 'min');
  };

  // Translate status
  const getStatusLabel = (status: string) => {
    if (status === 'completed') return t('detail.completed');
    if (status === 'ongoing') return t('detail.ongoing');
    if (!isEnglish) return status;
    return status
      .replace(/Hoàn Tất/gi, 'Completed')
      .replace(/Đang chiếu/gi, 'Ongoing');
  };

  return { 
    getMovieName, 
    getSecondaryName, 
    getCategoryName, 
    getEpisodeName,
    getLangLabel,
    getTimeLabel,
    getStatusLabel,
    isEnglish 
  };
}
