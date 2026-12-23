'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Check } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { Noren } from './Noren';
import { OldLetters } from './OldLetters';
import { Story } from './Story';

const content = {
  ja: {
    back: '製品一覧に戻る',
    name: 'くずし字ドリル',
    tagline: '変体仮名と古文書の字を、読めて書けるようになる練習アプリ。',
    lead: 'そば屋ののれん、箸袋、うなぎ屋の看板。町には、読めそうで読めない字が残っています。くずし字ドリルは、昔のひらがな「変体仮名」286字と、古い本によく出る漢字150字を、もとの漢字がくずれていく様子から覚えるアプリです。',
    googlePlay: 'Google Play で公開準備中',
    privacy: 'プライバシーポリシー',
    tryTitle: '江戸時代の本の字を、読んでみる',
    tryLead: '本から切り抜いた本物の写真です。アプリにも、同じ形の問題があります。',
    screensTitle: '画面',
    screens: [
      '江戸時代の本の写真を見て、読みを選ぶ',
      'つまみを動かすと、漢字がくずれて字になる',
      '読めない字を指で書いて、似た字をさがす',
      '古い本によく出る漢字を、写真で覚える',
      '変体仮名286字の五十音の表',
      '指で書くと、その場で点が出る',
      '伊勢物語のはじまりを、くずし字で読む',
      '百人一首を、くずし字で読む',
    ],
    featuresTitle: 'できること',
    features: [
      { title: '形のわけから覚える', description: 'もとの漢字が少しずつくずれて、いまの形になるまでを見て覚えます。' },
      { title: '本物の字で読む', description: '江戸時代の本6冊から切り抜いた写真で、書く人によって違う形を読みます。' },
      { title: '読めない字を調べる', description: '町や博物館で会った字を指で書くと、似ている順に候補が出ます。' },
      { title: '書いて採点', description: 'お手本がだんだん消えて、最後は思い出して書きます。採点は形の近さを見ます。' },
      { title: '古典と百人一首', description: '竹取物語、枕草子、源氏物語などの書き出しと、百人一首100首をくずし字で読みます。' },
      { title: '忘れるころに復習', description: '忘れそうな字だけが出てきます。取りちがえた2つの字を見分ける練習もあります。' },
    ],
    priceTitle: '無料と全部入り',
    plans: [
      {
        name: '無料',
        note: '広告も登録もありません。',
        items: ['町の看板と竹取物語', 'よく使う24字と、食べもののことば48語', '書いて調べる', '復習とテスト', 'ひらがなをくずし字の絵にする手紙'],
      },
      {
        name: '全部入り ¥480',
        note: '買うのは一度だけです。月ごとの支払いはありません。',
        items: ['変体仮名286字ぜんぶの表と字典', '本物の字と、よく出る漢字150字', '残りの本9冊と、百人一首100首', 'ことば359語', '書いて採点と、50点満点の力だめし'],
      },
    ],
    infoTitle: '製品情報',
    info: [
      { title: '対応OS', value: 'Android 8.0以上' },
      { title: '価格', value: '基本無料、全部入り ¥480（買い切り）' },
      { title: 'ことば', value: '日本語' },
    ],
    faqTitle: 'よくある質問',
    faqs: [
      { q: 'くずし字を何も知らなくても使えますか？', a: 'はい。看板でよく見る数文字から始まり、覚えた字を使って読む練習に進みます。' },
      { q: '古文書をカメラで読み取れますか？', a: 'いいえ。自分で読めるようになるための練習アプリです。読めない字は、指で書いて調べられます。' },
      { q: '書き順も見てもらえますか？', a: 'いいえ。採点は形の近さだけを見ます。書き順と筆づかいは見ません。' },
      { q: '学習の記録はどこに残りますか？', a: '端末の中です。記録や書いた字を、ADA Lab に送ることはありません。' },
    ],
    creditTitle: '字の出どころ',
    credit: '古い本の字の写真は『日本古典籍くずし字データセット』（国文研所蔵／CODH加工）doi:10.20676/00000340 から字を選び、小さくしたものです。',
    test: '力だめしの問題はこのアプリで作ったもので、検定の団体とは関係ありません。',
  },
  en: {
    back: 'Back to Products',
    name: 'Kuzushiji Drill (くずし字ドリル)',
    tagline: 'Learn to read and write the cursive letters of old Japan.',
    lead: 'Soba shop curtains, chopstick sleeves, eel restaurant signs: Japan is still full of letters most people can no longer read. Kuzushiji Drill teaches all 286 hentaigana in Unicode, plus 150 kanji common in old books, by showing how each kanji wore down into its cursive shape. The app itself is in Japanese.',
    googlePlay: 'Coming soon to Google Play',
    privacy: 'Privacy Policy',
    tryTitle: 'Read a letter from an Edo-period book',
    tryLead: 'These are photos of real letters cut from old books. The app has exercises just like this.',
    screensTitle: 'Screens',
    screens: [
      'Choose the reading of a letter photographed from an old book',
      'Move the slider and a kanji wears down into a letter',
      'Draw a letter you cannot read to find ones like it',
      'Learn kanji common in old books from photos',
      'The chart of all 286 hentaigana',
      'Write with a finger and get a score at once',
      'Read the opening of the Tales of Ise in old letters',
      'Read the Hundred Poets in old letters',
    ],
    featuresTitle: 'What you can do',
    features: [
      { title: 'Learn why it looks that way', description: 'Watch the original kanji wear down, step by step, into the shape you see.' },
      { title: 'Read real letters', description: 'Photos cut from six Edo-period books show how the same letter changes from hand to hand.' },
      { title: 'Look up a letter', description: 'Draw a letter you met in town or at a museum, and the closest matches come up first.' },
      { title: 'Write and be scored', description: 'The model fades until you write from memory. The score looks at how close the shape is.' },
      { title: 'Classics and poems', description: 'Read the openings of classics such as The Tale of Genji, and all 100 poems of the Hundred Poets.' },
      { title: 'Review in time', description: 'Only the letters you are about to forget come back, along with pairs you mixed up.' },
    ],
    priceTitle: 'Free and full version',
    plans: [
      {
        name: 'Free',
        note: 'No ads and no account.',
        items: ['Shop signs and The Tale of the Bamboo Cutter', '24 common letters and 48 food words', 'Look up a letter by drawing it', 'Reviews and tests', 'Letters that turn your hiragana into old script'],
      },
      {
        name: 'Full version ¥480',
        note: 'You pay once. There is no subscription.',
        items: ['The chart and dictionary of all 286 hentaigana', 'Real letters and 150 common kanji', 'Nine more classics and 100 poems', '359 words', 'Scored writing and a 50-point test'],
      },
    ],
    infoTitle: 'Product Info',
    info: [
      { title: 'Supported OS', value: 'Android 8.0 or later' },
      { title: 'Price', value: 'Free, full version ¥480 (one-time)' },
      { title: 'Language', value: 'Japanese' },
    ],
    faqTitle: 'FAQ',
    faqs: [
      { q: 'Can I start from zero?', a: 'Yes, if you can read hiragana. You begin with a few letters seen on shop signs and read using the ones you know.' },
      { q: 'Can it read old documents with the camera?', a: 'No. It is a practice app for learning to read them yourself. You can look up a letter by drawing it.' },
      { q: 'Does it check stroke order?', a: 'No. The score only looks at how close the shape is.' },
      { q: 'Where is my progress kept?', a: 'On your device. Your progress and what you write are never sent to ADA Lab.' },
    ],
    creditTitle: 'Where the letters come from',
    credit: 'The photos of old letters are selected and reduced from 『日本古典籍くずし字データセット』 (National Institute of Japanese Literature / processed by CODH), doi:10.20676/00000340.',
    test: 'The test questions were made for this app, which is not affiliated with any examining body.',
  },
};

