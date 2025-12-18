// Provider Factory - allows switching between movie providers
import { IMovieRepository } from './IMovieRepository';

export type ProviderType = 'phimapi' | 'ophim' | 'kkphim';

export interface IProviderFactory {
  getRepository(provider?: ProviderType): IMovieRepository;
  getCurrentProvider(): ProviderType;
  setProvider(provider: ProviderType): void;
  getAvailableProviders(): { id: ProviderType; name: string }[];
}

// Provider configuration
export const PROVIDERS: { id: ProviderType; name: string; description: string }[] = [
  { id: 'phimapi', name: 'PhimAPI', description: 'Nguồn phim chính' },
  { id: 'ophim', name: 'OPhim', description: 'Nguồn phim dự phòng' },
  { id: 'kkphim', name: 'KKPhim', description: 'Nguồn phim Hàn Quốc' },
];
