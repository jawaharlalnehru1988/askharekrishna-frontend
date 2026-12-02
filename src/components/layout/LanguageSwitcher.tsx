'use client';

import React from 'react';
import { useLanguage } from '../providers/LanguageContext';
import { Locale } from '@/lib/dictionaries';

export function LanguageSwitcher() {
    const { locale } = useLanguage();
    const [isNavigating, setIsNavigating] = React.useState(false);

    const switchLanguage = (nextLocale: Locale) => {
        if (isNavigating) return;
        if (nextLocale === locale) return;
        setIsNavigating(true);

        // 1. Set cookie for persistent language selection across sessions
        document.cookie = `askharekrishna-locale=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;

        // 2. Build target URL preserving current pathname and existing params
        const url = new URL(window.location.href);

        // If currently on a language subdomain (e.g. tamil.askharekrishna.com), consolidate to askharekrishna.com
        if (url.hostname.includes('askharekrishna.com')) {
            url.hostname = 'askharekrishna.com';
        }

        // If viewing a category in debate or etiquettes, translate the category parameter to nextLocale
        const currentCategory = url.searchParams.get('category');
        if (currentCategory && typeof window !== 'undefined') {
            try {
                const mapStr = sessionStorage.getItem('askharekrishna_category_translations');
                const map = (window as any).__categoryTranslations || (mapStr ? JSON.parse(mapStr) : null);
                if (map) {
                    const cleanParam = decodeURIComponent(currentCategory).replace(/\+/g, ' ').trim();
                    const transObj = map[cleanParam] || map[cleanParam.toLowerCase()];
                    if (transObj && transObj[nextLocale]) {
                        url.searchParams.set('category', transObj[nextLocale]);
                    }
                }
            } catch (e) {
                // ignore
            }
        }

        // Clean bare URL for English; explicit ?lang=... for regional languages
        url.searchParams.delete('language');
        if (nextLocale === 'en') {
            url.searchParams.delete('lang');
        } else {
            url.searchParams.set('lang', nextLocale);
        }

        window.location.href = url.toString();
    };

    return (
        <div
            className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border-light dark:border-neutral-700 bg-white/80 dark:bg-[#1a150c] text-xs font-bold text-text-main dark:text-white transition-colors ${
                isNavigating 
                ? 'opacity-50 cursor-not-allowed bg-surface-light dark:bg-surface-dark' 
                : 'hover:bg-surface-light dark:hover:bg-neutral-800 hover:border-primary/40'
            }`}
        >
            <span aria-hidden="true" className={`material-symbols-outlined text-base text-primary ${isNavigating ? 'animate-spin' : ''}`}>
                {isNavigating ? 'progress_activity' : 'language'}
            </span>
            <select
                value={locale}
                disabled={isNavigating}
                onChange={(e) => switchLanguage(e.target.value as Locale)}
                className="bg-transparent text-xs font-bold outline-none cursor-pointer text-text-main dark:text-white pr-1"
                aria-label="Select language"
            >
                <option value="en" className="text-black bg-white">English</option>
                <option value="ta" className="text-black bg-white">தமிழ்</option>
                <option value="hi" className="text-black bg-white">हिन्दी</option>
                <option value="kn" className="text-black bg-white">ಕನ್ನಡ</option>
                <option value="te" className="text-black bg-white">తెలుగు</option>
                <option value="ml" className="text-black bg-white">മലയാളം</option>
                <option value="bn" className="text-black bg-white">বাংলা</option>
            </select>
        </div>
    );
}
