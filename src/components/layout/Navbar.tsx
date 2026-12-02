'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useLanguage } from '../providers/LanguageContext';
import { useTheme } from '../providers/ThemeProvider';

import { LanguageSwitcher } from './LanguageSwitcher';
import { ProgramAnnouncementBanner } from './ProgramAnnouncementBanner';
import { SubscriberFormModal } from '../subscribers/SubscriberFormModal';
import { NavbarSearch } from './NavbarSearch';

import axios from 'axios';
import Image from 'next/image';
import { 
  Menu, 
  User, 
  X, 
  Home, 
  Scale, 
  Flame, 
  Calendar, 
  ShieldCheck, 
  Sparkles, 
  HeartHandshake, 
  BookOpen, 
  Baby, 
  Video 
} from 'lucide-react';
import logo from '@/app/askharekrishnalogo.jpg';

interface Story {
  id: number;
  mainTopic: string;
  subTopic: string;
  article: string;
  slug: string;
}

interface StoryTopicGroup {
  name: string;
  articleList: Story[];
}

const SUBSCRIBER_NAME_KEY = 'askharekrishna-subscriber-name';
const SUBSCRIBER_PICTURE_KEY = 'askharekrishna-subscriber-picture';
const SUBSCRIBER_EMAIL_KEY = 'askharekrishna-subscriber-email';

const NAV_CALENDAR_LABELS: Record<string, string> = {
  kn: 'ಕ್ಯಾಲೆಂಡರ್',
  ta: 'நாட்காட்டி',
  hi: 'पंचांग',
  te: 'క్యాలెಂಡర్',
  ml: 'കലണ്ടർ',
  bn: 'পঞ্জিকা',
  en: 'Calendar',
};

const NAV_DIKSHA_LABELS: Record<string, string> = {
  kn: 'ದೀಕ್ಷಾ ವಿಧಾನ',
  ta: 'தீட்சை முறை',
  hi: 'दीक्षा प्रक्रिया',
  te: 'దీక్షా విధానం',
  ml: 'ദീക്ഷാ ക്രമം',
  bn: 'দীক্ষা পদ্ধতি',
  en: 'Diksha Process',
};

const NAV_MOBILE_CALENDAR_LABELS: Record<string, string> = {
  kn: 'ವೈಷ್ಣವ ಕ್ಯಾಲೆಂಡರ್',
  ta: 'வைஷ்ணவ நாட்காட்டி',
  hi: 'वैष्णव पंचांग',
  te: 'వైష్ಣవ క్యాలెండర్',
  ml: 'വൈഷ്ണവ കലണ്ടർ',
  bn: 'বৈষ্ণব পঞ্জিকা',
  en: 'Vaishnava Calendar',
};

const NAV_MOBILE_DIKSHA_LABELS: Record<string, string> = {
  kn: 'ಇಸ್ಕಾನ್ ದೀಕ್ಷಾ ವಿಧಾನ',
  ta: 'இஸ்கானில் தீட்சை முறை',
  hi: 'इस्कॉन दीक्षा प्रक्रिया',
  te: 'ఇస్కాన్ దీక్షా విధానం',
  ml: 'ഇസ്‌കോൺ ദീക്ഷാ രീതി',
  bn: 'ইস্কন দীক্ষা পদ্ধতি',
  en: 'The Process of Diksha',
};

const NAV_DEBATE_SHORT_LABELS: Record<string, string> = {
  kn: 'ವಿವಾದಗಳು',
  ta: 'விவாதங்கள்',
  hi: 'वाद-विवाद',
  te: 'చర్చలు',
  ml: 'സംവാദങ്ങൾ',
  bn: 'বিতর্ক',
  en: 'Debates',
};

