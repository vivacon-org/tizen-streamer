// Settings Page for device preferences
import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Settings as SettingsIcon, Play, Volume2, VolumeX } from 'lucide-react';
import { useRemoteNavigation } from '@/presentation/hooks';
import { useSettings } from '@/presentation/context/SettingsContext';
import { Switch } from '@/components/ui/switch';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';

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

export default function Settings() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { settings, toggleAutoPlay, toggleMuted } = useSettings();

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
