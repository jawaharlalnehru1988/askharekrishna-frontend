'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { Megaphone, X, ArrowRight } from 'lucide-react';
import { useLanguage } from '../providers/LanguageContext';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.askharekrishna.com/api';

interface ProgramSummary {
  id: number;
  title: string;
  target_language: string;
}

export function ProgramAnnouncementBanner() {
  const { locale } = useLanguage();
  const [program, setProgram] = useState<ProgramSummary | null>(null);
  const [dismissedId, setDismissedId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const fetchLatest = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/program-announcements/`, {
          params: { language: locale },
        });
        const list: ProgramSummary[] = Array.isArray(res.data) ? res.data : (res.data.results || []);
        if (!active) return;
        if (list.length > 0) {
          const latest = list[0];
          const dismissed = typeof window !== 'undefined' ? sessionStorage.getItem(`ahk_dismissed_prog_${latest.id}`) : null;
          if (dismissed === '1') {
            setDismissedId(latest.id);
          }
          setProgram(latest);
        } else {
          setProgram(null);
        }
      } catch {
        if (active) setProgram(null);
      }
    };
    fetchLatest();
    return () => {
      active = false;
    };
  }, [locale]);

  if (!program || dismissedId === program.id) {
    return null;
  }

  const handleDismiss = () => {
    setDismissedId(program.id);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(`ahk_dismissed_prog_${program.id}`, '1');
    }
  };

  return (
    <aside
      aria-label={locale === 'ta' ? 'சிறப்பு அறிவிப்பு' : 'Announcement'}
      className="w-full bg-gradient-to-r from-amber-500 via-primary to-amber-500 text-black border-b border-amber-600/30"
    >
      <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-2 flex items-center justify-between gap-3 text-xs sm:text-sm font-bold">
        <Link
          href={`/dashboard?lang=${locale}#upcoming-programs`}
          className="flex items-center gap-2 min-w-0 flex-1 hover:underline"
        >
          <Megaphone size={16} aria-hidden="true" className="shrink-0" />
          <span className="px-2 py-0.5 rounded-md bg-black/15 text-[11px] font-black uppercase tracking-wider shrink-0">
            {locale === 'ta' ? 'அறிவிப்பு' : 'Announcement'}
          </span>
          <span className="truncate font-extrabold">{program.title}</span>
          <span className="inline-flex items-center gap-1 shrink-0 font-black underline underline-offset-2 ml-1">
            <span>{locale === 'ta' ? 'பதிவு செய்க' : 'View & Register'}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </span>
        </Link>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label={locale === 'ta' ? 'அறிவிப்பை மூடு' : 'Dismiss announcement'}
          className="p-1 rounded-md hover:bg-black/10 transition-colors shrink-0 cursor-pointer"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