const NAV_POOJA_SHORT_LABELS: Record<string, string> = {
  kn: 'ಪೂಜಾ ವಿಧಿಗಳು',
  ta: 'பூஜை முறைகள்',
  hi: 'पूजा विधियाँ',
  te: 'పూజా విధులు',
  ml: 'പൂജാ വിധികൾ',
  bn: 'পূজা বিধি',
  en: 'Pooja Vidhis',
};

const NAV_MOBILE_DEBATE_LABELS: Record<string, string> = {
  kn: 'ತಾರ್ಕಿಕ ವಿವಾದಗಳು',
  ta: 'தத்துவ விவாதங்கள்',
  hi: 'तर्क एवं वाद-विवाद',
  te: 'తాత్విక చర్చలు',
  ml: 'ദാർശനിക സംവാദങ്ങൾ',
  bn: 'দার্শনিক বিতর্ক',
  en: 'Debate & Philosophy',
};

const NAV_MOBILE_POOJA_LABELS: Record<string, string> = {
  kn: 'ಪೂಜಾ ವಿಧಿಗಳು',
  ta: 'பூஜை முறைகள்',
  hi: 'पूजा विधियाँ',
  te: 'పూజా విధులు',
  ml: 'പൂജാ വിധികൾ',
  bn: 'পূজা বিধি',
  en: 'Pooja Vidhis',
};

const NAV_MOBILE_ETIQUETTE_LABELS: Record<string, string> = {
  kn: 'ವೈಷ್ಣವ ಸದಾಚಾರ',
  ta: 'வைஷ்ணவ ஆசாரங்கள்',
  hi: 'वैष्णव सदाचार',
  te: 'వైష్ణవ సదాచారం',
  ml: 'വൈഷ്ണവ ആചാരങ്ങൾ',
  bn: 'বৈষ্ণব সদাচার',
  en: 'Vaishnava Etiquettes',
};

const NAV_MOBILE_FESTIVAL_LABELS: Record<string, string> = {
  kn: 'ಹಬ್ಬಗಳ ವಿಶೇಷತೆ',
  ta: 'பண்டிகை விளக்கங்கள்',
  hi: 'त्योहार एवं उत्सव',
  te: 'పండుగ విశేషాలు',
  ml: 'ഉത്സവ വിശേഷങ്ങൾ',
  bn: 'উৎসবের তাৎপর্য',
  en: 'Festival Insights',
};

const NAV_MOBILE_GITA_LABELS: Record<string, string> = {
  kn: 'ಭಗವದ್ಗೀತೆ',
  ta: 'பகவத் கீதை',
  hi: 'भगवद्गीता',
  te: 'భగవద్గీత',
  ml: 'ഭഗവദ്ഗീത',
  bn: 'শ্রীমদ্ভগবদ্গীতা',
  en: 'Bhagavad Gita',
};

const NAV_MOBILE_BABY_NAMES_LABELS: Record<string, string> = {
  kn: 'ಆಧ್ಯಾತ್ಮಿಕ ನಾಮಕರಣ',
  ta: 'ஆன்மீகக் குழந்தை பெயர்கள்',
  hi: 'आध्यात्मिक नाम',
  te: 'ఆధ్యాత్మిక నామకరణం',
  ml: 'ആത്മീയ നാമങ്ങൾ',
  bn: 'আধ্যাত্মিক নাম',
  en: 'Spiritual Baby Names',
};

const NAV_MENU_LABELS: Record<string, string> = {
  kn: 'ಮೆನು',
  ta: 'மெனு',
  hi: 'मेनू',
  te: 'మెనూ',
  ml: 'മെനു',
  bn: 'মেনু',
  en: 'Menu',
};

const NAV_SECTIONS_LABELS: Record<string, string> = {
  kn: 'ಎಲ್ಲಾ ವಿಭಾಗಗಳು',
  ta: 'அனைத்துப் பிரிவுகள்',
  hi: 'सभी अनुभाग',
  te: 'అన్ని విభాగాలు',
  ml: 'എല്ലാ വിഭാഗങ്ങളും',
  bn: 'সকল বিভাগ',
  en: 'All Sections',
};

