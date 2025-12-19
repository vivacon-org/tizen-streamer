import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import { ProviderProvider } from "@/presentation/context/ProviderContext";
import { SettingsProvider } from "@/presentation/context/SettingsContext";
import { config } from "@/config";

// Lazy load all pages for better initial load
const Index = lazy(() => import("@/presentation/pages/Index"));
const MovieDetail = lazy(() => import("@/presentation/pages/MovieDetail"));
const Watch = lazy(() => import("@/presentation/pages/Watch"));
const Category = lazy(() => import("@/presentation/pages/Category"));
const Categories = lazy(() => import("@/presentation/pages/Categories"));
const AdvancedSearch = lazy(() => import("@/presentation/pages/AdvancedSearch"));
const Country = lazy(() => import("@/presentation/pages/Country"));
const MovieType = lazy(() => import("@/presentation/pages/MovieType"));
const Settings = lazy(() => import("@/presentation/pages/Settings"));
const Favorites = lazy(() => import("@/presentation/pages/Favorites"));
const History = lazy(() => import("@/presentation/pages/History"));
const NotFound = lazy(() => import("@/presentation/pages/NotFound"));

// Loading fallback - minimal for TV
const PageLoader = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

// Optimized query client for TV - using config values
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: config.cache.staleTime,
      gcTime: config.cache.gcTime,
      refetchOnWindowFocus: false, // TV doesn't have window focus changes
      retry: 1, // Reduce retries for faster failure feedback
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ProviderProvider>
      <SettingsProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/movie/:slug" element={<MovieDetail />} />
                <Route path="/watch/:slug" element={<Watch />} />
                <Route path="/category/:slug" element={<Category />} />
                <Route path="/categories" element={<Categories />} />
                <Route path="/search" element={<AdvancedSearch />} />
                <Route path="/country/:slug" element={<Country />} />
                <Route path="/type/:type" element={<MovieType />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/favorites" element={<Favorites />} />
                <Route path="/history" element={<History />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </TooltipProvider>
      </SettingsProvider>
    </ProviderProvider>
  </QueryClientProvider>
);

export default App;
