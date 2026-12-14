import { useState } from 'react';
import { enHomepage } from '../locales/en/homepage';
import { esHomepage } from '../locales/es/homepage';
import { LanguageContext } from './useLanguage';

const translations = {
  en: enHomepage,
  es: esHomepage,
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState('en');

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'en' ? 'es' : 'en'));
  };

  const t = translations[language] || translations.en;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}
