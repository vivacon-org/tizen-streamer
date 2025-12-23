import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ProviderProvider } from "@/presentation/context/ProviderContext";
import { SettingsProvider } from "@/presentation/context/SettingsContext";
import { config } from "@/config";

// Direct imports instead of lazy loading for single bundle
import Index from "@/presentation/pages/Index";
import MovieDetail from "@/presentation/pages/MovieDetail";
import Watch from "@/presentation/pages/Watch";
import Category from "@/presentation/pages/Category";
import Categories from "@/presentation/pages/Categories";
import AdvancedSearch from "@/presentation/pages/AdvancedSearch";
import Country from "@/presentation/pages/Country";
import MovieType from "@/presentation/pages/MovieType";
import Settings from "@/presentation/pages/Settings";
import Favorites from "@/presentation/pages/Favorites";
import History from "@/presentation/pages/History";
import NotFound from "@/presentation/pages/NotFound";

// Optimized query client for TV
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: config.cache.staleTime,
      gcTime: config.cache.gcTime,
      refetchOnWindowFocus: false,
      retry: 1,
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
          </BrowserRouter>
        </TooltipProvider>
      </SettingsProvider>
    </ProviderProvider>
  </QueryClientProvider>
);

export default App;
