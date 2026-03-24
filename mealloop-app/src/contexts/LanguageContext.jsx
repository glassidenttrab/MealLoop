import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations } from '../i18n/translations';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
    // 기본 언어는 한국어('kr'), localStorage에 저장된 값이 있으면 사용
    const [language, setLanguage] = useState(localStorage.getItem('language') || 'kr');

    useEffect(() => {
        localStorage.setItem('language', language);
    }, [language]);

    // 번역 함수: 'auth.welcome' 같은 키를 받아 현재 언어의 텍스트 반환
    const t = (keyPath) => {
        const keys = keyPath.split('.');
        let result = translations[language];
        
        for (const key of keys) {
            if (result && result[key]) {
                result = result[key];
            } else {
                // 키를 찾지 못하면 기본값으로 영문에서 찾거나 키 자체를 반환
                let fallback = translations['en'];
                for (const fKey of keys) {
                    fallback = fallback ? fallback[fKey] : null;
                }
                return fallback || keyPath;
            }
        }
        return result;
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
}
