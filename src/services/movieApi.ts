// Movie API Service - phimapi.com
const API_BASE = 'https://phimapi.com';
const IMG_BASE = 'https://phimimg.com';

// Types
export interface Movie {
  _id: string;
  name: string;
  slug: string;
  origin_name: string;
  poster_url: string;
  thumb_url: string;
  year: number;
  type?: 'single' | 'series';
  time?: string;
  episode_current?: string;
  episode_total?: string;
  quality?: string;
  lang?: string;
  category?: Category[];
  country?: Country[];
  tmdb?: {
    type: string | null;
    id: string | null;
    vote_average: number;
  };
}

export interface MovieDetail extends Movie {
  content: string;
  status: string;
  trailer_url?: string;
  actor: string[];
  director: string[];
}

export interface Episode {
  name: string;
  slug: string;
  filename: string;
  link_embed: string;
  link_m3u8: string;
}

export interface EpisodeServer {
  server_name: string;
  server_data: Episode[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Country {
  id: string;
  name: string;
  slug: string;
}

export interface PaginationInfo {
  totalItems: number;
  totalItemsPerPage: number;
  currentPage: number;
  totalPages: number;
}

export interface MovieListResponse {
  status: boolean;
  msg: string;
  items: Movie[];
  pagination: PaginationInfo;
}

export interface MovieDetailResponse {
  status: boolean;
  msg: string;
  movie: MovieDetail;
  episodes: EpisodeServer[];
}

export interface CategoryListResponse {
  status: boolean;
  items: Category[];
}

// Helper to ensure full image URL
export function getImageUrl(path: string | undefined): string {
  if (!path) return '/placeholder.svg';
  if (path.startsWith('http')) return path;
  return `${IMG_BASE}/${path}`;
}

// API Functions
export async function fetchNewMovies(page: number = 1): Promise<MovieListResponse> {
  const response = await fetch(`${API_BASE}/danh-sach/phim-moi-cap-nhat?page=${page}`);
  if (!response.ok) throw new Error('Failed to fetch movies');
  return response.json();
}

export async function fetchSingleMovies(page: number = 1): Promise<{ items: Movie[]; pagination: PaginationInfo }> {
  const response = await fetch(`${API_BASE}/v1/api/danh-sach/phim-le?page=${page}`);
  if (!response.ok) throw new Error('Failed to fetch single movies');
  const data = await response.json();
  return {
    items: data.data.items.map((item: any) => ({
      ...item,
      poster_url: getImageUrl(item.poster_url),
      thumb_url: getImageUrl(item.thumb_url),
    })),
    pagination: data.data.params.pagination,
  };
}

export async function fetchSeriesMovies(page: number = 1): Promise<{ items: Movie[]; pagination: PaginationInfo }> {
  const response = await fetch(`${API_BASE}/v1/api/danh-sach/phim-bo?page=${page}`);
  if (!response.ok) throw new Error('Failed to fetch series');
  const data = await response.json();
  return {
    items: data.data.items.map((item: any) => ({
      ...item,
      poster_url: getImageUrl(item.poster_url),
      thumb_url: getImageUrl(item.thumb_url),
    })),
    pagination: data.data.params.pagination,
  };
}

export async function fetchMovieDetail(slug: string): Promise<{ movie: MovieDetail; episodes: EpisodeServer[] }> {
  const response = await fetch(`${API_BASE}/phim/${slug}`);
  if (!response.ok) throw new Error('Failed to fetch movie detail');
  const data: MovieDetailResponse = await response.json();
  return {
    movie: {
      ...data.movie,
      poster_url: getImageUrl(data.movie.poster_url),
      thumb_url: getImageUrl(data.movie.thumb_url),
    },
    episodes: data.episodes,
  };
}

export async function fetchCategories(): Promise<Category[]> {
  const response = await fetch(`${API_BASE}/the-loai`);
  if (!response.ok) throw new Error('Failed to fetch categories');
  return response.json();
}

export async function fetchMoviesByCategory(
  categorySlug: string,
  page: number = 1
): Promise<{ items: Movie[]; pagination: PaginationInfo }> {
  const response = await fetch(`${API_BASE}/v1/api/the-loai/${categorySlug}?page=${page}`);
  if (!response.ok) throw new Error('Failed to fetch movies by category');
  const data = await response.json();
  return {
    items: data.data.items.map((item: any) => ({
      ...item,
      poster_url: getImageUrl(item.poster_url),
      thumb_url: getImageUrl(item.thumb_url),
    })),
    pagination: data.data.params.pagination,
  };
}
export async function fetchMoviesByType(
  type: string,
  page: number = 1
): Promise<Movie[]> {
  const response = await fetch(`${API_BASE}/v1/api/danh-sach/${type}?page=${page}`);
  if (!response.ok) throw new Error('Failed to fetch movies by type');
  const data = await response.json();
  return data.data.items.map((item: any) => ({
    ...item,
    poster_url: getImageUrl(item.poster_url),
    thumb_url: getImageUrl(item.thumb_url),
  }));
}

export async function fetchMoviesByCountry(
  countrySlug: string,
  page: number = 1
): Promise<{ items: Movie[]; pagination: PaginationInfo }> {
  const response = await fetch(`${API_BASE}/v1/api/quoc-gia/${countrySlug}?page=${page}`);
  if (!response.ok) throw new Error('Failed to fetch movies by country');
  const data = await response.json();
  return {
    items: data.data.items.map((item: any) => ({
      ...item,
      poster_url: getImageUrl(item.poster_url),
      thumb_url: getImageUrl(item.thumb_url),
    })),
    pagination: data.data.params.pagination,
  };
}

export async function searchMovies(
  keyword: string,
  page: number = 1
): Promise<MovieListResponse> {
  const response = await fetch(`${API_BASE}/v1/api/tim-kiem?keyword=${encodeURIComponent(keyword)}&page=${page}`);
  if (!response.ok) throw new Error('Failed to search movies');
  const data = await response.json();
  return {
    status: data.status,
    msg: data.msg,
    items: data.data.items.map((item: any) => ({
      ...item,
      poster_url: getImageUrl(item.poster_url),
      thumb_url: getImageUrl(item.thumb_url),
    })),
    pagination: data.data.params.pagination,
  };
}

// Pre-defined popular categories for the home page
export const POPULAR_CATEGORIES = [
  { name: 'Hành Động', slug: 'hanh-dong' },
  { name: 'Viễn Tưởng', slug: 'vien-tuong' },
  { name: 'Kinh Dị', slug: 'kinh-di' },
  { name: 'Tình Cảm', slug: 'tinh-cam' },
  { name: 'Hài Hước', slug: 'hai-huoc' },
  { name: 'Hình Sự', slug: 'hinh-su' },
];

// Pre-defined popular countries
export const POPULAR_COUNTRIES = [
  { name: 'Hàn Quốc', slug: 'han-quoc' },
  { name: 'Âu Mỹ', slug: 'au-my' },
  { name: 'Trung Quốc', slug: 'trung-quoc' },
  { name: 'Nhật Bản', slug: 'nhat-ban' },
  { name: 'Thái Lan', slug: 'thai-lan' },
];
