'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { Mic, EyeOff, Trash2, Flag, ArrowLeft, ExternalLink } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const SERVICE_URL = 'https://nanashinokoe.jp';

const featuresData = {
  ja: [
    {
      icon: Mic,
      title: '声か文字で',
      description: '音声通話かチャットを選んで、知らない誰かと数分だけ雑談できます。',
    },
    {
      icon: EyeOff,
      title: '最初は匿名',
      description:
        '最初に相手に表示されるのは、匿名の名前と年代区分だけ。プレイヤーネーム（Xでログインしている場合はXの@ユーザー名も）は、お互いが「見せる」を選んだときだけ表示されます。',
    },
    {
      icon: Trash2,
      title: '残さない',
      description: '音声は保存しません。チャットの文章は会話が終わると削除します。',
    },
    {
      icon: Flag,
      title: '困ったときは',
      description: '会話中にいつでも退出・ブロック・通報ができます。',
    },
  ],
  en: [
    {
      icon: Mic,
      title: 'Voice or text',
      description: 'Choose a voice call or a text chat and make small talk with a stranger for a few minutes.',
    },
    {
      icon: EyeOff,
      title: 'Anonymous at first',
      description:
        'At first, the other person sees only an anonymous name and your age group. Your player name (and your X @username if you signed in with X) shows only if both of you choose to show it.',
    },
    {
      icon: Trash2,
      title: 'Nothing kept',
      description: 'Voice is never recorded. Chat messages are deleted when the conversation ends.',
    },
    {
      icon: Flag,
      title: 'If something goes wrong',
      description: 'You can leave, block or report at any time during a conversation.',
    },
  ],
};

const stepsData = {
  ja: [
    { title: '選ぶ', note: '音声通話かチャット' },
    { title: '話す', note: '最初は匿名で' },
    { title: '見せるか選ぶ', note: 'お互いが選べば、名前を表示' },
  ],
  en: [
    { title: 'Choose', note: 'Voice call or chat' },
    { title: 'Talk', note: 'Anonymously at first' },
    { title: 'Decide to show', note: 'Names show if both of you choose' },
  ],
};

const faqsData = {
  ja: [
    {
      q: 'どうやって使いますか？',
      a: 'ブラウザで nanashinokoe.jp を開き、XかGoogleのアカウントで始めます。アプリのインストールは要りません。',
    },
    {
      q: '誰が使えますか？',
      a: '18歳以上の方だけが使えます。性別や地域で相手を選ぶ機能はありません。恋愛・交際相手探しや性的な目的での利用は禁止です。',
    },
    {
      q: 'いつから使えますか？',
      a: '12月18日頃の公開を予定しています。',
    },
  ],
  en: [
    {
      q: 'How do I use it?',
      a: 'Open nanashinokoe.jp in your browser and start with your X or Google account. No app to install. The service is in Japanese.',
    },
    {
      q: 'Who can use it?',
      a: 'Adults 18 and over only. There is no way to pick people by gender or region. Using it to look for a romantic partner or for sexual purposes is prohibited.',
    },
    {
      q: 'When can I use it?',
      a: 'It is planned to open around December 18.',
    },
  ],
};

export default function NanashinokoePage() {
  const { language } = useLanguage();
  const features = featuresData[language];
  const steps = stepsData[language];
  const faqs = faqsData[language];

  const content = {
    ja: {
      backToProducts: '製品一覧に戻る',
      name: 'ナナシノコエ',
      tagline: '知らない誰かと、声か文字で。数分だけ。',
      lead: '匿名で雑談できる、18歳以上向けのサービスです。ブラウザだけで使えます。',
      openApp: 'ナナシノコエを開く',
      featuresTitle: '特徴',
      stepsTitle: '使い方',
      rules: '18歳以上限定。恋愛・交際相手探しや性的な目的での利用は禁止です。',
      faqTitle: 'よくある質問',
    },
    en: {
      backToProducts: 'Back to Products',
      name: 'Nanashinokoe',
      tagline: 'A stranger, by voice or text. Just a few minutes.',
      lead: 'An anonymous small-talk service for adults 18+, in Japanese. Runs in the browser.',
      openApp: 'Open Nanashinokoe',
      featuresTitle: 'Features',
      stepsTitle: 'How it works',
      rules: 'Adults 18+ only. Using it to look for a romantic partner or for sexual purposes is prohibited.',
      faqTitle: 'FAQ',
    },
  };
  const t = content[language];

  return (
    <>
      <Navigation />
      <main id="main-content" className="min-h-screen pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-8 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              {t.backToProducts}
            </Link>

            {/* Hero */}
            <div className="mb-16 border-b border-border pb-12">
              <div className="icon-frame !w-20 !h-20 md:!w-24 md:!h-24 !rounded-[18px] mb-6">
                <Image src="/images/products/nanashinokoe.png" alt={t.name} fill className="object-cover" priority />
              </div>
              <h1 className="text-[32px] md:text-[40px] font-semibold leading-[1.2] tracking-[-0.02em] mb-3">{t.name}</h1>
              <p className="text-base md:text-lg leading-[1.85] text-foreground mb-2">{t.tagline}</p>
              <p className="text-base leading-[1.85] text-muted-foreground mb-8">{t.lead}</p>
              <div className="flex flex-wrap gap-3">
                <a href={SERVICE_URL} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  {t.openApp}
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Features */}
            <section className="mb-16">
              <h2 className="text-xl font-semibold mb-6">{t.featuresTitle}</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {features.map((feature) => (
                  <div key={feature.title} className="card-i p-6">
                    <feature.icon className="w-5 h-5 text-muted-foreground mb-4" />
                    <h3 className="text-base font-semibold mb-2">{feature.title}</h3>
                    <p className="text-sm leading-[1.8] text-muted-foreground">{feature.description}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Steps */}
            <section className="mb-16">
              <h2 className="text-xl font-semibold mb-6">{t.stepsTitle}</h2>
              <ol className="grid md:grid-cols-3 gap-4">
                {steps.map((step, i) => (
                  <li key={step.title} className="card-i p-6">
                    <span className="font-mono text-[11px] text-muted-foreground tnum">{String(i + 1).padStart(2, '0')}</span>
                    <h3 className="mt-2 text-base font-semibold">{step.title}</h3>
                    <p className="mt-1 text-sm leading-[1.8] text-muted-foreground">{step.note}</p>
                  </li>
                ))}
              </ol>
              <p className="mt-6 text-sm leading-[1.8] text-muted-foreground">{t.rules}</p>
            </section>

            {/* FAQ */}
            <section>
              <h2 className="text-xl font-semibold mb-6">{t.faqTitle}</h2>
              <div className="space-y-3">
                {faqs.map((faq) => (
                  <div key={faq.q} className="card-i p-6">
                    <h3 className="font-semibold mb-2">{faq.q}</h3>
                    <p className="text-sm leading-[1.8] text-muted-foreground">{faq.a}</p>
                  </div>
                ))}
              </div>
              <div className="mt-10">
                <a href={SERVICE_URL} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  {t.openApp}
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
