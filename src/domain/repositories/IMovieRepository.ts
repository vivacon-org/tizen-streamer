// Abstract repository interface - platform independent
import { Movie, MovieDetail, Category, PaginatedResult, Country } from '../entities';
import { EpisodeServer } from '../entities/Episode';

// Advanced search filter options
export interface AdvancedSearchFilters {
  keyword?: string;
  type?: string;        // phim-bo, phim-le, tv-shows, hoat-hinh
  category?: string;    // genre slug
  country?: string;     // country slug  
  year?: string;        // release year
  sortField?: 'modified.time' | '_id' | 'year';
  sortType?: 'asc' | 'desc';
  sortLang?: 'vietsub' | 'thuyet-minh' | 'long-tieng';
  limit?: number;       // max 64
  page?: number;
}

export interface IMovieRepository {
  // Fetch movies
  fetchNewMovies(page?: number): Promise<PaginatedResult<Movie>>;
  fetchSingleMovies(page?: number): Promise<PaginatedResult<Movie>>;
  fetchSeriesMovies(page?: number): Promise<PaginatedResult<Movie>>;
  fetchDubbedMovies(page?: number): Promise<PaginatedResult<Movie>>;
  fetchNarratedMovies(page?: number): Promise<PaginatedResult<Movie>>;
  fetchMoviesByType(type: string, page?: number): Promise<Movie[]>;
  fetchMoviesByCategory(categorySlug: string, page?: number): Promise<PaginatedResult<Movie>>;
  fetchMoviesByCountry(countrySlug: string, page?: number): Promise<PaginatedResult<Movie>>;
  
  // Advanced search with combined filters
  advancedSearch(filters: AdvancedSearchFilters): Promise<PaginatedResult<Movie>>;
  
  // Movie details
  fetchMovieDetail(slug: string): Promise<{ movie: MovieDetail; episodes: EpisodeServer[] }>;
  
  // Search & categories
  searchMovies(keyword: string, page?: number): Promise<PaginatedResult<Movie>>;
  fetchCategories(): Promise<Category[]>;
  fetchCountries(): Promise<Country[]>;
  
  // Image URL helper
  getImageUrl(path: string | undefined): string;
}

// Popular categories constant
export const POPULAR_CATEGORIES: Category[] = [
  { id: '1', name: 'Hành Động', slug: 'hanh-dong' },
  { id: '2', name: 'Viễn Tưởng', slug: 'vien-tuong' },
  { id: '3', name: 'Kinh Dị', slug: 'kinh-di' },
  { id: '4', name: 'Tình Cảm', slug: 'tinh-cam' },
  { id: '5', name: 'Hài Hước', slug: 'hai-huoc' },
  { id: '6', name: 'Hình Sự', slug: 'hinh-su' },
  { id: '7', name: 'Phiêu Lưu', slug: 'phieu-luu' },
  { id: '8', name: 'Võ Thuật', slug: 'vo-thuat' },
  { id: '9', name: 'Khoa Học', slug: 'khoa-hoc' },
  { id: '10', name: 'Chiến Tranh', slug: 'chien-tranh' },
  { id: '11', name: 'Tâm Lý', slug: 'tam-ly' },
  { id: '12', name: 'Thần Thoại', slug: 'than-thoai' },
];

// Popular countries constant
export const POPULAR_COUNTRIES: Country[] = [
  { id: '1', name: 'Hàn Quốc', slug: 'han-quoc' },
  { id: '2', name: 'Âu Mỹ', slug: 'au-my' },
  { id: '3', name: 'Trung Quốc', slug: 'trung-quoc' },
  { id: '4', name: 'Nhật Bản', slug: 'nhat-ban' },
  { id: '5', name: 'Thái Lan', slug: 'thai-lan' },
  { id: '6', name: 'Đài Loan', slug: 'dai-loan' },
  { id: '7', name: 'Hồng Kông', slug: 'hong-kong' },
  { id: '8', name: 'Ấn Độ', slug: 'an-do' },
  { id: '9', name: 'Anh', slug: 'anh' },
  { id: '10', name: 'Pháp', slug: 'phap' },
];