export default function KuzushijiPage() {
  const { language } = useLanguage();
  const t = content[language];

  return (
    <>
      <Navigation />
      <main id="main-content" className="min-h-screen pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <Link href="/products" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-8 transition-colors">
              <ArrowLeft className="w-4 h-4" />
              {t.back}
            </Link>

            <h1 className="text-[28px] md:text-[40px] font-semibold leading-[1.2] tracking-[-0.02em] mb-3">{t.name}</h1>
            <p className="text-base md:text-lg leading-[1.85] mb-10">{t.tagline}</p>

            <Noren language={language} />

            <div className="mt-8 mb-16">
              <p className="text-[15px] leading-[1.9] text-muted-foreground mb-8 max-w-2xl">{t.lead}</p>
              <div className="flex flex-wrap gap-3">
                {/* TODO: Play Store公開後に Google Play へのリンクに替える */}
                <span className="inline-flex items-center gap-2 h-10 px-4 rounded-btn border border-dashed border-line-strong text-sm text-muted-foreground">
                  {t.googlePlay}
                </span>
                <a href="/privacy#kuzushiji" className="btn">
                  {t.privacy}
                </a>
              </div>
            </div>

            <Story language={language} />

            <section className="mb-16">
              <h2 className="text-xl font-semibold mb-2">{t.tryTitle}</h2>
              <p className="text-sm leading-[1.8] text-muted-foreground mb-6">{t.tryLead}</p>
              <OldLetters language={language} />
            </section>

            {/* Screens: スマホでは横に送る、広い画面では4列 */}
            <section className="mb-16">
              <h2 className="text-xl font-semibold mb-6">{t.screensTitle}</h2>
              <ul
                className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-3 md:mx-0 md:grid md:grid-cols-4 md:gap-x-4 md:gap-y-8 md:overflow-visible md:px-0 md:pb-0"
                tabIndex={0}
                aria-label={t.screensTitle}
              >
                {t.screens.map((caption, i) => (
                  <li key={caption} className="w-[62%] max-w-[260px] shrink-0 snap-start md:w-auto md:max-w-none">
                    <Image
                      src={`/images/works/kuzushiji/screen-${i + 1}.webp`}
                      alt=""
                      width={540}
                      height={1004}
                      className="h-auto w-full rounded-md border border-border"
                    />
                    <p className="mt-2 text-[13px] leading-[1.7] text-muted-foreground">{caption}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section className="mb-16">
              <h2 className="text-xl font-semibold mb-4">{t.featuresTitle}</h2>
              <dl className="border-t border-border">
                {t.features.map((f) => (
                  <div key={f.title} className="grid gap-1 border-b border-border py-4 md:grid-cols-[240px_1fr] md:gap-6">
                    <dt className="text-base font-semibold">{f.title}</dt>
                    <dd className="text-sm leading-[1.8] text-muted-foreground">{f.description}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="mb-16">
              <h2 className="text-xl font-semibold mb-6">{t.priceTitle}</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {t.plans.map((plan) => (
                  <div key={plan.name} className="card-i p-6">
                    <h3 className="text-lg font-semibold">{plan.name}</h3>
                    <p className="mt-1 mb-4 text-sm leading-[1.8] text-muted-foreground">{plan.note}</p>
                    <ul className="space-y-2">
                      {plan.items.map((item) => (
                        <li key={item} className="flex gap-3 text-sm leading-[1.8]">
                          <Check className="mt-1 w-4 h-4 shrink-0 text-muted-foreground" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-16">
              <h2 className="text-xl font-semibold mb-4">{t.infoTitle}</h2>
              <dl className="border-t border-border">
                {t.info.map((item) => (
                  <div key={item.title} className="grid grid-cols-[110px_1fr] gap-6 border-b border-border py-3 text-sm md:grid-cols-[240px_1fr]">
                    <dt className="font-semibold">{item.title}</dt>
                    <dd className="text-muted-foreground">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="mb-16">
              <h2 className="text-xl font-semibold mb-6">{t.faqTitle}</h2>
              <div className="space-y-3">
                {t.faqs.map((faq) => (
                  <div key={faq.q} className="card-i p-6">
                    <h3 className="font-semibold mb-2">{faq.q}</h3>
                    <p className="text-sm leading-[1.8] text-muted-foreground">{faq.a}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-sm font-semibold mb-2">{t.creditTitle}</h2>
              <p className="text-[13px] leading-[1.8] text-muted-foreground">
                {t.credit}{' '}
                <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.ja" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">
                  CC BY-SA 4.0
                </a>
              </p>
              <p className="mt-2 text-[13px] leading-[1.8] text-muted-foreground">{t.test}</p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
