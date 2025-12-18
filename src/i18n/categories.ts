// Category translations mapping slug to localized names
export const categoryTranslations: Record<string, { en: string; vi: string }> = {
  // Genres
  'hanh-dong': { en: 'Action', vi: 'Hành Động' },
  'tinh-cam': { en: 'Romance', vi: 'Tình Cảm' },
  'hai-huoc': { en: 'Comedy', vi: 'Hài Hước' },
  'co-trang': { en: 'Historical', vi: 'Cổ Trang' },
  'tam-ly': { en: 'Psychological', vi: 'Tâm Lý' },
  'hinh-su': { en: 'Crime', vi: 'Hình Sự' },
  'chien-tranh': { en: 'War', vi: 'Chiến Tranh' },
  'the-thao': { en: 'Sports', vi: 'Thể Thao' },
  'vo-thuat': { en: 'Martial Arts', vi: 'Võ Thuật' },
  'vien-tuong': { en: 'Sci-Fi', vi: 'Viễn Tưởng' },
  'phieu-luu': { en: 'Adventure', vi: 'Phiêu Lưu' },
  'khoa-hoc': { en: 'Science', vi: 'Khoa Học' },
  'kinh-di': { en: 'Horror', vi: 'Kinh Dị' },
  'am-nhac': { en: 'Music', vi: 'Âm Nhạc' },
  'than-thoai': { en: 'Mythology', vi: 'Thần Thoại' },
  'tai-lieu': { en: 'Documentary', vi: 'Tài Liệu' },
  'gia-dinh': { en: 'Family', vi: 'Gia Đình' },
  'chinh-kich': { en: 'Drama', vi: 'Chính Kịch' },
  'bi-an': { en: 'Mystery', vi: 'Bí Ẩn' },
  'hoc-duong': { en: 'School', vi: 'Học Đường' },
  'kinh-dien': { en: 'Classic', vi: 'Kinh Điển' },
  'phim-18': { en: '18+', vi: 'Phim 18+' },
  // Additional categories from API
  'mien-tay': { en: 'Western', vi: 'Miền Tây' },
  'tre-em': { en: 'Kids', vi: 'Trẻ Em' },
  'lich-su': { en: 'History', vi: 'Lịch Sử' },
  'kinh-dich': { en: 'Thriller', vi: 'Kinh Dịch' },
  'than-bi': { en: 'Supernatural', vi: 'Thần Bí' },
  'tv-show': { en: 'TV Show', vi: 'TV Show' },
  'show-truyen-hinh': { en: 'Reality Show', vi: 'Show Truyền Hình' },
  
  // Countries
  'trung-quoc': { en: 'China', vi: 'Trung Quốc' },
  'han-quoc': { en: 'South Korea', vi: 'Hàn Quốc' },
  'nhat-ban': { en: 'Japan', vi: 'Nhật Bản' },
  'thai-lan': { en: 'Thailand', vi: 'Thái Lan' },
  'au-my': { en: 'Western', vi: 'Âu Mỹ' },
  'dai-loan': { en: 'Taiwan', vi: 'Đài Loan' },
  'hong-kong': { en: 'Hong Kong', vi: 'Hồng Kông' },
  'an-do': { en: 'India', vi: 'Ấn Độ' },
  'anh': { en: 'UK', vi: 'Anh' },
  'phap': { en: 'France', vi: 'Pháp' },
  'canada': { en: 'Canada', vi: 'Canada' },
  'duc': { en: 'Germany', vi: 'Đức' },
  'tay-ban-nha': { en: 'Spain', vi: 'Tây Ban Nha' },
  'viet-nam': { en: 'Vietnam', vi: 'Việt Nam' },
  'indonesia': { en: 'Indonesia', vi: 'Indonesia' },
  'philippines': { en: 'Philippines', vi: 'Philippines' },
  'brazil': { en: 'Brazil', vi: 'Brazil' },
  'y': { en: 'Italy', vi: 'Ý' },
  'uc': { en: 'Australia', vi: 'Úc' },
  'nga': { en: 'Russia', vi: 'Nga' },
  'mexico': { en: 'Mexico', vi: 'Mexico' },
  'ba-lan': { en: 'Poland', vi: 'Ba Lan' },
  'malaysia': { en: 'Malaysia', vi: 'Malaysia' },
  'bo-dao-nha': { en: 'Portugal', vi: 'Bồ Đào Nha' },
  'thuy-dien': { en: 'Sweden', vi: 'Thụy Điển' },
  'ukraina': { en: 'Ukraine', vi: 'Ukraina' },
  'singapore': { en: 'Singapore', vi: 'Singapore' },
  
  // Movie types
  'phim-le': { en: 'Movies', vi: 'Phim Lẻ' },
  'phim-bo': { en: 'TV Series', vi: 'Phim Bộ' },
  'hoat-hinh': { en: 'Animation', vi: 'Hoạt Hình' },
  'tv-shows': { en: 'TV Shows', vi: 'TV Shows' },
  
  // Audio types
  'phim-long-tieng': { en: 'Dubbed (Lồng Tiếng)', vi: 'Phim Lồng Tiếng' },
  'phim-thuyet-minh': { en: 'Narrated (Thuyết Minh)', vi: 'Phim Thuyết Minh' },
};

export function getLocalizedCategory(slug: string, lang: string): string {
  const translation = categoryTranslations[slug];
  if (!translation) return slug;
  return lang.startsWith('en') ? translation.en : translation.vi;
}
