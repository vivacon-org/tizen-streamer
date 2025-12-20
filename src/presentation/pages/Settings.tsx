// Settings Page for device preferences
import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Settings as SettingsIcon, Play, Volume2, VolumeX, Layout, ChevronUp, ChevronDown, RotateCcw, Eye, EyeOff } from 'lucide-react';
import { useRemoteNavigation } from '@/presentation/hooks';
import { useSettings } from '@/presentation/context/SettingsContext';
import { Switch } from '@/components/ui/switch';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { config } from '@/config';

const SettingRow = memo(({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ElementType;
  title: string;
  description?: string;
  children: React.ReactNode;
}) => (
  <div className="flex items-center justify-between p-6 bg-card/50 rounded-xl">
    <div className="flex items-center gap-4">
      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
        <Icon className="w-6 h-6 text-primary" />
      </div>
      <div>
        <h3 className="text-tv-lg font-semibold">{title}</h3>
        {description && (
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        )}
      </div>
    </div>
    {children}
  </div>
));

SettingRow.displayName = 'SettingRow';

// Category Item for reordering
const CategoryItem = memo(({
  category,
  index,
  total,
  onToggle,
  onMove,
  label,
}: {
  category: { key: string; enabled: boolean };
  index: number;
  total: number;
  onToggle: () => void;
  onMove: (dir: 'up' | 'down') => void;
  label: string;
}) => (
  <div className={`flex items-center justify-between p-4 rounded-lg transition-colors ${
    category.enabled ? 'bg-card/50' : 'bg-card/20 opacity-60'
  }`}>
    <div className="flex items-center gap-3">
      <span className="w-6 text-center text-muted-foreground text-sm">{index + 1}</span>
      <span className={`font-medium ${!category.enabled && 'line-through'}`}>{label}</span>
    </div>
    <div className="flex items-center gap-2">
      {/* Move buttons */}
      <button
        onClick={() => onMove('up')}
        disabled={index === 0}
        className={`p-2 rounded-lg transition-colors ${
          index === 0 ? 'opacity-30 cursor-not-allowed' : 'hover:bg-white/10'
        }`}
      >
        <ChevronUp className="w-5 h-5" />
      </button>
      <button
        onClick={() => onMove('down')}
        disabled={index === total - 1}
        className={`p-2 rounded-lg transition-colors ${
          index === total - 1 ? 'opacity-30 cursor-not-allowed' : 'hover:bg-white/10'
        }`}
      >
        <ChevronDown className="w-5 h-5" />
      </button>
      {/* Toggle visibility */}
      <button
        onClick={onToggle}
        className={`p-2 rounded-lg transition-colors ${
          category.enabled ? 'text-primary hover:bg-primary/10' : 'text-muted-foreground hover:bg-white/10'
        }`}
      >
        {category.enabled ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
      </button>
    </div>
  </div>
));

CategoryItem.displayName = 'CategoryItem';

export default function Settings() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { settings, toggleAutoPlay, toggleMuted, toggleCategory, moveCategory, resetCategories } = useSettings();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  useRemoteNavigation({
    onBack: handleBack,
  });

  // Get label for category
  const getCategoryLabel = (key: string): string => {
    const available = config.homeCategories.available.find(c => c.key === key);
    if (available?.labelKey) {
      return t(available.labelKey);
    }
    return key;
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="px-tv-gutter py-tv-safe max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-10">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-tv-3xl font-bold flex items-center gap-3">
            <SettingsIcon className="w-8 h-8" />
            {t('settings.title')}
          </h1>
        </div>

        {/* Settings Groups */}
        <div className="space-y-8">
          {/* Playback Settings */}
          <section>
            <h2 className="text-tv-xl font-semibold mb-4 text-muted-foreground">
              {t('settings.playback')}
            </h2>
            <div className="space-y-4">
              <SettingRow
                icon={Play}
                title={t('settings.autoPlayTrailer')}
                description={t('settings.autoPlayTrailerDesc')}
              >
                <Switch
                  checked={settings.autoPlayTrailer}
                  onCheckedChange={toggleAutoPlay}
                />
              </SettingRow>

              {settings.autoPlayTrailer && (
                <SettingRow
                  icon={settings.autoPlayMuted ? VolumeX : Volume2}
                  title={t('settings.autoPlayMuted')}
                  description={t('settings.autoPlayMutedDesc')}
                >
                  <Switch
                    checked={settings.autoPlayMuted}
                    onCheckedChange={toggleMuted}
                  />
                </SettingRow>
              )}
            </div>
          </section>

          {/* Home Page Categories */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-tv-xl font-semibold text-muted-foreground flex items-center gap-2">
                <Layout className="w-5 h-5" />
                {t('settings.homeCategories')}
              </h2>
              <button
                onClick={resetCategories}
                className="flex items-center gap-2 px-4 py-2 text-sm text-muted-foreground hover:text-foreground 
                           bg-secondary/50 hover:bg-secondary rounded-lg transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                {t('settings.resetDefault')}
              </button>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              {t('settings.homeCategoriesDesc')}
            </p>
            <div className="space-y-2">
              {settings.homeCategories.map((cat, idx) => (
                <CategoryItem
                  key={cat.key}
                  category={cat}
                  index={idx}
                  total={settings.homeCategories.length}
                  onToggle={() => toggleCategory(cat.key)}
                  onMove={(dir) => moveCategory(cat.key, dir)}
                  label={getCategoryLabel(cat.key)}
                />
              ))}
            </div>
          </section>

          {/* Language Settings */}
          <section>
            <h2 className="text-tv-xl font-semibold mb-4 text-muted-foreground">
              {t('settings.language')}
            </h2>
            <div className="p-6 bg-card/50 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-tv-lg font-semibold">{t('settings.displayLanguage')}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {t('settings.displayLanguageDesc')}
                  </p>
                </div>
                <LanguageSwitcher />
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
