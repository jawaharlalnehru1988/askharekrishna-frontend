'use client';

import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Users, X, MessageCircle, Share2 } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/components/providers/LanguageContext';
import { Locale } from '@/lib/dictionaries';

const WHATSAPP_COMMUNITY_CHANNELS: Partial<Record<Locale, string>> = {
  ta: 'https://whatsapp.com/channel/0029Vb8ColjL7UVREywToZ3a',
  en: 'https://whatsapp.com/channel/0029VbC3fRd5kg75y4s7303q',
};

const DEFAULT_WHATSAPP_COMMUNITY_CHANNEL = WHATSAPP_COMMUNITY_CHANNELS.en;

const SHARE_LABELS: Record<string, { title: string; subtitle: string }> = {
  ta: {
    title: 'கட்டுரையைப் பகிர்க',
    subtitle: 'வாட்ஸ்அப் அல்லது பிற செயலிகளில் பகிர்க',
  },
  en: {
    title: 'Share this article',
    subtitle: 'Share via WhatsApp or any app',
  },
  hi: {
    title: 'लेख साझा करें',
    subtitle: 'व्हाट्सएप या किसी भी ऐप पर साझा करें',
  },
  te: {
    title: 'ఈ వ్యాసాన్ని పంచుకోండి',
    subtitle: 'వాట్సాప్ లేదా ఏదైనా యాప్ ద్వారా పంచుకోండి',
  },
  kn: {
    title: 'ಲೇಖನವನ್ನು ಹಂಚಿಕೊಳ್ಳಿ',
    subtitle: 'ವಾಟ್ಸಾಪ್ ಅಥವಾ ಯಾವುದೇ ಆ್ಯಪ್ ಮೂಲಕ ಹಂಚಿಕೊಳ್ಳಿ',
  },
  ml: {
    title: 'ലേഖനം പങ്കിടുക',
    subtitle: 'വാട്ട്‌സ്ആപ്പ് വഴിയോ മറ്റ് ആപ്പുകളിലോ പങ്കിടുക',
  },
  bn: {
    title: 'নিবন্ধটি শেয়ার করুন',
    subtitle: 'হোয়াটসঅ্যাপ বা যেকোনো অ্যাপের মাধ্যমে শেয়ার করুন',
  },
};

function resolveLocaleFromHostname(hostname: string): Locale | null {
  const lowerHost = hostname.toLowerCase();

  if (lowerHost.startsWith('tamil.') || lowerHost.startsWith('ta.')) return 'ta';
  if (lowerHost.startsWith('hindi.') || lowerHost.startsWith('hi.')) return 'hi';
  if (lowerHost.startsWith('kannada.') || lowerHost.startsWith('kn.')) return 'kn';
  if (lowerHost.startsWith('telugu.') || lowerHost.startsWith('te.')) return 'te';
  if (lowerHost.startsWith('malayalam.') || lowerHost.startsWith('ml.')) return 'ml';
  if (lowerHost.startsWith('bengali.') || lowerHost.startsWith('bn.')) return 'bn';
  if (lowerHost.startsWith('english.') || lowerHost.startsWith('en.')) return 'en';

  return 'en';
}