export function Navbar() {
  const { dictionary, locale } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { navbar: t } = dictionary;
  const router = useRouter();
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isStoriesOpen, setIsStoriesOpen] = useState(false);
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [topics, setTopics] = useState<StoryTopicGroup[]>([]);
  const [subscriberInitial, setSubscriberInitial] = useState<string | null>(null);
  const [subscriberName, setSubscriberName] = useState<string>('');
  const [subscriberPicture, setSubscriberPicture] = useState<string>('');
  const headerRef = useRef<HTMLElement>(null);
  const storiesDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncSubscriberBadge = () => {
      const savedName = window.localStorage.getItem(SUBSCRIBER_NAME_KEY) || '';
      const savedEmail = window.localStorage.getItem(SUBSCRIBER_EMAIL_KEY) || '';
      const savedPicture = window.localStorage.getItem(SUBSCRIBER_PICTURE_KEY) || '';
      const trimmedName = (savedName || savedEmail).trim();
      const firstLetter = trimmedName ? trimmedName.charAt(0).toUpperCase() : null;
      setSubscriberName(savedName || savedEmail);
      setSubscriberPicture(savedPicture);
      setSubscriberInitial(firstLetter);
    };

    syncSubscriberBadge();
    window.addEventListener('subscriber-updated', syncSubscriberBadge);
    window.addEventListener('storage', syncSubscriberBadge);

    return () => {
      window.removeEventListener('subscriber-updated', syncSubscriberBadge);
      window.removeEventListener('storage', syncSubscriberBadge);
    };
  }, []);

  useEffect(() => {
    const fetchStories = async () => {
      try {
        const response = await axios.get(`https://api.askharekrishna.com/api/v1/stories/articles/?language=${locale}`);
        const data = Array.isArray(response.data) ? response.data : (response.data.results || []);
        setTopics(data);
      } catch (err) {
        console.error('Navbar stories fetch failed:', err);
      }
    };
    fetchStories();
  }, [locale]);

  // Close menu and dropdown when clicking outside or pressing Escape
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
      if (storiesDropdownRef.current && !storiesDropdownRef.current.contains(event.target as Node)) {
        setIsStoriesOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        setIsStoriesOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const isHomeActive = pathname === '/';
  const isDebateActive = pathname?.startsWith('/debate');
  const isStoriesActive = pathname?.startsWith('/stories');

  return (
    <header ref={headerRef} className={`sticky top-0 ${showLoginForm ? 'z-[10000]' : 'z-50'} w-full bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-md border-b border-[#f3efe7] dark:border-neutral-800 transition-colors duration-200`}>
      <ProgramAnnouncementBanner />
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 lg:gap-4 h-16 lg:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 cursor-pointer group shrink-0">
            <div className="size-11 sm:size-13 transition-transform group-hover:scale-105 overflow-hidden rounded-full border-2 border-primary/10 shadow-sm">
              <Image 
                src={logo} 
                alt="Ask Hare Krishna" 
                className="h-full w-full object-cover"
                priority
              />
            </div>
          </Link>

          {/* Desktop Primary Nav: Strictly 3 tabs + Menu Bar button */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-4 xl:gap-5 shrink-0">
            <Link
              href="/"
              aria-current={isHomeActive ? 'page' : undefined}
              className={`text-sm font-bold transition-colors cursor-pointer whitespace-nowrap py-1 border-b-2 ${
                isHomeActive
                  ? 'text-primary border-primary'
                  : 'text-text-main dark:text-gray-200 border-transparent hover:text-primary'
              }`}
            >
              {t.home}
            </Link>

            <Link
              href="/debate"
              aria-current={isDebateActive ? 'page' : undefined}
              className={`text-sm font-bold transition-colors cursor-pointer whitespace-nowrap py-1 border-b-2 ${
                isDebateActive
                  ? 'text-primary border-primary'
                  : 'text-text-main dark:text-gray-200 border-transparent hover:text-primary'
              }`}
            >
              {NAV_DEBATE_SHORT_LABELS[locale] || 'Debates'}
            </Link>

            {/* 3rd Tab: Stories (compact dropdown so desktop stays at 3 tabs) */}
            <div className="relative" ref={storiesDropdownRef}>
              <button
                type="button"
                onClick={() => {
                  setIsStoriesOpen(!isStoriesOpen);
                  setIsMenuOpen(false);
                }}
                aria-expanded={isStoriesOpen}
                aria-controls="desktop-stories-menu"
                aria-current={isStoriesActive ? 'page' : undefined}
                className={`flex items-center gap-1 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap py-1 border-b-2 ${
                  isStoriesOpen || isStoriesActive
                    ? 'text-primary border-primary'
                    : 'text-text-main dark:text-gray-200 border-transparent hover:text-primary'
                }`}
              >
                <span>{t.stories}</span>
                <span aria-hidden="true" className="material-symbols-outlined text-lg transition-transform" style={{ transform: isStoriesOpen ? 'rotate(180deg)' : 'rotate(0)' }}>expand_more</span>
              </button>

              {isStoriesOpen && (
                <div
                  id="desktop-stories-menu"
                  className="absolute top-full left-0 mt-2 w-72 bg-white dark:bg-[#1a150c] border border-[#f3efe7] dark:border-neutral-800 rounded-xl shadow-xl py-3 z-50 animate-in fade-in slide-in-from-top-2 duration-200"
                >
                  <div className="px-4 py-2 mb-2 border-b border-gray-100 dark:border-neutral-800 flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60">{t.categories || 'Categories'}</span>
                    <Link
                      href="/stories"
                      onClick={() => setIsStoriesOpen(false)}
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      {t.stories}
                    </Link>
                  </div>
                  {topics.length > 0 ? (
                    topics.map((topic, i) => (
                      <div key={i} className="group/cat relative">
                        <Link
                          href={`/stories?topic=${encodeURIComponent(topic.name)}`}
                          onClick={() => setIsStoriesOpen(false)}
                          className="flex items-center justify-between px-4 py-2.5 text-sm font-bold text-text-main dark:text-gray-200 hover:bg-primary/10 hover:text-primary transition-colors"
                        >
                          <span>{topic.name}</span>
                          <span aria-hidden="true" className="material-symbols-outlined text-lg opacity-40">chevron_right</span>
                        </Link>

                        {/* Subtopics nested menu (on hover) */}
                        <div className="absolute left-full top-[-12px] hidden group-hover/cat:block pt-3 pl-2">
                          <div className="w-64 bg-white dark:bg-[#1a150c] border border-[#f3efe7] dark:border-neutral-800 rounded-xl shadow-2xl py-3 max-h-[70dvh] overflow-y-auto">
                            {topic.articleList.map((story) => (
                              <Link
                                key={story.id}
                                href={`/stories?topic=${encodeURIComponent(topic.name)}&story=${encodeURIComponent(story.slug || story.id.toString())}`}
                                onClick={() => setIsStoriesOpen(false)}
                                className="block px-4 py-2.5 text-xs font-semibold text-text-muted dark:text-gray-400 hover:bg-primary/5 hover:text-primary transition-colors border-l-2 border-transparent hover:border-primary"
                              >
                                {story.subTopic}
                              </Link>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <Link
                      href="/stories"
                      onClick={() => setIsStoriesOpen(false)}
                      className="block px-4 py-2.5 text-sm font-bold text-text-main dark:text-gray-200 hover:bg-primary/10 hover:text-primary transition-colors"
                    >
                      {t.stories}
                    </Link>
                  )}
                </div>
              )}
            </div>

            {/* Desktop Menu Bar Button holding all sections */}
            <button
              type="button"
              onClick={() => {
                setIsMenuOpen(!isMenuOpen);
                setIsStoriesOpen(false);
              }}
              aria-expanded={isMenuOpen}
              aria-controls="site-navigation-menu"
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                isMenuOpen
                  ? 'bg-primary text-black border-primary shadow-sm'
                  : 'bg-gray-100/90 dark:bg-[#1a150c] text-text-main dark:text-gray-200 border-[#f3efe7] dark:border-neutral-800 hover:border-primary/40 hover:text-primary'
              }`}
            >
              {isMenuOpen ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
              <span>{NAV_MENU_LABELS[locale] || 'Menu'}</span>
            </button>
          </nav>

          {/* Desktop Search Bar (flexible, never squeezes right controls) */}
          <div className="hidden lg:block flex-1 min-w-[140px] max-w-[240px] xl:max-w-xs mx-2">
            <NavbarSearch topics={topics} locale={locale} />
          </div>

          {/* Auth Actions & Utility Controls (always visible, never clipped) */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Hamburger Menu Toggle (Mobile & Tablet) */}
            <button
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-expanded={isMenuOpen}
              aria-controls="site-navigation-menu"
              className="lg:hidden p-2 rounded-lg bg-gray-100 dark:bg-[#1a150c] text-text-muted hover:text-primary transition-all duration-300 flex items-center justify-center border border-[#f3efe7] dark:border-neutral-800"
              aria-label="Toggle Menu"
            >
              {isMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>

            {!subscriberInitial ? (
              <button
                type="button"
                onClick={() => setShowLoginForm(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#f3efe7] dark:border-neutral-800 bg-white dark:bg-[#1a150c] px-3 sm:px-3.5 py-2 text-sm font-bold text-text-main dark:text-white hover:text-primary hover:border-primary/30 transition-all"
              >
                <User size={16} aria-hidden="true" />
                <span className="hidden sm:inline">{t.login}</span>
              </button>
            ) : null}

            {subscriberInitial ? (
              <Link
                href="/dashboard"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-primary/20 bg-primary/10 px-3 py-2 text-sm font-bold text-primary hover:bg-primary/15 transition-all whitespace-nowrap"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[18px]">dashboard</span>
                <span>Dashboard</span>
              </Link>
            ) : null}

            {subscriberInitial ? (
              <Link
                href="/dashboard"
                title={subscriberName}
                className="size-9 sm:size-10 rounded-full bg-primary text-black font-black text-sm flex items-center justify-center border border-primary/30 shadow-sm overflow-hidden hover:opacity-90 transition-opacity shrink-0"
              >
                {subscriberPicture ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={subscriberPicture}
                    alt={subscriberName}
                    className="size-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  subscriberInitial
                )}
              </Link>
            ) : null}

            <LanguageSwitcher />
            
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-gray-100 dark:bg-[#1a150c] text-text-muted hover:text-primary transition-all duration-300 flex items-center justify-center border border-[#f3efe7] dark:border-neutral-800 shrink-0"
              aria-label="Toggle Theme"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-xl">
                {theme === 'light' ? 'dark_mode' : 'light_mode'}
              </span>
            </button>

          </div>
        </div>

        {/* Mobile Search Row (Row 2 on Mobile screens) */}
        <div className="lg:hidden pb-3 pt-0.5">
          <NavbarSearch
            topics={topics}
            locale={locale}
            isMobile
            onNavigate={() => setIsMenuOpen(false)}
          />
        </div>
      </div>

      {/* Unified Menu Panel (Desktop Mega-Menu & Mobile Drawer) */}
      {isMenuOpen && (
        <div
          id="site-navigation-menu"
          className="absolute top-full left-0 w-full bg-white dark:bg-[#1a150c] border-b border-[#f3efe7] dark:border-neutral-800 shadow-2xl overflow-y-auto max-h-[calc(100dvh-5rem)] z-40 animate-in fade-in slide-in-from-top-2 duration-200"
        >
          <div className="max-w-[1280px] mx-auto p-4 md:p-6 lg:p-8 flex flex-col lg:grid lg:grid-cols-12 gap-6 lg:gap-8">
            {/* All Primary Navigation Sections */}
            <div className="lg:col-span-8 flex flex-col gap-3 border-b lg:border-b-0 lg:border-r border-gray-100 dark:border-neutral-800/80 pb-5 lg:pb-0 lg:pr-8">
              <div className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/70 px-2">
                {NAV_SECTIONS_LABELS[locale] || 'All Sections'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <Link 
                  href="/" 
                  onClick={() => setIsMenuOpen(false)}
                  aria-current={isHomeActive ? 'page' : undefined}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-text-main dark:text-gray-200 hover:bg-primary/10 hover:text-primary transition-all"
                >
                  <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Home size={18} aria-hidden="true" />
                  </div>
                  <span>{t.home}</span>
                </Link>

                <Link
                  href="/debate"
                  onClick={() => setIsMenuOpen(false)}
                  aria-current={isDebateActive ? 'page' : undefined}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-text-main dark:text-gray-200 hover:bg-primary/10 hover:text-primary transition-all"
                >
                  <div className="size-8 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                    <Scale size={18} aria-hidden="true" />
                  </div>
                  <span>{NAV_MOBILE_DEBATE_LABELS[locale] || 'Debate & Philosophy'}</span>
                </Link>

                <Link
                  href="/pooja-vidhis"
                  onClick={() => setIsMenuOpen(false)}
                  aria-current={pathname?.startsWith('/pooja-vidhis') ? 'page' : undefined}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-text-main dark:text-gray-200 hover:bg-primary/10 hover:text-primary transition-all"
                >
                  <div className="size-8 rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
                    <Flame size={18} aria-hidden="true" />
                  </div>
                  <span>{NAV_MOBILE_POOJA_LABELS[locale] || 'Pooja Vidhis'}</span>
                </Link>

                <Link
                  href="/vaishnava-calendar"
                  onClick={() => setIsMenuOpen(false)}
                  aria-current={pathname?.startsWith('/vaishnava-calendar') ? 'page' : undefined}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-text-main dark:text-gray-200 hover:bg-primary/10 hover:text-primary transition-all"
                >
                  <div className="size-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <Calendar size={18} aria-hidden="true" />
                  </div>
                  <span>{NAV_MOBILE_CALENDAR_LABELS[locale] || 'Vaishnava Calendar'}</span>
                </Link>

                <Link
                  href="/ritvik-system"
                  onClick={() => setIsMenuOpen(false)}
                  aria-current={pathname?.startsWith('/ritvik-system') ? 'page' : undefined}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-text-main dark:text-gray-200 hover:bg-primary/10 hover:text-primary transition-all"
                >
                  <div className="size-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                    <ShieldCheck size={18} aria-hidden="true" />
                  </div>
                  <span>{NAV_MOBILE_DIKSHA_LABELS[locale] || 'The Process of Diksha'}</span>
                </Link>

                <Link
                  href="/festival-insights"
                  onClick={() => setIsMenuOpen(false)}
                  aria-current={pathname?.startsWith('/festival-insights') ? 'page' : undefined}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-text-main dark:text-gray-200 hover:bg-primary/10 hover:text-primary transition-all"
                >
                  <div className="size-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                    <Sparkles size={18} aria-hidden="true" />
                  </div>
                  <span>{NAV_MOBILE_FESTIVAL_LABELS[locale] || 'Festival Insights'}</span>
                </Link>

                <Link
                  href="/vaishnava-etiquettes"
                  onClick={() => setIsMenuOpen(false)}
                  aria-current={pathname?.startsWith('/vaishnava-etiquettes') ? 'page' : undefined}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-text-main dark:text-gray-200 hover:bg-primary/10 hover:text-primary transition-all"
                >
                  <div className="size-8 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                    <HeartHandshake size={18} aria-hidden="true" />
                  </div>
                  <span>{NAV_MOBILE_ETIQUETTE_LABELS[locale] || 'Vaishnava Etiquettes'}</span>
                </Link>

                <Link
                  href="/bhagavad-gita"
                  onClick={() => setIsMenuOpen(false)}
                  aria-current={pathname?.startsWith('/bhagavad-gita') ? 'page' : undefined}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-text-main dark:text-gray-200 hover:bg-primary/10 hover:text-primary transition-all"
                >
                  <div className="size-8 rounded-lg bg-amber-600/10 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                    <BookOpen size={18} aria-hidden="true" />
                  </div>
                  <span>{NAV_MOBILE_GITA_LABELS[locale] || 'Bhagavad Gita'}</span>
                </Link>

                <Link
                  href="/baby-names"
                  onClick={() => setIsMenuOpen(false)}
                  aria-current={pathname?.startsWith('/baby-names') ? 'page' : undefined}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-text-main dark:text-gray-200 hover:bg-primary/10 hover:text-primary transition-all"
                >
                  <div className="size-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                    <Baby size={18} aria-hidden="true" />
                  </div>
                  <span>{NAV_MOBILE_BABY_NAMES_LABELS[locale] || 'Spiritual Baby Names'}</span>
                </Link>

                {locale === 'ta' && (
                  <Link
                    href="/bgvideo"
                    onClick={() => setIsMenuOpen(false)}
                    aria-current={pathname?.startsWith('/bgvideo') ? 'page' : undefined}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-text-main dark:text-gray-200 hover:bg-primary/10 hover:text-primary transition-all"
                  >
                    <div className="size-8 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                      <Video size={18} aria-hidden="true" />
                    </div>
                    <span>{t.bgvideo || 'BG வீடியோ'}</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Stories Categories */}
            {topics.length > 0 && (
              <div className="lg:col-span-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/70">{t.stories}</span>
                  <Link
                    href="/stories"
                    onClick={() => setIsMenuOpen(false)}
                    className="text-xs font-bold text-primary hover:underline"
                  >
                    {t.stories}
                  </Link>
                </div>
                <div className="pl-3 border-l-2 border-primary/20 flex flex-col gap-2">
                  {topics.map((topic, i) => (
                    <Link
                      key={i}
                      href={`/stories?topic=${encodeURIComponent(topic.name)}`}
                      onClick={() => setIsMenuOpen(false)}
                      className="text-sm font-bold text-text-main dark:text-gray-200 hover:text-primary transition-colors py-1.5 flex items-center justify-between"
                    >
                      <span>{topic.name}</span>
                      <span aria-hidden="true" className="material-symbols-outlined text-base opacity-40">chevron_right</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <SubscriberFormModal
        open={showLoginForm}
        locale={locale}
        title={t.login}
        description={locale === 'ta' ? 'ஏற்கனவே பதிவு செய்திருந்தால் தொலைபேசி எண்ணை மட்டும் உள்ளிட்டு உங்கள் dashboard-ஐ திறக்கவும். அனைத்து பக்கங்களும் திறந்தவையாகவே இருக்கும்.' : 'If you are already subscribed, enter only your phone number to open your dashboard. All pages remain open.'}
        submitLabel={t.login}
        successMessage={locale === 'ta' ? 'உங்கள் dashboard தயாராக உள்ளது.' : 'Your dashboard is ready.'}
        continueLabel={locale === 'ta' ? 'தொடரவும்' : 'Continue'}
        mode="phone-login"
        onClose={() => setShowLoginForm(false)}
        onSuccess={() => {
          setShowLoginForm(false);
          router.push('/dashboard');
        }}
      />
    </header>
  );
}
