import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { translations } from './translations.js';

const LanguageContext = createContext(null);
const STORAGE_KEY = 'choufmenu-language';
const supportedLanguages = ['fr', 'en', 'ar'];

function getInitialLanguage() {
  const savedLanguage = window.localStorage.getItem(STORAGE_KEY);
  return supportedLanguages.includes(savedLanguage) ? savedLanguage : 'fr';
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(getInitialLanguage);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, language);
    document.documentElement.lang = language;
    document.title = tForLanguage(language, 'title');
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = tForLanguage(language, 'description');
  }, [language]);

  const value = useMemo(() => ({
    language,
    setLanguage(nextLanguage) {
      if (!supportedLanguages.includes(nextLanguage)) {
        throw new RangeError(`Unsupported language: ${nextLanguage}`);
      }
      setLanguage(nextLanguage);
    },
    t(key, values = {}) {
      return translate(language, key, values);
    },
  }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

function tForLanguage(language, key) {
  return translations[language]?.[key] ?? key;
}

function translate(language, key, values) {
  return Object.entries(values).reduce(
    (text, [name, value]) => text.replaceAll(`{${name}}`, String(value)),
    tForLanguage(language, key),
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}
