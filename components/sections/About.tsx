'use client';

import { SectionHeading } from '@/components/design/SectionHeading';
import { motion } from 'framer-motion';
import { WifiOff, SlidersHorizontal, Hand, MessageSquare } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { QiitaFeed } from '../QiitaFeed';

// 作るときに決めているルール（一人称・言い切り）
const rulesData = {
  ja: [
    {
      icon: WifiOff,
      title: '手元で動く。',
      description: 'ネットが切れても、サーバーが落ちても止まらない。端末の中で完結する作りを選びます。',
    },
    {
      icon: SlidersHorizontal,
      title: '迷わせない。',
      description: '機能を足すより、迷う画面を減らす。説明なしで使えることが基準です。',
    },
    {
      icon: Hand,
      title: '使うものを作る。',
      description: '「誰かが使うかも」では作らない。自分たちが毎日開くものだけを形にします。',
    },
  ],
  en: [
    {
      icon: WifiOff,
      title: 'Runs on your device.',
      description: 'No connection, no server? It keeps working. We choose designs that run entirely on your device.',
    },
    {
      icon: SlidersHorizontal,
      title: 'No guesswork.',
      description: 'Fewer confusing screens beat more features. It should work without instructions.',
    },
    {
      icon: Hand,
      title: 'Build what we use.',
      description: 'Never "someone might use it." We only ship what we open every day ourselves.',
    },
  ],
};

// サイトに嘘の数字を置かないため、実際に稼働している事実だけを表示
const stats = [
  // 公開中: adalab focus / adalab shield / QRaft / PuzzMe / BoolShoot（ゲーム一覧の各ゲームは除く）
  { value: 3, suffix: '', label: 'Live' },
  { value: 2025, suffix: '', label: 'Since' },
  { value: 7, suffix: '', label: 'Products' },
];

export function About() {
  const { language } = useLanguage();
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';
  const rules = rulesData[language];

  const content = {
    ja: {
      description: '困りごとから作る。AI で速く、仕上げは丁寧に。',
      missionLabel: 'なぜ作っているか',
      mission: 'はじまりは、勉強と作業のあいだでタイマー・TODO・学習記録の3つのアプリを行き来する面倒さでした。それを1つにまとめた「adalab focus」から ADA Lab は始まり、いまはご依頼の開発や、AI × いろいろな分野の研究にも広がっています。',
      philosophy: '声は、そのまま次の改善に。',
      philosophyDesc: 'Discord や X でもらった意見の多くは、そのまま製品に入っています。',
    },
    en: {
      description: 'We start from real problems. Fast with AI, finished with care.',
      missionLabel: 'Why I build this',
      mission: 'It started with the hassle of juggling three apps — a timer, a to-do list and a study log — between studying and work. Merging them into one became adalab focus, and ADA Lab grew from there into client work and research on many fields × AI.',
      philosophy: 'Your feedback ships.',
      philosophyDesc: 'Much of what people tell us on Discord or X goes straight into the products.',
    },
  };

  return (
    <section id="about" className="py-20 md:py-28 bg-background relative overflow-hidden">
      {/* Background decoration */}
      <div className={`hidden md:block absolute top-0 right-0 w-96 h-96 rounded-full blur-[120px] ${
        isLight ? 'bg-primary/10' : 'bg-primary/5'
      }`} />
      <div className={`hidden md:block absolute bottom-0 left-0 w-96 h-96 rounded-full blur-[120px] ${
        isLight ? 'bg-secondary/10' : 'bg-secondary/5'
      }`} />

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <SectionHeading index="03" en="About" label={content[language].missionLabel} sub={content[language].description} />

        {/* 物語と数字 */}
        <div className="grid gap-12 md:grid-cols-12 md:gap-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="md:col-span-7"
          >
            <p className="mb-6 text-xs font-mono uppercase tracking-[0.06em] text-muted-foreground">
              {language === 'ja' ? 'はじまり' : 'The story'}
            </p>
            <p className="max-w-[34em] text-lg md:text-[1.375rem] font-medium leading-[1.9]">
              {content[language].mission}
            </p>
          </motion.div>
          <dl className="md:col-span-5 md:col-start-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 * index }}
                className="flex items-end justify-between gap-6 border-t border-foreground/15 py-5 last:border-b"
              >
                <dt className="pb-2 text-xs font-mono uppercase tracking-[0.06em] text-muted-foreground">{stat.label}</dt>
                <dd className="font-grotesk text-6xl md:text-7xl font-bold leading-none tracking-[-0.05em]">
                  {stat.value < 100 ? String(stat.value).padStart(2, '0') : stat.value}
                  {stat.suffix}
                </dd>
              </motion.div>
            ))}
          </dl>
        </div>

        {/* 作るときに決めていること */}
        <div className="mt-20 md:mt-28">
          <p className="mb-2 flex items-baseline justify-between text-xs font-mono uppercase tracking-[0.06em] text-muted-foreground">
            <span>{language === 'ja' ? '作るときに決めていること' : 'How I decide what to build'}</span>
            <span>Principles</span>
          </p>
          <ol className="border-b border-foreground/15">
            {rules.map((rule, index) => (
              <motion.li
                key={rule.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 * index }}
                className="grid gap-3 border-t border-foreground/15 py-8 md:grid-cols-12 md:gap-8 md:py-10"
              >
                <span className="font-grotesk text-sm text-muted-foreground md:col-span-1 md:pt-2">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="text-2xl md:text-4xl font-bold leading-tight tracking-[-0.02em] md:col-span-6">{rule.title}</h3>
                <p className="leading-relaxed text-muted-foreground md:col-span-5 md:pt-2">{rule.description}</p>
              </motion.li>
            ))}
          </ol>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mt-14 max-w-4xl text-xl md:text-3xl font-medium leading-relaxed"
          >
            <MessageSquare className="mr-3 inline -mt-1 text-primary" size={28} />
            {content[language].philosophy}
            <span className="mt-3 block text-base md:text-lg font-normal text-muted-foreground">{content[language].philosophyDesc}</span>
          </motion.p>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-4 md:gap-6">
          {/* 技術ブログ（Qiita） */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="col-span-1 md:col-span-6 lg:col-span-12"
          >
            <QiitaFeed />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
