// Provider Factory Implementation
import { IMovieRepository } from '@/domain/repositories/IMovieRepository';
import { IProviderFactory, ProviderType, PROVIDERS } from '@/domain/repositories/ProviderFactory';
import { PhimApiRepository } from './PhimApiRepository';

class ProviderFactoryImpl implements IProviderFactory {
  private currentProvider: ProviderType = 'phimapi';
  private repositories: Map<ProviderType, IMovieRepository> = new Map();

  constructor() {
    // Load saved provider preference
    const saved = typeof localStorage !== 'undefined' 
      ? localStorage.getItem('movieProvider') as ProviderType 
      : null;
    if (saved && PROVIDERS.some(p => p.id === saved)) {
      this.currentProvider = saved;
    }
    
    // Initialize default repository
    this.repositories.set('phimapi', new PhimApiRepository());
  }

  getRepository(provider?: ProviderType): IMovieRepository {
    const targetProvider = provider || this.currentProvider;
    
    // Lazy initialization of repositories
    if (!this.repositories.has(targetProvider)) {
      // For now, all providers use same implementation
      // In future, each provider will have its own class
      this.repositories.set(targetProvider, new PhimApiRepository());
    }
    
    return this.repositories.get(targetProvider)!;
  }

  getCurrentProvider(): ProviderType {
    return this.currentProvider;
  }

  setProvider(provider: ProviderType): void {
    this.currentProvider = provider;
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('movieProvider', provider);
    }
  }

  getAvailableProviders(): { id: ProviderType; name: string }[] {
    return PROVIDERS.map(({ id, name }) => ({ id, name }));
  }
}

// Singleton instance
export const providerFactory = new ProviderFactoryImpl();

// Convenience export for current repository
export const getMovieRepository = () => providerFactory.getRepository();
