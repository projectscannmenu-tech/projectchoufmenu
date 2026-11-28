import { useLanguage } from '../i18n/LanguageContext.jsx';

const languages = [
  { code: 'fr', label: 'FR' },
  { code: 'en', label: 'EN' },
  { code: 'ar', label: 'AR' },
];

export default function LanguageSwitcher({ className = '' }) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className={`inline-flex items-center rounded-lg bg-surface-container-low p-1 text-on-surface-variant ${className}`} role="group" aria-label={t('Langue')}>
      {languages.map(({ code, label }) => (
        <button
          key={code}
          type="button"
          aria-pressed={language === code}
          aria-label={label}
          onClick={() => setLanguage(code)}
          className={`rounded px-2 py-1 text-[11px] font-bold transition-colors ${language === code ? 'bg-white text-primary shadow-sm' : 'hover:text-on-surface'}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
