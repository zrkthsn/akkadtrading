import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { translations, type TranslationKey } from '../i18n/translations';

export type Language = 'en' | 'ar' | 'ja' | 'de';

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: TranslationKey) => string;
    isRtl: boolean;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [language, setLanguageState] = useState<Language>(() => {
        const saved = localStorage.getItem('mantash-language') as Language | null;
        return saved && ['en', 'ar', 'ja', 'de'].includes(saved) ? saved : 'en';
    });

    const isRtl = language === 'ar';

    useEffect(() => {
        document.documentElement.lang = language;
        document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    }, [language, isRtl]);

    const setLanguage = useCallback((lang: Language) => {
        setLanguageState(lang);
        localStorage.setItem('mantash-language', lang);
    }, []);

    const t = useCallback((key: TranslationKey): string => {
        return translations[language][key] ?? translations['en'][key] ?? key;
    }, [language]);

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t, isRtl }}>
            {children}
        </LanguageContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useLanguage = (): LanguageContextType => {
    const ctx = useContext(LanguageContext);
    if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
    return ctx;
};
