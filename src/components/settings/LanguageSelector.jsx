/**
 * LanguageSelector Component - Language preference selector
 */
import { Globe } from 'lucide-react';
import { cn } from '../../utils/cn';

const languages = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
  { code: 'pt', name: 'Português' },
  { code: 'it', name: 'Italiano' },
  { code: 'zh', name: '中文' },
  { code: 'ja', name: '日本語' },
  { code: 'ko', name: '한국어' },
  { code: 'ar', name: 'العربية' }
];

export function LanguageSelector({ currentLanguage, onChange, className }) {
  return (
    <div className={cn('space-y-3', className)}>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        Language
      </label>
      
      <div className="flex items-center space-x-3">
        <Globe className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        <select
          value={currentLanguage}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-whatsapp-green"
        >
          {languages.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.name}
            </option>
          ))}
        </select>
      </div>
      
      <p className="text-xs text-gray-500 dark:text-gray-400">
        The app uses Google Translate for language translation
      </p>
    </div>
  );
}

export default LanguageSelector;
