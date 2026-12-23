'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { TreePine, MessageCircle, Headphones, Lightbulb, Mail, BookOpen, ArrowLeft, Smartphone, CreditCard, Languages, Check } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const icons = [TreePine, MessageCircle, Headphones, Lightbulb, Mail, BookOpen];

const content = {
  ja: {
    back: '製品一覧に戻る',
    name: 'おぼえるモールス信号 ポツ',
    tagline: '夜の木に光を灯して、モールス信号をおぼえる。',
    lead: '海の底にいる小さなロボット「ポツ」から、信号が届きます。読めるのは、きみが灯した文字だけ。一晩に1〜3文字ずつ灯すと、その文字だけでできた手紙が届いて、返事はきみが打ちます。',
    googlePlay: 'Google Play で公開準備中',
    privacy: 'プライバシーポリシー',
    screensTitle: '画面',
    screens: [
      '夜の木を、一文字ずつ灯す画面',
      '右は短く、左は長く。文字を灯す練習の画面',
      'ポツと信号で話す画面',
      '文字をおぼえると、ポツの言葉が読めてくる記録の画面',
      '画面を見ずに、耳だけで練習する画面',
      '毎日ひとつ届く「きょうのひとこと」の画面',
      '自分の言葉を信号の画像にする「ひみつの手紙」の画面',
      '速さの練習と模擬試験の画面',
    ],
    featuresTitle: 'できること',
    features: [
      { title: '木でおぼえる', description: '右へ行くと短く、左へ行くと長い。モールス信号のツリー図が、そのまま夜の木になっています。1文字を、見て、打って、聞き分けておぼえます。' },
      { title: 'ポツとの会話', description: '最初の日に届くのは、読めない言葉。文字をおぼえるごとに、少しずつ読めてきます。わすれかけたころに、ふくしゅうも出ます。' },
      { title: '耳だけの練習', description: '信号のあとに、声が答えを言います。画面を見なくても、歩きながらでも続けられます。' },
      { title: 'ひかり文と符号の一覧', description: '打った文を、光と音の信号にします。USBやBluetoothのキーボードとしてつながる鍵やパドルでも打てます。' },
      { title: '友だちに出せる謎', description: '毎日ひとつ届く「きょうのひとこと」と、自分の言葉を信号の画像にする「ひみつの手紙」。小さな木つきなので、モールスを知らない人も読めます。' },
      { title: '用語と過去問', description: '無線の用語とQ符号のクイズ、国内電信級陸上特殊無線技士の法規の過去問（3回分）、1アマ・2アマの法規に出る形の符号問題。' },
    ],
    packTitle: '合格パック（買い切り）',
    packLead: '試験を受ける人のための追加です。買うのは一度だけで、月ごとの支払いはありません。',
    pack: [
      '日本、カナダ、アメリカ、イギリスの試験にならった模擬試験。聞き取りも送信も自動で採点',
      '速さの練習の続き。カナは1分35字から75字まで（25字は無料）',
      'まちがえた文字だけを集める特訓と、点数の記録',
      '8人の相手と無線の順番で話す、英文の模擬交信',
    ],
    infoTitle: '製品情報',
    info: [
      { title: '対応OS', value: 'Android 8.0+' },
      { title: '価格', value: '基本無料 / 合格パック ¥480（買い切り）' },
      { title: 'ことば', value: '画面は日本語と英語。カナ（和文）とA–Z（欧文）' },
    ],
    faqTitle: 'よくある質問',
    faqs: [
      { q: 'モールス信号を何も知らなくても使えますか？', a: 'はい。最初の1文字から始まり、おぼえた文字だけで練習と会話が進みます。' },
      { q: '無料でどこまで使えますか？', a: '文字をおぼえる練習、ポツとの会話、ふくしゅう、耳だけの練習、ひかり文、用語と過去問は無料です。広告もありません。' },
      { q: '登録は必要ですか？', a: 'いりません。学習の記録は端末の中に残り、ADA Lab に送ることはありません。' },
    ],
    note: '法規の問題の著作権は公益財団法人日本無線協会にあります。このアプリは、試験をする団体とは関係のない個人の学習用アプリです。採点は練習用の目安です。',
  },
  en: {
    back: 'Back to Products',
    name: 'Potsu: Learn Morse Code',
    tagline: 'Light the night tree, one letter at a time.',
    lead: 'A small robot called Potsu is sending signals from the bottom of the sea. You can only read the letters you have lit. Light one to three letters an evening, and Potsu writes to you using only those. You key the reply yourself.',
    googlePlay: 'Coming soon to Google Play',
    privacy: 'Privacy Policy',
    screensTitle: 'Screens',
    screens: [
      'Lighting the night tree letter by letter',
      'Practice screen: right is short, left is long',
      'Talking to Potsu in Morse',
      'Messages that fill in as you learn more letters',
      'Ears-only practice',
      'The line of the day',
      'A secret letter: your own words as a picture in code',
      'Speed ladder and mock exams',
    ],
    featuresTitle: 'What you can do',
    features: [
      { title: 'Learn on a tree', description: 'Right is short, left is long: the classic Morse tree has become a tree at night. Follow each letter, key it, and know it by ear.' },
      { title: 'Talk to Potsu', description: 'The first message is full of holes, and each letter you learn fills some in. Reviews come back just before you forget.' },
      { title: 'Ears only', description: 'After each signal a voice gives the answer, so you can practice on a walk without looking.' },
      { title: 'Light mail and code chart', description: 'Turn any text into light and sound. Works with keys and paddles that connect as a USB or Bluetooth keyboard.' },
      { title: 'Puzzles to share', description: 'A new line from Potsu every day, and secret letters that turn your own words into a picture in code, with a small tree so anyone can read it.' },
      { title: 'Terms and Q codes', description: 'Radio terms and Q codes with sound, and a quiz.' },
    ],
    packTitle: 'Exam pack (one-time purchase)',
    packLead: 'Extras for people taking an exam. You pay once. There is no subscription.',
    pack: [
      'Mock exams modelled on tests in Canada, the USA, the UK and Japan, scored for you when you receive and when you send',
      'The rest of the speed ladder, 8 to 30 words a minute (5 is free)',
      'A drill made of the letters you miss, and your score history',
      'Practice contacts with eight stations, in the order operators use',
    ],
    infoTitle: 'Product Info',
    info: [
      { title: 'Supported OS', value: 'Android 8.0+' },
      { title: 'Price', value: 'Free / Exam pack ¥480 (one-time)' },
      { title: 'Languages', value: 'English and Japanese screens. International Morse and Japanese kana code' },
    ],
    faqTitle: 'FAQ',
    faqs: [
      { q: 'Can I start from zero?', a: 'Yes. You begin with a single letter, and every exercise uses only the letters you know.' },
      { q: 'What is free?', a: 'Learning every letter, talking to Potsu, reviews, ears-only practice, light mail, and radio terms are free. There are no ads.' },
      { q: 'Do I need an account?', a: 'No. Your progress stays on your device and is not sent to ADA Lab.' },
    ],
    note: 'Potsu is an independent study app and is not affiliated with any examining body, including ARRL, RSGB, the FCC and ISED. Scores are for practice only.',
  },
};

