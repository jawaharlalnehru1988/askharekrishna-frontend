import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ScrollText, ArrowLeft, Home, ChevronLeft, Calendar, Moon } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Link from 'next/link';
import { headers } from 'next/headers';
import { Locale, getDictionary } from '@/lib/dictionaries';
import { ShareButtons } from '@/components/categories/ShareButtons';
import AudioPlayer from '@/components/audio/AudioPlayer';
import ClientAudioWrapper from '@/components/stories/ClientAudioWrapper'; // We'll create this to handle client-side audio state
import { PoojaVidhiQuiz } from '@/components/pooja-vidhis/PoojaVidhiQuiz';
import { buildArticleMetadata, toAbsoluteMediaUrl, toPlainExcerpt } from '@/lib/metadata';

const LUNAR_CALENDAR_NOTES: Record<string, { title: string; desc: string }> = {
    ta: {
        title: "🌙 சந்திரமான (Lunar) மாதக் கணக்கீடு பற்றிய முக்கிய குறிப்பு:",
        desc: "புராணங்களிலும் சாஸ்திரங்களிலும் வரும் ஏகாதசி திவ்ய சரித்திரங்களில் குறிப்பிடப்படும் மாதங்கள், சந்திரனின் இயக்கத்தை அடிப்படையாகக் கொண்ட சந்திரமான (Lunar Calendar) மாதங்களாகும். தமிழ்நாட்டில் பொதுவாக சூரியனின் இயக்கத்தை அடிப்படையாகக் கொண்ட சூரியமான (Solar Calendar - சித்திரை, வைகாசி, புரட்டாசி, ஐப்பசி...) மாதங்களே நடைமுறையில் உள்ளன. எனவே, சாஸ்திரங்களில் குறிப்பிடப்படும் சந்திர மாதத்தைக் கொண்டு, தமிழகத்தில் வழக்கிலுள்ள சூரிய மாதக் கணக்கீட்டுடன் குழப்பிக் கொள்ள வேண்டாம் என்று அன்புடன் கேட்டுக்கொள்கிறோம்.",
    },
    en: {
        title: "🌙 Important Note on Lunar (Chandra Mana) Calendar:",
        desc: "The months referenced in sacred Purana Ekadashi pastimes are based on the Lunar Calendar (Chandra Mana), following the moon's celestial transit. In regions like Tamil Nadu, civil months follow the Solar Calendar (Soura Mana). Devotees are kindly advised not to confuse the scriptural lunar month references with regional solar calendar months.",
    },
    hi: {
        title: "🌙 चंद्र मास (Lunar Calendar) गणना के विषय में महत्वपूर्ण सूचना:",
        desc: "शास्त्रों एवं पुराणों में वर्णित पावन एकादशी कथाओं के मास चंद्रमा की गति पर आधारित चंद्र मास (Lunar Calendar) होते हैं। कृपया इसे स्थानीय सौर मास (Solar Calendar) गणना के साथ भ्रमित न करें।",
    },
    kn: {
        title: "🌙 ಚಾಂದ್ರಮಾನ (Lunar Calendar) ಮಾಸ ಗಣನೆಯ ಬಗ್ಗೆ ಮುಖ್ಯ ಸೂಚನೆ:",
        desc: "ಪುರಾಣಗಳಲ್ಲಿ ಉಲ್ಲೇಖಿಸಲಾದ ಪವಿತ್ರ ಏಕಾದಶಿ ಕಥೆಗಳ ತಿಂಗಳುಗಳು ಚಂದ್ರನ ಚಲನೆಯನ್ನು ಆಧರಿಸಿದ ಚಾಂದ್ರಮಾನ (Lunar Calendar) ಮಾಸಗಳಾಗಿವೆ. ಇವುಗಳನ್ನು ಸೌರಮಾನ ಮಾಸಗಳೊಂದಿಗೆ ಗೊಂದಲ ಮಾಡಿಕೊಳ್ಳಬೇಡಿ.",
    },
    te: {
        title: "🌙 చాంద్రమాన (Lunar Calendar) మాస గణనపై ముఖ్య గమనిక:",
        desc: "పురాణాలలో పేర్కొన్న పవిత్ర ఏకాదశి చరిత్రలలోని మాసాలు చంద్రుని గమనాన్ని బట్టి లెక్కించే చాంద్రమాన (Lunar Calendar) మాసాలు. వీటిని సౌరమాన మాసాలతో గందరగోళం చెందవద్దు.",
    },
    ml: {
        title: "🌙 ചാന്ദ്രമാന (Lunar Calendar) മാസ കണക്കുകൂട്ടലിനെക്കുറിച്ചുള്ള പ്രധാന കുറിപ്പ്:",
        desc: "പുരാണങ്ങളിലെ ഏകാദശി ചരിത്രങ്ങളിൽ പരാമർശിച്ചിരിക്കുന്ന മാസങ്ങൾ ചന്ദ്രന്റെ ചലനത്തെ അടിസ്ഥാനമാക്കിയുള്ള ചാന്ദ്ര മാസങ്ങളാണ് (Lunar Calendar). ഇവയെ പ്രാദേശിക സൗര മാസങ്ങളുമായി ആശയക്കുഴപ്പമുണ്ടാക്കരുത്.",
    },
};

