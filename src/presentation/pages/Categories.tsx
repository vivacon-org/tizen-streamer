// Categories Exploration Page
import { memo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Grid3X3, Globe, Film, Tv, Mic, MessageSquare } from 'lucide-react';
import { useMovieRepository } from '@/presentation/context/ProviderContext';
import { useRemoteNavigation, useLocalizedMovie, useGoBack } from '@/presentation/hooks';
import { POPULAR_CATEGORIES, POPULAR_COUNTRIES } from '@/domain/repositories/IMovieRepository';

const CategoryCard = memo(({ 
  name, 
  slug, 
  icon: Icon,
  onClick 
}: { 
  name: string; 
  slug: string;
  icon?: React.ElementType;
  onClick: (slug: string) => void;
}) => (
  <button
    onClick={() => onClick(slug)}
    className="group p-6 rounded-xl bg-card/50 hover:bg-primary hover:text-primary-foreground 
               transition-all duration-200 text-left focus:outline-none focus:ring-2 
               focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
  >
    {Icon && <Icon className="w-8 h-8 mb-3 opacity-60 group-hover:opacity-100" />}
    <h3 className="text-tv-lg font-semibold">{name}</h3>
  </button>
));

CategoryCard.displayName = 'CategoryCard';

// Audio type categories
const AUDIO_TYPES = [
  { id: 'phim-long-tieng', name: 'Phim Lồng Tiếng', nameEn: 'Dubbed (Lồng Tiếng)', slug: 'phim-long-tieng', icon: Mic },
  { id: 'phim-thuyet-minh', name: 'Phim Thuyết Minh', nameEn: 'Narrated (Thuyết Minh)', slug: 'phim-thuyet-minh', icon: MessageSquare },
];

export default function Categories() {
  const navigate = useNavigate();
  const goBack = useGoBack();
  const { t, i18n } = useTranslation();
  const { getCategoryName } = useLocalizedMovie();
  const repository = useMovieRepository();

  const { data: apiCategories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => repository.fetchCategories(),
    staleTime: 10 * 60 * 1000,
  });

  useRemoteNavigation({
    onBack: goBack,
  });

  const handleCategoryClick = useCallback((slug: string) => {
    navigate(`/category/${slug}`);
  }, [navigate]);

  const handleCountryClick = useCallback((slug: string) => {
    navigate(`/country/${slug}`);
  }, [navigate]);

  const handleTypeClick = useCallback((type: string) => {
    navigate(`/type/${type}`);
  }, [navigate]);

  // Combine API categories with popular ones
  const allCategories = apiCategories || POPULAR_CATEGORIES;
  const isEnglish = i18n.language.startsWith('en');

  return (
    <div className="min-h-screen bg-background">
      <div className="px-tv-gutter py-tv-safe">
        {/* Header */}
        <div className="flex items-center gap-4 mb-10">
          <button
            onClick={goBack}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-tv-3xl font-bold">{t('categories.title')}</h1>
        </div>

        {/* Movie Types */}
        <section className="mb-12">
          <h2 className="text-tv-xl font-semibold mb-6 flex items-center gap-2">
            <Film className="w-6 h-6" />
            {t('categories.byType')}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <CategoryCard
              name={t('categories.singleMovie')}
              slug="phim-le"
              icon={Film}
              onClick={handleTypeClick}
            />
            <CategoryCard
              name={t('categories.series')}
              slug="phim-bo"
              icon={Tv}
              onClick={handleTypeClick}
            />
            <CategoryCard
              name={t('categories.anime')}
              slug="hoathinh"
              icon={Grid3X3}
              onClick={handleTypeClick}
            />
            <CategoryCard
              name="TV Shows"
              slug="tv-shows"
              icon={Tv}
              onClick={handleTypeClick}
            />
          </div>
        </section>

        {/* Audio Types - Lồng Tiếng & Thuyết Minh */}
        <section className="mb-12">
          <h2 className="text-tv-xl font-semibold mb-6 flex items-center gap-2">
            <Mic className="w-6 h-6" />
            {t('categories.byAudio')}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {AUDIO_TYPES.map((audio) => (
              <CategoryCard
                key={audio.id}
                name={isEnglish ? audio.nameEn : audio.name}
                slug={audio.slug}
                icon={audio.icon}
                onClick={handleTypeClick}
              />
            ))}
          </div>
        </section>

        {/* Categories/Genres */}
        <section className="mb-12">
          <h2 className="text-tv-xl font-semibold mb-6 flex items-center gap-2">
            <Grid3X3 className="w-6 h-6" />
            {t('categories.byGenre')}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {allCategories.map((cat) => (
              <CategoryCard
                key={cat.id || cat.slug}
                name={getCategoryName(cat)}
                slug={cat.slug}
                onClick={handleCategoryClick}
              />
            ))}
          </div>
        </section>

        {/* Countries */}
        <section className="mb-12">
          <h2 className="text-tv-xl font-semibold mb-6 flex items-center gap-2">
            <Globe className="w-6 h-6" />
            {t('categories.byCountry')}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {POPULAR_COUNTRIES.map((country) => (
              <CategoryCard
                key={country.id}
                name={getCategoryName(country)}
                slug={country.slug}
                icon={Globe}
                onClick={handleCountryClick}
              />
            ))}
          </div>
        </section>

        {/* Quick Link to Advanced Search */}
        <section>
          <button
            onClick={() => navigate('/search')}
            className="w-full p-6 rounded-xl bg-primary/10 hover:bg-primary/20 
                       transition-colors text-center"
          >
            <h3 className="text-tv-lg font-semibold">{t('nav.advancedSearch')}</h3>
            <p className="text-muted-foreground mt-2">
              {t('search.placeholder')}
            </p>
          </button>
        </section>
      </div>
    </div>
  );
}
