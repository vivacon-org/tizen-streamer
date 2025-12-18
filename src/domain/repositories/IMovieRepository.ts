// Abstract repository interface - platform independent
import { Movie, MovieDetail, Category, PaginatedResult } from '../entities';
import { EpisodeServer } from '../entities/Episode';

export interface IMovieRepository {
  // Fetch movies
  fetchNewMovies(page?: number): Promise<PaginatedResult<Movie>>;
  fetchSingleMovies(page?: number): Promise<PaginatedResult<Movie>>;
  fetchSeriesMovies(page?: number): Promise<PaginatedResult<Movie>>;
  fetchMoviesByType(type: string, page?: number): Promise<Movie[]>;
  fetchMoviesByCategory(categorySlug: string, page?: number): Promise<PaginatedResult<Movie>>;
  fetchMoviesByCountry(countrySlug: string, page?: number): Promise<PaginatedResult<Movie>>;
  
  // Movie details
  fetchMovieDetail(slug: string): Promise<{ movie: MovieDetail; episodes: EpisodeServer[] }>;
  
  // Search & categories
  searchMovies(keyword: string, page?: number): Promise<PaginatedResult<Movie>>;
  fetchCategories(): Promise<Category[]>;
  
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
];

// Popular countries constant
export const POPULAR_COUNTRIES = [
  { id: '1', name: 'Hàn Quốc', slug: 'han-quoc' },
  { id: '2', name: 'Âu Mỹ', slug: 'au-my' },
  { id: '3', name: 'Trung Quốc', slug: 'trung-quoc' },
  { id: '4', name: 'Nhật Bản', slug: 'nhat-ban' },
  { id: '5', name: 'Thái Lan', slug: 'thai-lan' },
];