interface StoryQuestionOption {
    id: number;
    order: number;
    option_text: string;
    is_correct: boolean;
}

interface StoryQuestion {
    id: number;
    order: number;
    question_text: string;
    is_active: boolean;
    options: StoryQuestionOption[];
}

interface StoryArticle {
    id: number;
    mainTopic: number | string;
    subTopic: string;
    article: string;
    slug: string;
    order: number;
    language: string;
    audioPath: string | null;
    imagePath: string | null;
    imageUrl?: string | null;  // computed by effective_image_path() — includes inherited image from source story
    articleImage?: string | null;
    questions?: StoryQuestion[];
    topicName?: string;
    mainTopicName?: string;
}

function resolveLocale(headersList: Headers): Locale {
    const hostHeader = headersList.get('host') || headersList.get('x-forwarded-host') || '';
    const lowerHost = hostHeader.toLowerCase();
    let derivedLocale: Locale = 'en';
    if (lowerHost.startsWith('tamil.') || lowerHost.startsWith('ta.')) {
        derivedLocale = 'ta';
    } else if (lowerHost.startsWith('hindi.') || lowerHost.startsWith('hi.')) {
        derivedLocale = 'hi';
    } else if (lowerHost.startsWith('kannada.') || lowerHost.startsWith('kn.')) {
        derivedLocale = 'kn';
    } else if (lowerHost.startsWith('telugu.') || lowerHost.startsWith('te.')) {
        derivedLocale = 'te';
    } else if (lowerHost.startsWith('malayalam.') || lowerHost.startsWith('ml.')) {
        derivedLocale = 'ml';
    } else if (lowerHost.startsWith('bengali.') || lowerHost.startsWith('bn.')) {
        derivedLocale = 'bn';
    }
    return (headersList.get('x-locale') as Locale) || derivedLocale;
}

async function fetchStoryArticleById(id: string, locale: Locale): Promise<StoryArticle | null> {
    try {
        const byIdResponse = await fetch(
            `https://api.askharekrishna.com/api/v1/stories/id/${id}/?language=${locale}`,
            { next: { revalidate: 60 } },
        );
        if (byIdResponse.ok) {
            const byIdData = await byIdResponse.json();
            return byIdData as StoryArticle;
        }
    } catch {
        // Fall back to list endpoint if direct ID endpoint has an issue.
    }

    try {
        const res = await fetch(`https://api.askharekrishna.com/api/v1/stories/articles/?language=${locale}`, { next: { revalidate: 60 } });
        if (!res.ok) return null;
        const data = await res.json();
        const categories = Array.isArray(data) ? data : (data.results || []);
        for (const category of categories) {
            const found = (category.articleList || []).find((story: StoryArticle) => String(story.id) === id);
            if (found) {
                return { ...found, topicName: category.name };
            }
        }
        return null;
    } catch {
        return null;
    }
}

import { ArticleUrlSync } from '@/components/layout/ArticleUrlSync';

const VALID_LOCALES: Locale[] = ['ta', 'en', 'hi', 'kn', 'te', 'ml', 'bn'];