const infoIcons = [Smartphone, CreditCard, Languages];

export default function PotsuPage() {
  const { language } = useLanguage();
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
              {t.back}
            </Link>

            {/* Hero */}
            <div className="mb-16 border-b border-border pb-12">
              <div className="icon-frame !w-20 !h-20 md:!w-24 md:!h-24 !rounded-[18px] mb-6">
                <Image src="/images/products/potsu.webp" alt="" fill className="object-cover" priority />
              </div>
              <h1 className="text-[28px] md:text-[40px] font-semibold leading-[1.2] tracking-[-0.02em] mb-3">{t.name}</h1>
              <p className="text-base md:text-lg leading-[1.85] mb-3">{t.tagline}</p>
              <p className="text-[15px] leading-[1.9] text-muted-foreground mb-8 max-w-2xl">{t.lead}</p>
              <div className="flex flex-wrap gap-3">
                {/* TODO: Play Store公開後に Google Play へのリンクに替える */}
                <span className="inline-flex items-center gap-2 h-10 px-4 rounded-btn border border-dashed border-line-strong text-sm text-muted-foreground">
                  {t.googlePlay}
                </span>
                <a href="/privacy#potsu" className="btn">
                  {t.privacy}
                </a>
              </div>
            </div>

            {/* Screens: スマホでは横に送る、広い画面では4列 */}
            <section className="mb-16">
              <h2 className="text-xl font-semibold mb-6">{t.screensTitle}</h2>
              <ul
                className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-3 md:mx-0 md:grid md:grid-cols-4 md:gap-4 md:overflow-visible md:px-0 md:pb-0"
                tabIndex={0}
                aria-label={t.screensTitle}
              >
                {t.screens.map((alt, i) => (
                  <li key={alt} className="w-[62%] max-w-[260px] shrink-0 snap-start md:w-auto md:max-w-none">
                    <Image
                      src={`/images/works/potsu-${language}-${i + 1}.webp`}
                      alt={alt}
                      width={540}
                      height={960}
                      className="h-auto w-full rounded-md border border-border"
                    />
                  </li>
                ))}
              </ul>
            </section>

            {/* Features */}
            <section className="mb-16">
              <h2 className="text-xl font-semibold mb-6">{t.featuresTitle}</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {t.features.map((feature, i) => {
                  const Icon = icons[i];
                  return (
                    <div key={feature.title} className="card-i p-6">
                      <Icon className="w-5 h-5 text-muted-foreground mb-4" />
                      <h3 className="text-base font-semibold mb-2">{feature.title}</h3>
                      <p className="text-sm leading-[1.8] text-muted-foreground">{feature.description}</p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Exam pack */}
            <section className="mb-16">
              <h2 className="text-xl font-semibold mb-6">{t.packTitle}</h2>
              <div className="card-i p-6">
                <p className="text-sm leading-[1.8] text-muted-foreground mb-4">{t.packLead}</p>
                <ul className="space-y-3">
                  {t.pack.map((item) => (
                    <li key={item} className="flex gap-3 text-sm leading-[1.8]">
                      <Check className="mt-1 w-4 h-4 shrink-0 text-muted-foreground" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Product Info */}
            <section className="mb-16">
              <h2 className="text-xl font-semibold mb-6">{t.infoTitle}</h2>
              <div className="grid md:grid-cols-3 gap-4">
                {t.info.map((item, i) => {
                  const Icon = infoIcons[i];
                  return (
                    <div key={item.title} className="card-i p-6">
                      <Icon className="w-5 h-5 text-muted-foreground mb-4" />
                      <h3 className="text-base font-semibold mb-2">{item.title}</h3>
                      <p className="text-sm leading-[1.8] text-muted-foreground">{item.value}</p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* FAQ */}
            <section>
              <h2 className="text-xl font-semibold mb-6">{t.faqTitle}</h2>
              <div className="space-y-3">
                {t.faqs.map((faq) => (
                  <div key={faq.q} className="card-i p-6">
                    <h3 className="font-semibold mb-2">{faq.q}</h3>
                    <p className="text-sm leading-[1.8] text-muted-foreground">{faq.a}</p>
                  </div>
                ))}
              </div>
              <p className="mt-8 text-[13px] leading-[1.8] text-muted-foreground">{t.note}</p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
