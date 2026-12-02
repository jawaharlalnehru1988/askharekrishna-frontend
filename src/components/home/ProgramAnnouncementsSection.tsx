'use client';

import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Calendar, CheckCircle2, ExternalLink, Loader2, MapPin, Megaphone, Users } from 'lucide-react';
import { useLanguage } from '../providers/LanguageContext';
import { SubscriberFormModal } from '../subscribers/SubscriberFormModal';
import { Locale } from '@/lib/dictionaries';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.askharekrishna.com/api';
const SUBSCRIBER_PHONE_KEY = 'askharekrishna-subscriber-phone';
const SUBSCRIBER_EMAIL_KEY = 'askharekrishna-subscriber-email';

interface ProgramAnnouncement {
  id: number;
  title: string;
  description: string;
  program_date: string | null;
  venue_or_mode: string;
  join_url: string;
  poster_image_url: string | null;
  target_language: string;
  target_place: string;
  rsvp_count: number;
  has_rsvped: boolean;
}

const SECTION_LABELS: Record<string, { badge: string; heading: string; register: string; registered: string; join: string; attending: string }> = {
  ta: {
    badge: 'சிறப்பு அறிவிப்பு',
    heading: 'வரவிருக்கும் ஆன்மீக வகுப்புகள் & நிகழ்ச்சிகள்',
    register: 'வகுப்பில் பதிவு செய்யவும்',
    registered: 'பதிவு செய்யப்பட்டது ✓',
    join: 'வகுப்பு இணைப்பு',
    attending: 'பக்தர்கள் பதிவு',
  },
  en: {
    badge: 'Special Announcement',
    heading: 'Upcoming Spiritual Classes & Programs',
    register: 'Register / Attend',
    registered: 'Registered ✓',
    join: 'Join Link',
    attending: 'attending',
  },
  hi: {
    badge: 'विशेष घोषणा',
    heading: 'आगामी आध्यात्मिक कक्षाएं और कार्यक्रम',
    register: 'पंजीकरण करें',
    registered: 'पंजीकृत ✓',
    join: 'शामिल हों',
    attending: 'प्रतिभागी',
  },
  kn: {
    badge: 'ವಿಶೇಷ ಪ್ರಕಟಣೆ',
    heading: 'ಮುಂಬರುವ ಆಧ್ಯಾತ್ಮಿಕ ತರಗತಿಗಳು ಮತ್ತು ಕಾರ್ಯಕ್ರಮಗಳು',
    register: 'ನೋಂದಾಯಿಸಿ',
    registered: 'ನೋಂದಾಯಿಸಲಾಗಿದೆ ✓',
    join: 'ಸೇರಿಕೊಳ್ಳಿ',
    attending: 'ಭಕ್ತರು',
  },
  te: {
    badge: 'ప్రత్యేక ప్రకటన',
    heading: 'రాబోయే ఆధ్యాత్మిక తరగతులు & కార్యక్రమాలు',
    register: 'నమోదు చేసుకోండి',
    registered: 'నమోదు చేయబడింది ✓',
    join: 'చేరండి',
    attending: 'భక్తులు',
  },
  ml: {
    badge: 'പ്രത്യേക അറിയിപ്പ്',
    heading: 'വരാനിരിക്കുന്ന ആത്മീയ ക്ലാസുകളും പരിപാടികളും',
    register: 'രജിസ്റ്റർ ചെയ്യുക',
    registered: 'രജിസ്റ്റർ ചെയ്തു ✓',
    join: 'പങ്കെടുക്കുക',
    attending: 'ഭക്തർ',
  },
  bn: {
    badge: 'বিশেষ ঘোষণা',
    heading: 'আসন্ন আধ্যাত্মিক ক্লাস ও অনুষ্ঠানসমূহ',
    register: 'নিবন্ধন করুন',
    registered: 'নিবন্ধিত ✓',
    join: 'যোগ দিন',
    attending: 'ভক্তবৃন্দ',
  },
};