export async function generateMetadata({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams?: Promise<{ lang?: string; language?: string }>;
}): Promise<Metadata> {
    const { id } = await params;
    const search = searchParams ? await searchParams : undefined;
    const queryLang = (search?.lang || search?.language || '').toLowerCase() as Locale;
    const locale: Locale = queryLang && VALID_LOCALES.includes(queryLang) ? queryLang : 'en';

    const headersList = await headers();
    const host = headersList.get('host') || headersList.get('x-forwarded-host') || 'askharekrishna.com';

    const story = await fetchStoryArticleById(id, locale);
    if (!story) {
        return {
            title: 'Story Not Found | Ask Hare Krishna',
            description: 'This story is not available in the selected language.',
        };
    }

    const description = toPlainExcerpt(story.article || story.subTopic);
    const image = toAbsoluteMediaUrl(story.imageUrl || story.imagePath || story.articleImage);

    return buildArticleMetadata({
        host,
        path: `/stories/${id}?lang=${locale}`,
        title: `${story.subTopic} | Ask Hare Krishna`,
        description,
        imageUrl: image,
    });
}

export default async function StoryArticlePage({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams?: Promise<{ lang?: string; language?: string }>;
}) {
    const { id } = await params;
    const search = searchParams ? await searchParams : undefined;
    const queryLang = (search?.lang || search?.language || '').toLowerCase() as Locale;
    const locale: Locale = queryLang && VALID_LOCALES.includes(queryLang) ? queryLang : 'en';

    const headersList = await headers();
    let matchedStory: StoryArticle | null = null;
    const allStories: StoryArticle[] = [];
    let topicName = '';

    matchedStory = await fetchStoryArticleById(id, locale);
    if (matchedStory) {
        topicName = matchedStory.topicName || matchedStory.mainTopicName || '';
    }

    try {
        const res = await fetch(`https://api.askharekrishna.com/api/v1/stories/articles/?language=${locale}`, { next: { revalidate: 60 } });
        if (res.ok) {
            const data = await res.json();
            const categories = Array.isArray(data) ? data : (data.results || []);
            
            categories.forEach((cat: any) => {
                (cat.articleList || []).forEach((story: StoryArticle) => {
                    allStories.push({ ...story, topicName: cat.name });
                });
            });

            if (!matchedStory) {
                matchedStory = allStories.find((s) => s.id === parseInt(id, 10)) || null;
            }
            if (matchedStory && !topicName) {
                const matchedFromList = allStories.find((s) => s.id === matchedStory?.id);
                topicName = matchedFromList?.topicName || matchedStory.topicName || matchedStory.mainTopicName || '';
            }
        }
    } catch (e) {
        console.error("Error fetching story", e);
    }

    if (!matchedStory) {
        return notFound();
    }

    const dictionary = await getDictionary(locale);
    const { common, navbar, stories: s } = dictionary;

    // Determine absolute URL for sharing.
    const host = headersList.get('host') || 'askharekrishna.com';
    const protocol = host.includes('localhost') ? 'http' : 'https';
    const articleUrl = `${protocol}://${host}/stories/${id}?lang=${locale}`;

    // Find next and prev stories for the Audio Player if needed, or just navigation
    const currentIndex = allStories.findIndex((s) => s.id === matchedStory.id);
    const nextStory = currentIndex !== -1 && currentIndex < allStories.length - 1 ? allStories[currentIndex + 1] : null;
    const prevStory = currentIndex > 0 ? allStories[currentIndex - 1] : null;

    const ensureAbsoluteUrl = (path: string | null | undefined) => {
        if (!path) return "";
        if (path.startsWith('http')) return path;
        const apiBase = "https://api.askharekrishna.com";
        const cleanPath = path.startsWith('/') ? path : `/${path}`;
        return `${apiBase}${cleanPath}`;
    };

    return (
        <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden font-display bg-background-light dark:bg-background-dark text-text-main dark:text-white transition-colors duration-200">
            <ArticleUrlSync locale={locale} />
            <Navbar />
            <main className="flex-grow pt-12 pb-16 px-4 md:px-8 max-w-[1000px] mx-auto w-full">
                
                {/* Breadcrumbs */}
                <div className="flex flex-wrap items-center gap-4 mb-8">
                    <Link href={`/?lang=${locale}`} className="flex items-center text-sm font-bold text-text-muted hover:text-primary transition-colors">
                        <Home size={18} className="mr-1.5" /> {common?.home || "Home"}
                    </Link>
                    <div className="size-1 rounded-full bg-border-light dark:bg-border-dark" />
                    <Link href={`/stories?lang=${locale}`} className="text-sm font-bold text-text-muted hover:text-primary transition-colors">
                        {navbar?.stories || "Stories"}
                    </Link>
                    <div className="size-1 rounded-full bg-border-light dark:bg-border-dark" />
                    <Link href={`/stories?topic=${encodeURIComponent(topicName)}&lang=${locale}`} className="text-sm font-bold text-text-muted hover:text-primary transition-colors">
                        {topicName}
                    </Link>
                </div>

                <div className="bg-white dark:bg-[#1a160f] rounded-3xl shadow-xl overflow-hidden border border-gray-100 dark:border-neutral-800">
                    <div className="flex flex-col md:flex-row md:items-center justify-between p-6 md:p-8 border-b border-gray-100 dark:border-neutral-800 gap-4">
                        <div className="flex items-center gap-4">
                            <div className="size-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                <ScrollText size={28} />
                            </div>
                            <div>
                                <h1 className="text-2xl md:text-3xl font-black text-text-main dark:text-white line-clamp-2">{matchedStory.subTopic}</h1>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 md:p-10">
                        {(matchedStory.imageUrl || matchedStory.imagePath || matchedStory.articleImage) && (
                            <div className="relative h-[300px] md:h-[500px] w-full rounded-2xl overflow-hidden mb-10 shadow-lg border border-black/5 ring-1 ring-black/5">
                                <img
                                    src={ensureAbsoluteUrl(matchedStory.imageUrl || matchedStory.imagePath || matchedStory.articleImage)}
                                    alt={matchedStory.subTopic}
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                            </div>
                        )}

                        {matchedStory.audioPath && (
                            <div className="mb-12">
                                <ClientAudioWrapper 
                                    matchedStory={matchedStory}
                                    categoryName={topicName}
                                    nextStoryId={nextStory?.id}
                                    prevStoryId={prevStory?.id}
                                />
                            </div>
                        )}

                        {/* Lunar Calendar Note for Ekadashi Stories */}
                        {Boolean(
                            (matchedStory.subTopic && (
                                matchedStory.subTopic.toLowerCase().includes('ekadashi') ||
                                matchedStory.subTopic.includes('ஏகாதசி') ||
                                matchedStory.subTopic.includes('एकादशी') ||
                                matchedStory.subTopic.includes('ಏಕಾದಶಿ') ||
                                matchedStory.subTopic.includes('ఏకాదశి') ||
                                matchedStory.subTopic.includes('ഏകാദശി')
                            )) ||
                            (topicName && (
                                topicName.toLowerCase().includes('ekadashi') ||
                                topicName.includes('ஏகாதசி') ||
                                topicName.includes('एकादशी') ||
                                topicName.includes('ಏಕಾದಶಿ') ||
                                topicName.includes('ఏకాదశి') ||
                                topicName.includes('ഏകാദശി')
                            ))
                        ) && (
                            <div className="mb-8 p-5 sm:p-6 rounded-2xl bg-amber-500/10 dark:bg-amber-950/20 border-2 border-amber-500/30 text-amber-950 dark:text-amber-100 flex items-start gap-4 shadow-sm not-prose">
                                <div className="size-10 rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5 shadow-inner">
                                    <Moon size={22} />
                                </div>
                                <div className="text-sm leading-relaxed">
                                    <h4 className="font-extrabold text-amber-900 dark:text-amber-300 text-sm sm:text-base mb-1.5 flex items-center gap-2">
                                        <span>{LUNAR_CALENDAR_NOTES[locale]?.title || LUNAR_CALENDAR_NOTES.en.title}</span>
                                    </h4>
                                    <p className="text-amber-950/90 dark:text-amber-100/90 font-medium leading-relaxed">
                                        {LUNAR_CALENDAR_NOTES[locale]?.desc || LUNAR_CALENDAR_NOTES.en.desc}
                                    </p>
                                </div>
                            </div>
                        )}

                        <div className="prose prose-stone dark:prose-invert max-w-none 
                            prose-headings:font-black prose-headings:tracking-tight
                            prose-h1:text-4xl prose-h1:mb-8
                            prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4
                            prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3
                            prose-p:text-lg prose-p:leading-relaxed prose-p:text-text-main dark:prose-p:text-gray-300
                            prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:bg-primary/5 prose-blockquote:p-6 prose-blockquote:rounded-r-2xl prose-blockquote:italic
                            prose-strong:text-primary prose-strong:font-bold">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {matchedStory.article}
                            </ReactMarkdown>
                        </div>

                        <div className="mt-16 pt-10 border-t border-gray-100 dark:border-neutral-800">
                            <PoojaVidhiQuiz
                                articleId={matchedStory.id}
                                articleTitle={matchedStory.subTopic}
                                locale={locale}
                                questions={matchedStory.questions ?? []}
                                quizType="story"
                            />
                        </div>

                        <div className="mt-16 pt-10 border-t border-gray-100 dark:border-neutral-800 text-center">
                            <p className="text-sm font-bold text-text-muted mb-6 uppercase tracking-[0.3em]">
                                {s?.shareStory || (locale === 'ta' ? 'இந்த கதையைப் பகிரவும்' : 'Share this Story')}
                            </p>
                            <ShareButtons 
                                articleUrl={articleUrl} 
                                subTopic={matchedStory.subTopic} 
                                messagePrefix={s?.checkOutStory || "Check out this devotional story:"}
                            />
                        </div>
                    </div>
                </div>

                {/* Navigation at bottom */}
                {(prevStory || nextStory) && (
                    <nav aria-label="Story Navigation" className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {prevStory ? (
                            <Link
                                href={`/stories/${prevStory.id}?lang=${locale}`}
                                className="group flex flex-col justify-between p-5 bg-white dark:bg-[#2a2418] border border-[#e7dfcf] dark:border-neutral-800 hover:border-primary/60 dark:hover:border-primary/60 rounded-2xl transition-all duration-200 shadow-sm hover:shadow-md text-left"
                            >
                                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-text-muted group-hover:text-primary transition-colors mb-2">
                                    <ChevronLeft size={16} aria-hidden="true" className="shrink-0 group-hover:-translate-x-0.5 transition-transform" />
                                    <span>{s?.prevStory || (locale === 'ta' ? 'முந்தைய கதை' : 'Previous Story')}</span>
                                </div>
                                <span className="text-sm md:text-base font-bold text-text-main dark:text-white group-hover:text-primary transition-colors line-clamp-2">
                                    {prevStory.subTopic}
                                </span>
                            </Link>
                        ) : (
                            <div className="hidden sm:block" />
                        )}

                        {nextStory ? (
                            <Link
                                href={`/stories/${nextStory.id}?lang=${locale}`}
                                className="group flex flex-col justify-between p-5 bg-primary/10 dark:bg-primary/15 border border-primary/30 hover:border-primary hover:bg-primary/15 dark:hover:bg-primary/20 rounded-2xl transition-all duration-200 shadow-sm hover:shadow-md text-right sm:col-start-2"
                            >
                                <div className="flex items-center justify-end gap-1.5 text-xs font-bold uppercase tracking-wider text-primary mb-2">
                                    <span>{s?.nextStory || (locale === 'ta' ? 'அடுத்த கதை' : 'Next Story')}</span>
                                    <ChevronLeft size={16} aria-hidden="true" className="rotate-180 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                                </div>
                                <span className="text-sm md:text-base font-bold text-text-main dark:text-white group-hover:text-primary transition-colors line-clamp-2">
                                    {nextStory.subTopic}
                                </span>
                            </Link>
                        ) : (
                            <div className="hidden sm:block" />
                        )}
                    </nav>
                )}
            </main>
            <Footer />
        </div>
    );
}
