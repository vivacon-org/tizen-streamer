// Provider Context - React context for movie provider management
import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { IMovieRepository } from '@/domain/repositories/IMovieRepository';
import { ProviderType, PROVIDERS } from '@/domain/repositories/ProviderFactory';
import { providerFactory } from '@/infrastructure/api/ProviderFactoryImpl';

interface ProviderContextType {
  currentProvider: ProviderType;
  repository: IMovieRepository;
  setProvider: (provider: ProviderType) => void;
  availableProviders: { id: ProviderType; name: string; description: string }[];
}

const ProviderContext = createContext<ProviderContextType | null>(null);

export function ProviderProvider({ children }: { children: React.ReactNode }) {
  const [currentProvider, setCurrentProvider] = useState<ProviderType>(
    providerFactory.getCurrentProvider()
  );

  const handleSetProvider = useCallback((provider: ProviderType) => {
    providerFactory.setProvider(provider);
    setCurrentProvider(provider);
  }, []);

  const repository = useMemo(
    () => providerFactory.getRepository(currentProvider),
    [currentProvider]
  );

  const value = useMemo(() => ({
    currentProvider,
    repository,
    setProvider: handleSetProvider,
    availableProviders: PROVIDERS,
  }), [currentProvider, repository, handleSetProvider]);

  return (
    <ProviderContext.Provider value={value}>
      {children}
    </ProviderContext.Provider>
  );
}

export function useProvider() {
  const context = useContext(ProviderContext);
  if (!context) {
    throw new Error('useProvider must be used within a ProviderProvider');
  }
  return context;
}

// Hook to get just the repository (most common use case)
export function useMovieRepository(): IMovieRepository {
  return useProvider().repository;
}
