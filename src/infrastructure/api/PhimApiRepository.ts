// PhimAPI implementation of IMovieRepository
import { 
  IMovieRepository, 
  Movie, 
  MovieDetail, 
  Category,
  Country,
  PaginatedResult,
  EpisodeServer 
} from '@/domain';

const API_BASE = 'https://phimapi.com';
const IMG_BASE = 'https://phimimg.com';

export class PhimApiRepository implements IMovieRepository {
  getImageUrl(path: string | undefined): string {
    if (!path) return '/placeholder.svg';
    if (path.startsWith('http')) return path;
    return `${IMG_BASE}/${path}`;
  }

  private mapMovieImages(item: any): Movie {
    return {
      ...item,
      poster_url: this.getImageUrl(item.poster_url),
      thumb_url: this.getImageUrl(item.thumb_url),
    };
  }

  async fetchNewMovies(page: number = 1): Promise<PaginatedResult<Movie>> {
    const response = await fetch(`${API_BASE}/danh-sach/phim-moi-cap-nhat?page=${page}`);
    if (!response.ok) throw new Error('Failed to fetch movies');
    const data = await response.json();
    return {
      items: data.items.map((item: any) => this.mapMovieImages(item)),
      pagination: data.pagination,
    };
  }

  async fetchSingleMovies(page: number = 1): Promise<PaginatedResult<Movie>> {
    const response = await fetch(`${API_BASE}/v1/api/danh-sach/phim-le?page=${page}`);
    if (!response.ok) throw new Error('Failed to fetch single movies');
    const data = await response.json();
    return {
      items: data.data.items.map((item: any) => this.mapMovieImages(item)),
      pagination: data.data.params?.pagination || { totalItems: 0, totalItemsPerPage: 10, currentPage: page, totalPages: 1 },
    };
  }

  async fetchSeriesMovies(page: number = 1): Promise<PaginatedResult<Movie>> {
    const response = await fetch(`${API_BASE}/v1/api/danh-sach/phim-bo?page=${page}`);
    if (!response.ok) throw new Error('Failed to fetch series');
    const data = await response.json();
    return {
      items: data.data.items.map((item: any) => this.mapMovieImages(item)),
      pagination: data.data.params?.pagination || { totalItems: 0, totalItemsPerPage: 10, currentPage: page, totalPages: 1 },
    };
  }

  async fetchDubbedMovies(page: number = 1): Promise<PaginatedResult<Movie>> {
    // Lồng Tiếng - Voice-over dubbing
    const response = await fetch(`${API_BASE}/v1/api/danh-sach/phim-long-tieng?page=${page}`);
    if (!response.ok) throw new Error('Failed to fetch dubbed movies');
    const data = await response.json();
    return {
      items: data.data.items.map((item: any) => this.mapMovieImages(item)),
      pagination: data.data.params?.pagination || { totalItems: 0, totalItemsPerPage: 10, currentPage: page, totalPages: 1 },
    };
  }

  async fetchNarratedMovies(page: number = 1): Promise<PaginatedResult<Movie>> {
    // Thuyết Minh - Narrated/Commentary dubbing
    const response = await fetch(`${API_BASE}/v1/api/danh-sach/phim-thuyet-minh?page=${page}`);
    if (!response.ok) throw new Error('Failed to fetch narrated movies');
    const data = await response.json();
    return {
      items: data.data.items.map((item: any) => this.mapMovieImages(item)),
      pagination: data.data.params?.pagination || { totalItems: 0, totalItemsPerPage: 10, currentPage: page, totalPages: 1 },
    };
  }

  async fetchMoviesByType(type: string, page: number = 1): Promise<Movie[]> {
    const response = await fetch(`${API_BASE}/v1/api/danh-sach/${type}?page=${page}`);
    if (!response.ok) throw new Error('Failed to fetch movies by type');
    const data = await response.json();
    return data.data.items.map((item: any) => this.mapMovieImages(item));
  }

  async fetchMoviesByCategory(categorySlug: string, page: number = 1): Promise<PaginatedResult<Movie>> {
    const response = await fetch(`${API_BASE}/v1/api/the-loai/${categorySlug}?page=${page}`);
    if (!response.ok) throw new Error('Failed to fetch movies by category');
    const data = await response.json();
    return {
      items: data.data.items.map((item: any) => this.mapMovieImages(item)),
      pagination: data.data.params?.pagination || { totalItems: 0, totalItemsPerPage: 10, currentPage: page, totalPages: 1 },
    };
  }

  async fetchMoviesByCountry(countrySlug: string, page: number = 1): Promise<PaginatedResult<Movie>> {
    const response = await fetch(`${API_BASE}/v1/api/quoc-gia/${countrySlug}?page=${page}`);
    if (!response.ok) throw new Error('Failed to fetch movies by country');
    const data = await response.json();
    return {
      items: data.data.items.map((item: any) => this.mapMovieImages(item)),
      pagination: data.data.params?.pagination || { totalItems: 0, totalItemsPerPage: 10, currentPage: page, totalPages: 1 },
    };
  }

  async fetchMovieDetail(slug: string): Promise<{ movie: MovieDetail; episodes: EpisodeServer[] }> {
    const response = await fetch(`${API_BASE}/phim/${slug}`);
    if (!response.ok) throw new Error('Failed to fetch movie detail');
    const data = await response.json();
    return {
      movie: {
        ...data.movie,
        poster_url: this.getImageUrl(data.movie.poster_url),
        thumb_url: this.getImageUrl(data.movie.thumb_url),
      },
      episodes: data.episodes,
    };
  }

  async searchMovies(keyword: string, page: number = 1): Promise<PaginatedResult<Movie>> {
    const response = await fetch(`${API_BASE}/v1/api/tim-kiem?keyword=${encodeURIComponent(keyword)}&page=${page}`);
    if (!response.ok) throw new Error('Failed to search movies');
    const data = await response.json();
    return {
      items: data.data.items.map((item: any) => this.mapMovieImages(item)),
      pagination: data.data.params?.pagination || { totalItems: 0, totalItemsPerPage: 10, currentPage: page, totalPages: 1 },
    };
  }

  async fetchCategories(): Promise<Category[]> {
    const response = await fetch(`${API_BASE}/the-loai`);
    if (!response.ok) throw new Error('Failed to fetch categories');
    return response.json();
  }

  async fetchCountries(): Promise<Country[]> {
    const response = await fetch(`${API_BASE}/quoc-gia`);
    if (!response.ok) throw new Error('Failed to fetch countries');
    return response.json();
  }
}

// Singleton instance
export const movieRepository = new PhimApiRepository();
