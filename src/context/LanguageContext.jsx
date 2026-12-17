/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useState, useContext, useEffect } from 'react';
import translations from '../translations.json';
import { createTranslator } from '../i18n';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState(() => {
        return localStorage.getItem('appLanguage') || 'en';
    });

    useEffect(() => {
        localStorage.setItem('appLanguage', language);
        document.documentElement.lang = language;
    }, [language]);

    const i18nTranslate = createTranslator(language);

    // Preserve existing translation behavior while introducing new i18n catalogs.
    const t = (key, params) => {
        const translated = i18nTranslate(key, params);
        if (translated !== key) return translated;

        const keys = key.split('.');
        let val = translations[language];
        for (const k of keys) {
            if (val === undefined) break;
            val = val[k];
        }
        return val || key;
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useTranslation = () => {
    return useContext(LanguageContext);
};