export function ProgramAnnouncementsSection() {
  const { locale } = useLanguage();
  const [programs, setPrograms] = useState<ProgramAnnouncement[]>([]);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [pendingProgram, setPendingProgram] = useState<ProgramAnnouncement | null>(null);
  const [showSubscribeModal, setShowSubscribeModal] = useState(false);

  const labels = SECTION_LABELS[locale] || SECTION_LABELS.en;

  const getSavedIdentifier = () => {
    if (typeof window === 'undefined') return '';
    return (
      window.localStorage.getItem(SUBSCRIBER_EMAIL_KEY) ||
      window.localStorage.getItem(SUBSCRIBER_PHONE_KEY) ||
      ''
    ).trim();
  };

  const fetchPrograms = useCallback(async () => {
    try {
      const identifier = getSavedIdentifier();
      const response = await axios.get(`${API_BASE_URL}/program-announcements/`, {
        params: {
          language: locale,
          ...(identifier ? { identifier } : {}),
        },
      });
      const list = Array.isArray(response.data) ? response.data : (response.data.results || []);
      setPrograms(list);
    } catch {
      setPrograms([]);
    }
  }, [locale]);

  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  const submitRsvp = async (program: ProgramAnnouncement, identifier: string) => {
    setBusyId(program.id);
    try {
      const response = await axios.post(`${API_BASE_URL}/program-announcements/${program.id}/rsvp/`, {
        identifier,
        action: program.has_rsvped ? 'cancel' : 'register',
      });
      setPrograms((prev) =>
        prev.map((item) =>
          item.id === program.id
            ? {
                ...item,
                has_rsvped: Boolean(response.data?.rsvped),
                rsvp_count: typeof response.data?.rsvp_count === 'number' ? response.data.rsvp_count : item.rsvp_count,
              }
            : item,
        ),
      );
    } catch (err) {
      console.error('Program RSVP error:', err);
    } finally {
      setBusyId(null);
    }
  };

  const handleRegisterClick = (program: ProgramAnnouncement) => {
    const savedPhone = typeof window !== 'undefined' ? (window.localStorage.getItem(SUBSCRIBER_PHONE_KEY) || '').trim() : '';
    const identifier = getSavedIdentifier();
    // Phone/WhatsApp number is mandatory for subscribing & registering
    if (!identifier || !savedPhone) {
      setPendingProgram(program);
      setShowSubscribeModal(true);
      return;
    }
    submitRsvp(program, identifier);
  };

  if (programs.length === 0) {
    return null;
  }

  return (
    <section
      id="announcements"
      aria-label={labels.heading}
      className="py-10 md:py-14 px-4 md:px-8 max-w-[1280px] mx-auto w-full"
    >
      <div className="rounded-3xl border-2 border-primary/30 bg-gradient-to-br from-primary/10 via-white to-amber-50/40 dark:from-primary/15 dark:via-[#1a160f] dark:to-[#1f190f] shadow-lg p-6 md:p-10">
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="size-12 rounded-2xl bg-primary text-black flex items-center justify-center shadow-md shrink-0">
            <Megaphone size={24} aria-hidden="true" />
          </div>
          <div>
            <span className="inline-block text-xs font-black uppercase tracking-[0.2em] text-primary mb-1">
              {labels.badge}
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-text-main dark:text-white tracking-tight">
              {labels.heading}
            </h2>
          </div>
        </div>

        <div className={`grid gap-6 ${programs.length > 1 ? 'md:grid-cols-2' : 'grid-cols-1'}`}>
          {programs.map((program) => (
            <article
              key={program.id}
              className="rounded-2xl border border-[#e7dfcf] dark:border-neutral-800 bg-white dark:bg-[#14100a] overflow-hidden shadow-sm flex flex-col md:flex-row"
            >
              {program.poster_image_url && (
                <div className={`${programs.length === 1 ? 'md:w-80' : 'md:w-48'} shrink-0 bg-amber-950/10`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={program.poster_image_url}
                    alt={program.title}
                    className="w-full h-52 md:h-full object-cover"
                  />
                </div>
              )}

              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <h3 className="text-xl md:text-2xl font-black text-text-main dark:text-white mb-2.5 leading-snug">
                    {program.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-bold text-text-muted dark:text-gray-300 mb-3">
                    {program.program_date && (
                      <span className="inline-flex items-center gap-1.5 text-primary">
                        <Calendar size={15} aria-hidden="true" />
                        {new Date(program.program_date).toLocaleString(locale === 'ta' ? 'ta-IN' : 'en-IN', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </span>
                    )}
                    {program.venue_or_mode && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin size={15} aria-hidden="true" />
                        {program.venue_or_mode}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <Users size={15} aria-hidden="true" />
                      {program.rsvp_count} {labels.attending}
                    </span>
                  </div>

                  <p className="text-sm md:text-base text-text-muted dark:text-gray-300 leading-relaxed whitespace-pre-line">
                    {program.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    disabled={busyId === program.id}
                    onClick={() => handleRegisterClick(program)}
                    className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-black transition-all cursor-pointer disabled:opacity-60 shadow-sm ${
                      program.has_rsvped
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
                        : 'bg-primary text-black hover:bg-primary/90'
                    }`}
                  >
                    {busyId === program.id ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <CheckCircle2 size={16} aria-hidden="true" />
                    )}
                    <span>{program.has_rsvped ? labels.registered : labels.register}</span>
                  </button>

                  {program.join_url && (
                    <a
                      href={program.join_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-primary/40 px-5 py-3 text-sm font-bold text-primary hover:bg-primary/10 transition-all"
                    >
                      <span>{labels.join}</span>
                      <ExternalLink size={15} aria-hidden="true" />
                    </a>
                  )}

                  <a
                    href={`https://wa.me/916382043976?text=${encodeURIComponent(
                      locale === 'ta'
                        ? `ஹரே கிருஷ்ணா! "${program.title}" குறித்து மேலும் விவரங்கள் அறிய விரும்புகிறேன்.`
                        : `Hare Krishna! I would like to know more about "${program.title}".`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366] text-[#15803d] dark:text-[#4ade80] hover:text-white border border-[#25D366]/40 px-4 py-3 text-sm font-extrabold transition-all"
                  >
                    <svg className="size-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                    <span>{locale === 'ta' ? 'வாட்ஸ்அப்பில் கேட்க: +91 63820 43976' : 'WhatsApp Query: +91 63820 43976'}</span>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <SubscriberFormModal
        open={showSubscribeModal}
        locale={locale as Locale}
        title={locale === 'ta' ? 'வகுப்பில் இலவசப் பதிவு' : 'Free Program Registration'}
        description={
          locale === 'ta'
            ? 'பகவத் கீதை வகுப்பு பற்றிய அறிவிப்புகள் மற்றும் இணைப்பைப் பெற உங்கள் பெயர் மற்றும் தொலைபேசி / வாட்ஸ்அப் எண்ணை கட்டாயம் பதிவு செய்யவும்.'
            : 'Please enter your name and Phone / WhatsApp number (mandatory) to confirm your seat and receive class updates.'
        }
        submitLabel={locale === 'ta' ? 'பதிவு செய்யவும்' : 'Register Now'}
        successMessage={locale === 'ta' ? 'உங்கள் பதிவு வெற்றிகரமாக நிறைவடைந்தது!' : 'Registration successful!'}
        continueLabel={locale === 'ta' ? 'தொடரவும்' : 'Continue'}
        mode="subscribe"
        onClose={() => {
          setShowSubscribeModal(false);
          setPendingProgram(null);
        }}
        onSuccess={() => {
          setShowSubscribeModal(false);
          const identifier = getSavedIdentifier();
          if (pendingProgram && identifier) {
            submitRsvp(pendingProgram, identifier);
          } else {
            fetchPrograms();
          }
          setPendingProgram(null);
        }}
      />
    </section>
  );
}
