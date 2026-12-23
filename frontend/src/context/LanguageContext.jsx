import { createContext, useContext, useState } from 'react';

const TRANSLATIONS = {
  en: {
    appTitle: 'School Bus & Van Management System',
    appSubtitle: 'Fleet & Fee Operations',
    systemHealthTitle: 'System Health & Diagnostics',
    systemHealthSubtitle: 'Live Express API and MongoDB connection verification',
    checkingApi: 'Checking API...',
    apiOffline: 'API Offline',
    apiConnected: 'API & DB Connected',
    apiDisconnected: 'API Online (DB Disconnected)',
    schoolOwner: 'School Owner',
    administrator: 'Administrator',
    language: 'Language',
  },
  mr: {
    appTitle: 'स्कूल बस आणि व्हॅन व्यवस्थापन प्रणाली',
    appSubtitle: 'वाहन आणि शुल्क व्यवस्थापन',
    systemHealthTitle: 'सिस्टम हेल्थ आणि निदान',
    systemHealthSubtitle: 'लाइव्ह Express API आणि MongoDB कनेक्शन तपासणी',
    checkingApi: 'API तपासत आहे...',
    apiOffline: 'API ऑफलाइन',
    apiConnected: 'API आणि DB कनेक्टेड',
    apiDisconnected: 'API ऑनलाइन (DB डिस्कनेक्टेड)',
    schoolOwner: 'शाळा मालक',
    administrator: 'प्रशासक',
    language: 'भाषा',
  },
  hi: {
    appTitle: 'स्कूल बस और वैन प्रबंधन प्रणाली',
    appSubtitle: 'वाहन और शुल्क संचालन',
    systemHealthTitle: 'सिस्टम हेल्थ और डायग्नोस्टिक्स',
    systemHealthSubtitle: 'लाइव Express API और MongoDB कनेक्शन सत्यापन',
    checkingApi: 'API जांच रहा है...',
    apiOffline: 'API ऑफलाइन',
    apiConnected: 'API और DB कनेक्टेड',
    apiDisconnected: 'API ऑनलाइन (DB डिस्कनेक्टेड)',
    schoolOwner: 'स्कूल मालिक',
    administrator: 'प्रशासक',
    language: 'भाषा',
  },
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    const saved = localStorage.getItem('app_language');
    return saved && TRANSLATIONS[saved] ? saved : 'en';
  });

  const setLanguage = (lang) => {
    if (!TRANSLATIONS[lang]) return;
    setLanguageState(lang);
    localStorage.setItem('app_language', lang);
  };

  const t = (key) => TRANSLATIONS[language]?.[key] ?? TRANSLATIONS.en[key] ?? key;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
