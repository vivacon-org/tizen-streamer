// Voice Search Button Component
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { useVoiceSearch } from '@/presentation/hooks/useVoiceSearch';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface VoiceSearchButtonProps {
  onResult: (transcript: string) => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  language?: string;
}

export function VoiceSearchButton({ 
  onResult, 
  className,
  size = 'md',
  language
}: VoiceSearchButtonProps) {
  const { t, i18n } = useTranslation();
  
  // Use Vietnamese or English based on current language
  const speechLang = language || (i18n.language.startsWith('en') ? 'en-US' : 'vi-VN');
  
  const { isListening, isSupported, toggleListening } = useVoiceSearch({
    language: speechLang,
    onResult: (transcript) => {
      onResult(transcript);
      toast.success(`"${transcript}"`);
    },
    onError: (error) => {
      toast.error(error);
    },
  });

  if (!isSupported) {
    return null; // Don't show button if not supported
  }

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  return (
    <button
      type="button"
      onClick={toggleListening}
      className={cn(
        'flex items-center justify-center rounded-full transition-all duration-200',
        'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background',
        isListening 
          ? 'bg-red-500 text-white animate-pulse' 
          : 'bg-secondary hover:bg-primary hover:text-primary-foreground text-secondary-foreground',
        sizeClasses[size],
        className
      )}
      title={isListening ? t('voice.stop', 'Dừng') : t('voice.start', 'Tìm bằng giọng nói')}
      aria-label={isListening ? 'Stop voice search' : 'Start voice search'}
    >
      {isListening ? (
        <Mic className={cn(iconSizes[size], 'animate-pulse')} />
      ) : (
        <Mic className={iconSizes[size]} />
      )}
    </button>
  );
}
