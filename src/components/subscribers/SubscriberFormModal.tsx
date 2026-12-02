'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import { Loader2, Lock, Sparkles, X } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';

import { Locale } from '@/lib/dictionaries';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.askharekrishna.com/api';

const SUBSCRIBER_PHONE_KEY = 'askharekrishna-subscriber-phone';
const SUBSCRIBER_EMAIL_KEY = 'askharekrishna-subscriber-email';
const SUBSCRIBER_NAME_KEY = 'askharekrishna-subscriber-name';
const SUBSCRIBER_PICTURE_KEY = 'askharekrishna-subscriber-picture';

interface SubscriberFormModalProps {
  open: boolean;
  locale: Locale;
  title: string;
  description: string;
  submitLabel: string;
  successMessage: string;
  continueLabel: string;
  onClose: () => void;
  onSuccess?: () => void;
  persistKey?: string;
  mode?: 'subscribe' | 'phone-login';
}

export function SubscriberFormModal({
  open,
  locale,
  title,
  description,
  submitLabel,
  successMessage,
  continueLabel,
  onClose,
  onSuccess,
  persistKey,
  mode = 'subscribe',
}: SubscriberFormModalProps) {
  const [mounted, setMounted] = useState(false);
  const [subscriberForm, setSubscriberForm] = useState({
    name: '',
    email: '',
    phone_number: '',
    place: '',
  });
  const [activeMode, setActiveMode] = useState<'google' | 'phone-login' | 'subscribe'>(
    mode === 'subscribe' ? 'subscribe' : 'google'
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const resolvedSubmitLabel = (submitLabel || '').trim() || (locale === 'ta' ? 'உள்நுழைய' : 'Log In');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open || typeof window === 'undefined') return;

    const savedPhone = window.localStorage.getItem(SUBSCRIBER_PHONE_KEY) || '';
    const savedName = window.localStorage.getItem(SUBSCRIBER_NAME_KEY) || '';
    const savedEmail = window.localStorage.getItem(SUBSCRIBER_EMAIL_KEY) || '';
    const savedPersisted = persistKey ? window.localStorage.getItem(persistKey) === '1' : false;

    setSubscriberForm((current) => ({
      ...current,
      phone_number: savedPhone || current.phone_number,
      name: savedName || current.name,
      email: savedEmail || current.email,
    }));
    setSuccess(savedPersisted && Boolean(savedPhone));
    setError(null);
    setActiveMode(mode === 'subscribe' ? 'subscribe' : 'google');
  }, [open, persistKey, mode]);

  const handleGoogleSuccess = async (credentialResponse: any) => {
    if (!credentialResponse?.credential) return;
    setError(null);
    setSubmitting(true);
    try {
      const decoded: any = jwtDecode(credentialResponse.credential);
      const email = decoded.email || '';
      const name = decoded.name || '';
      const picture = decoded.picture || '';
      const google_id = decoded.sub || '';

      const response = await axios.post(`${API_BASE_URL}/subscribers/google-auth/`, {
        credential: credentialResponse.credential,
        email,
        name,
        picture,
        google_id,
        language: locale,
      });

      const subscriber = response.data;
      const savedPhone = (subscriber?.phone_number || '').trim();
      if (typeof window !== 'undefined') {
        if (email) window.localStorage.setItem(SUBSCRIBER_EMAIL_KEY, email);
        if (name) window.localStorage.setItem(SUBSCRIBER_NAME_KEY, name);
        if (picture) window.localStorage.setItem(SUBSCRIBER_PICTURE_KEY, picture);
        if (savedPhone) {
          window.localStorage.setItem(SUBSCRIBER_PHONE_KEY, savedPhone);
        }
        window.dispatchEvent(new Event('subscriber-updated'));
      }

      // Require phone/WhatsApp number before completing subscription
      if (!savedPhone) {
        setSubscriberForm((current) => ({
          ...current,
          name: name || subscriber?.name || current.name,
          email: email || subscriber?.email || current.email,
          place: subscriber?.place || current.place,
        }));
        setActiveMode('subscribe');
        setError(
          locale === 'ta'
            ? 'தொடர உங்கள் தொலைபேசி அல்லது வாட்ஸ்அப் எண்ணை கட்டாயம் உள்ளிடவும்.'
            : 'Please enter your Phone or WhatsApp number to complete registration.',
        );
        return;
      }

      if (typeof window !== 'undefined' && persistKey) {
        window.localStorage.setItem(persistKey, '1');
      }
      onSuccess?.();
      setSuccess(true);
    } catch (err: any) {
      console.error('Google login error:', err);
      setError(
        locale === 'ta'
          ? 'Google உள்நுழைவு தோல்வியடைந்தது. மீண்டும் முயற்சிக்கவும்.'
          : 'Google Sign In failed. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const cleanedPhone = subscriberForm.phone_number.trim();
    const digits = cleanedPhone.replace(/\D/g, '');
    if (digits.length < 10) {
      setError(
        locale === 'ta'
          ? 'தயவுசெய்து சரியான 10 இலக்க தொலைபேசி அல்லது வாட்ஸ்அப் எண்ணை உள்ளிடவும்.'
          : 'Please enter a valid Phone or WhatsApp number (at least 10 digits).',
      );
      return;
    }

    setSubmitting(true);

    try {
      const payload: Record<string, string> = {
        name: subscriberForm.name.trim(),
        phone_number: cleanedPhone,
        place: subscriberForm.place.trim(),
        language: locale,
      };
      if (subscriberForm.email.trim()) {
        payload.email = subscriberForm.email.trim();
      }

      await axios.post(`${API_BASE_URL}/subscribers/`, payload, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (typeof window !== 'undefined') {
        window.localStorage.setItem(SUBSCRIBER_PHONE_KEY, cleanedPhone);
        window.localStorage.setItem(SUBSCRIBER_NAME_KEY, subscriberForm.name.trim());
        if (subscriberForm.email.trim()) {
          window.localStorage.setItem(SUBSCRIBER_EMAIL_KEY, subscriberForm.email.trim());
        }
        if (persistKey) {
          window.localStorage.setItem(persistKey, '1');
        }
        window.dispatchEvent(new Event('subscriber-updated'));
      }

      onSuccess?.();
      setSuccess(true);
    } catch (submitError) {
      console.error('Subscriber save failed:', submitError);
      setError(
        locale === 'ta'
          ? 'இலவச சந்தா பதிவு செய்ய முடியவில்லை. சரியான தொலைபேசி/வாட்ஸ்அப் எண்ணை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.'
          : 'Failed to save your details. Please check your phone/WhatsApp number and try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handlePhoneLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const phoneNumber = subscriberForm.phone_number.trim();
      const response = await axios.get(`${API_BASE_URL}/subscriber-dashboard/`, {
        params: {
          phone_number: phoneNumber,
        },
      });

      const subscriber = response.data?.subscriber;

      if (typeof window !== 'undefined') {
        window.localStorage.setItem(SUBSCRIBER_PHONE_KEY, phoneNumber);
        if (subscriber?.name) {
          window.localStorage.setItem(SUBSCRIBER_NAME_KEY, String(subscriber.name).trim());
        }
        if (subscriber?.email) {
          window.localStorage.setItem(SUBSCRIBER_EMAIL_KEY, subscriber.email);
        }
        window.dispatchEvent(new Event('subscriber-updated'));
      }

      if (onSuccess) {
        onSuccess();
      } else {
        setSuccess(true);
      }
    } catch (loginError) {
      console.error('Subscriber login failed:', loginError);
      setError(
        locale === 'ta'
          ? 'இந்த எண்ணில் பதிவு காணவில்லை. புதிய சந்தாதாரராக பதிவு செய்யவும்.'
          : 'No subscriber found with this phone number. Please register as a new subscriber.',
      );
    } finally {
      setSubmitting(false);
    }
  };


  if (!open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[2147483647] flex items-start sm:items-center justify-center overflow-y-auto bg-black/60 px-4 py-4 sm:py-8">
      <div className="relative my-auto w-full max-w-xl max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-4rem)] overflow-y-auto rounded-3xl bg-white dark:bg-[#1a160f] border border-gray-100 dark:border-neutral-800 shadow-2xl p-6 md:p-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-neutral-800 text-text-muted"
          aria-label="Close subscriber form"
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="size-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
            <Lock size={20} />
          </div>
          <div>
            <h3 className="text-2xl font-black text-text-main dark:text-white">{title}</h3>
            <p className="text-sm text-text-muted dark:text-gray-400">{description}</p>
          </div>
        </div>

        {success ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-700 px-4 py-4 text-sm font-medium">
              {successMessage}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-2xl bg-primary px-6 py-3 font-black text-black transition-all"
            >
              {continueLabel}
            </button>
          </div>
        ) : activeMode === 'google' ? (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-[#faf8f4] dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 text-center">
              <p className="text-sm font-medium text-text-muted dark:text-gray-300 mb-4">
                {locale === 'ta'
                  ? 'ஒரே கிளிக்கில் உங்கள் Google கணக்குடன் உள்நுழையவும்'
                  : 'Sign in instantly with your Google account'}
              </p>
              <div className="flex justify-center w-full min-h-[44px]">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => {
                    setError(
                      locale === 'ta'
                        ? 'Google உள்நுழைவு தோல்வியடைந்தது. மீண்டும் முயற்சிக்கவும்.'
                        : 'Google Sign In failed. Please try again.',
                    );
                  }}
                  theme="filled_black"
                  shape="pill"
                  size="large"
                  text="signin_with"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm font-medium">
                {error}
              </div>
            )}

            <div className="relative flex items-center justify-center">
              <div className="w-full border-t border-gray-200 dark:border-neutral-800"></div>
              <span className="absolute bg-white dark:bg-[#1a160f] px-3 text-xs uppercase tracking-widest text-text-muted font-bold">
                {locale === 'ta' ? 'அல்லது' : 'or'}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setActiveMode('phone-login');
                }}
                className="flex-1 inline-flex items-center justify-center rounded-2xl border border-gray-200 dark:border-neutral-800 px-5 py-3 font-bold text-sm text-text-main dark:text-white hover:border-primary/50 transition-all"
              >
                {locale === 'ta' ? 'தொலைபேசி எண் மூலம் உள்நுழைவு' : 'Sign in with phone number'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setActiveMode('subscribe');
                }}
                className="flex-1 inline-flex items-center justify-center rounded-2xl border border-gray-200 dark:border-neutral-800 px-5 py-3 font-bold text-sm text-text-main dark:text-white hover:border-primary/50 transition-all"
              >
                {locale === 'ta' ? 'புதிய பதிவு (Manual)' : 'Register with details'}
              </button>
            </div>
          </div>
        ) : activeMode === 'phone-login' ? (
          <form className="grid gap-4" onSubmit={handlePhoneLogin}>
            <div>
              <label className="block text-sm font-bold text-text-main dark:text-white mb-2">
                {locale === 'ta' ? 'தொலைபேசி எண்' : 'Phone Number'}
              </label>
              <input
                value={subscriberForm.phone_number}
                onChange={(e) => setSubscriberForm((current) => ({ ...current, phone_number: e.target.value }))}
                className="w-full rounded-2xl border border-gray-200 dark:border-neutral-800 bg-transparent px-4 py-3 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                placeholder={locale === 'ta' ? 'உங்கள் தொலைபேசி எண்' : 'Your phone number'}
                required
              />
            </div>

            {error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm font-medium">
                {error}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-w-[140px] items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3 font-black text-black transition-all disabled:opacity-60"
              >
                {submitting && <Loader2 size={16} className="animate-spin" />}
                {resolvedSubmitLabel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setActiveMode('google');
                }}
                className="inline-flex items-center justify-center rounded-2xl border border-gray-200 dark:border-neutral-800 px-6 py-3 font-black text-text-main dark:text-white transition-all"
              >
                {locale === 'ta' ? 'Google உள்நுழைவு' : 'Google Sign In'}
              </button>
            </div>
          </form>
        ) : (
          <form className="grid gap-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-bold text-text-main dark:text-white mb-2">
                {locale === 'ta' ? 'பெயர்' : 'Name'}
              </label>
              <input
                value={subscriberForm.name}
                onChange={(e) => setSubscriberForm((current) => ({ ...current, name: e.target.value }))}
                className="w-full rounded-2xl border border-gray-200 dark:border-neutral-800 bg-transparent px-4 py-3 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                placeholder={locale === 'ta' ? 'உங்கள் பெயர்' : 'Your name'}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-text-main dark:text-white mb-2">
                {locale === 'ta' ? 'தொலைபேசி / வாட்ஸ்அப் எண் *' : 'Phone / WhatsApp Number *'}
              </label>
              <input
                type="tel"
                inputMode="tel"
                value={subscriberForm.phone_number}
                onChange={(e) => setSubscriberForm((current) => ({ ...current, phone_number: e.target.value }))}
                className="w-full rounded-2xl border border-gray-200 dark:border-neutral-800 bg-transparent px-4 py-3 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                placeholder={locale === 'ta' ? 'உங்கள் தொலைபேசி அல்லது வாட்ஸ்அப் எண் (கட்டாயம்)' : 'Your phone or WhatsApp number (required)'}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-text-main dark:text-white mb-2">
                {locale === 'ta' ? 'இடம்' : 'Place'}
              </label>
              <input
                value={subscriberForm.place}
                onChange={(e) => setSubscriberForm((current) => ({ ...current, place: e.target.value }))}
                className="w-full rounded-2xl border border-gray-200 dark:border-neutral-800 bg-transparent px-4 py-3 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                placeholder={locale === 'ta' ? 'உங்கள் ஊர்' : 'Your place'}
                required
              />
            </div>

            {error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm font-medium">
                {error}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-w-[140px] items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3 font-black text-black transition-all disabled:opacity-60"
              >
                {submitting && <Loader2 size={16} className="animate-spin" />}
                {resolvedSubmitLabel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setActiveMode('google');
                }}
                className="inline-flex items-center justify-center rounded-2xl border border-gray-200 dark:border-neutral-800 px-6 py-3 font-black text-text-main dark:text-white transition-all"
              >
                {locale === 'ta' ? 'Google உள்நுழைவு' : 'Google Sign In'}
              </button>
            </div>

            <div className="mt-2 pt-4 border-t border-gray-100 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted dark:text-gray-400">
              <span>{locale === 'ta' ? 'மேலும் விவரங்களுக்கு வாட்ஸ்அப்பில் தொடர்பு கொள்ள:' : 'For further queries, reach us on WhatsApp:'}</span>
              <a
                href={`https://wa.me/916382043976?text=${encodeURIComponent(locale === 'ta' ? 'ஹரே கிருஷ்ணா! பகவத் கீதை தமிழ் வகுப்பு குறித்து மேலும் விவரங்கள் அறிய விரும்புகிறேன்.' : 'Hare Krishna! I have a query regarding Ask Hare Krishna programs.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-extrabold text-[#25D366] hover:underline"
              >
                <span>WhatsApp: +91 63820 43976</span>
              </a>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}