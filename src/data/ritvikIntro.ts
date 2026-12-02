import introData from './ritvik_intro.json';

export interface RitvikIntroContent {
  title: string;
  subtitle: string;
  author: string;
  content: string;
}

export const RITVIK_INTRO: Record<string, RitvikIntroContent> = {
  en: introData.en,
  ta: introData.ta,
  kn: (introData as any).kn || introData.en,
  hi: (introData as any).hi || introData.en,
  te: (introData as any).te || introData.en,
  ml: (introData as any).ml || introData.en,
  bn: (introData as any).bn || introData.en,
};

export function getRitvikIntro(locale: string): RitvikIntroContent {
  return RITVIK_INTRO[locale] || RITVIK_INTRO.en;
}