export const WhatsAppButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [hostnameLocale, setHostnameLocale] = useState<Locale | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { locale, dictionary } = useLanguage();

  const isDebatePage = Boolean(pathname?.startsWith('/debate'));
  const isStoriesPage = Boolean(pathname?.startsWith('/stories'));
  const isRitvikPage = Boolean(pathname?.startsWith('/ritvik-system'));
  const isPoojaPage = Boolean(pathname?.startsWith('/pooja-vidhis'));
  const isCalendarPage = Boolean(pathname?.startsWith('/vaishnava-calendar'));
  const isEtiquettePage = Boolean(pathname?.startsWith('/vaishnava-etiquettes'));
  const isFestivalPage = Boolean(pathname?.startsWith('/festival-insights'));
  const isGitaPage = Boolean(pathname?.startsWith('/bhagavad-gita'));
  const isBabyNamesPage = Boolean(pathname?.startsWith('/baby-names'));
  const isArticlePage = isDebatePage || isStoriesPage || isRitvikPage || isPoojaPage || isCalendarPage || isEtiquettePage || isFestivalPage || isGitaPage || isBabyNamesPage;

  const effectiveLocale = hostnameLocale || locale;
  const communityChannelUrl = WHATSAPP_COMMUNITY_CHANNELS[effectiveLocale] || DEFAULT_WHATSAPP_COMMUNITY_CHANNEL;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setHostnameLocale(resolveLocaleFromHostname(window.location.hostname));
  }, []);

  const handleShareClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    const title = document.querySelector('h1')?.textContent?.trim() || 'this article';
    let url = typeof window !== 'undefined' ? window.location.href : '';
    if (typeof document !== 'undefined') {
      const canonical = (document.querySelector('link[rel="canonical"]') as HTMLLinkElement)?.href;
      if (canonical) {
        url = canonical.replace(/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?/, window.location.origin);
      }
    }
    const readText = dictionary?.common?.read || (locale === 'ta' ? 'படிக்க:' : 'Read');
    const text = `${readText} ${title}: \n${url}`;

    // Prefer native Web Share API so users can share through any app (WhatsApp, Telegram, etc.)
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title,
          text: `${readText} ${title}:`,
          url,
        });
        return;
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
      }
    }

    // Fallback to WhatsApp
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end gap-4 pointer-events-none" ref={menuRef}>
      {/* Options Menu */}
      <div 
        className={`flex flex-col gap-3 transition-all duration-300 origin-bottom-right ${
          isOpen ? 'scale-100 opacity-100 translate-y-0 pointer-events-auto' : 'scale-0 opacity-0 translate-y-10 pointer-events-none hidden'
        }`}
      >
        {/* Join Community Option */}
        <a
          href={communityChannelUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-5 py-3 bg-white dark:bg-[#1a150c] text-text-main dark:text-white rounded-2xl shadow-xl hover:shadow-2xl transition-all border border-[#f3efe7] dark:border-neutral-800 group whitespace-nowrap cursor-pointer pointer-events-auto"
        >
          <div className="size-10 bg-[#25D366]/10 text-[#25D366] rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <Users size={20} />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold">Join Whatsapp Channel</span>
            <span className="text-[10px] text-text-muted opacity-60 font-medium">Follow our WhatsApp channel</span>
          </div>
        </a>

        {/* Contact Admin Option */}
        <a
          href="https://wa.me/916382043976"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-5 py-3 bg-white dark:bg-[#1a150c] text-text-main dark:text-white rounded-2xl shadow-xl hover:shadow-2xl transition-all border border-[#f3efe7] dark:border-neutral-800 group whitespace-nowrap cursor-pointer pointer-events-auto"
        >
          <div className="size-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <MessageSquare size={20} />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold">Any Question?</span>
            <span className="text-[10px] text-text-muted opacity-60 font-medium">Chat directly with us</span>
          </div>
        </a>

        {/* Share Article Option (Third Option) */}
        {isArticlePage && (
          <button
            onClick={handleShareClick}
            className="flex items-center gap-3 px-5 py-3 bg-white dark:bg-[#1a150c] text-text-main dark:text-white rounded-2xl shadow-xl hover:shadow-2xl transition-all border border-[#f3efe7] dark:border-neutral-800 group whitespace-nowrap text-left cursor-pointer pointer-events-auto"
          >
            <div className="size-10 bg-blue-500/10 text-blue-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <Share2 size={20} />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold">{SHARE_LABELS[effectiveLocale]?.title || 'Share this article'}</span>
              <span className="text-[10px] text-text-muted opacity-60 font-medium">
                {SHARE_LABELS[effectiveLocale]?.subtitle || 'Share via WhatsApp or any app'}
              </span>
            </div>
          </button>
        )}
      </div>

      {/* Main Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`pointer-events-auto cursor-pointer flex items-center justify-center size-14 bg-[#25D366] hover:bg-[#128C7E] text-white rounded-full shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 group relative ${
          isOpen ? 'rotate-90 !bg-red-500' : ''
        }`}
        aria-label="Toggle WhatsApp Options"
      >
        {isOpen ? (
          <X size={28} />
        ) : (
          <svg 
            className="size-8" 
            viewBox="0 0 24 24" 
            fill="currentColor"
          >
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
        )}
      </button>
    </div>
  );
};
