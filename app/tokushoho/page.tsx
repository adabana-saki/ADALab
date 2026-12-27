'use client';

import { PageHeader } from '@/components/design/PageHeader';
import { useLanguage } from '@/contexts/LanguageContext';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';

type Row = { label: string; value: string };

const content: Record<'ja' | 'en', { title: string; lastUpdated: string; note: string; rows: Row[] }> = {
  ja: {
    title: '特定商取引法に基づく表記',
    lastUpdated: '最終更新日: 2026年12月12日',
    note: '個人事業のため、事業者の氏名・住所・電話番号は、ご請求いただいた場合に遅滞なく開示します。下記メールアドレスまでご連絡ください。',
    rows: [
      { label: '販売事業者', value: 'ADA Lab（個人事業）\n氏名はご請求があれば遅滞なく開示します' },
      { label: '所在地', value: 'ご請求があれば遅滞なく開示します' },
      { label: '電話番号', value: 'ご請求があれば遅滞なく開示します' },
      { label: 'メールアドレス', value: 'info.adalabtech@gmail.com' },
      { label: '販売価格', value: '各アプリのストア掲載ページおよびアプリ内の購入画面に表示します（消費税込み）。\n例: Navi プレミアム（買い切り）¥490、Navi 開発支援（任意の寄付）¥100〜¥3,000' },
      { label: '商品代金以外の必要料金', value: 'アプリのダウンロードや利用にかかる通信料はお客様のご負担となります。' },
      { label: '支払方法', value: 'Google Play などアプリストアが提供する決済方法' },
      { label: '支払時期', value: '購入手続きの完了時に、各アプリストアの規定に従って請求されます。' },
      { label: '提供時期', value: '決済完了後、ただちにご利用いただけます。' },
      { label: '返品・キャンセル', value: 'デジタルコンテンツの性質上、購入後のキャンセルはお受けしていません。返金は各アプリストアの返金ポリシーに従います（Google Play では購入から48時間以内であればストアから返金をリクエストできます）。それ以降のご相談は上記メールアドレスまでご連絡ください。' },
      { label: '動作環境', value: '各アプリのストア掲載ページに記載しています（例: Navi は Android 8.0 以降）。' },
    ],
  },
  en: {
    title: 'Legal Notice (Specified Commercial Transactions Act)',
    lastUpdated: 'Last updated: December 12, 2026',
    note: 'As a sole proprietorship, our name, address and phone number will be disclosed without delay upon request. Please contact us at the email address below.',
    rows: [
      { label: 'Seller', value: 'ADA Lab (sole proprietorship)\nName disclosed without delay upon request' },
      { label: 'Address', value: 'Disclosed without delay upon request' },
      { label: 'Phone', value: 'Disclosed without delay upon request' },
      { label: 'Email', value: 'info.adalabtech@gmail.com' },
      { label: 'Price', value: 'Shown on each app\'s store listing and in-app purchase screen (tax included).\nExample: Navi Premium (one-time) ¥490; Navi support (optional donation) ¥100–¥3,000' },
      { label: 'Additional fees', value: 'Data charges for downloading and using apps are paid by the customer.' },
      { label: 'Payment method', value: 'Payment methods offered by the app store, such as Google Play' },
      { label: 'Payment timing', value: 'Charged when the purchase is completed, under each app store\'s rules.' },
      { label: 'Delivery', value: 'Available immediately after payment.' },
      { label: 'Returns and cancellations', value: 'Because these are digital goods, purchases cannot be cancelled. Refunds follow each app store\'s refund policy (on Google Play you can request a refund from the store within 48 hours of purchase). After that, please contact us at the email above.' },
      { label: 'System requirements', value: 'Listed on each app\'s store page (e.g. Navi requires Android 8.0 or later).' },
    ],
  },
};

export default function TokushohoPage() {
  const { language } = useLanguage();
  const t = content[language];

  return (
    <>
      <Navigation />
      <main id="main-content" className="min-h-screen bg-background">
        <PageHeader eyebrow="Legal" en="Notice" label={t.title} sub={t.lastUpdated} />

        <div className="container mx-auto px-4 pt-12 pb-16 max-w-4xl">
          <p className="text-muted-foreground leading-relaxed mb-10">{t.note}</p>
          <dl className="divide-y divide-foreground/15 border-y border-border">
            {t.rows.map((row) => (
              <div key={row.label} className="grid gap-2 py-5 md:grid-cols-[14rem_1fr] md:gap-6">
                <dt className="font-semibold tracking-tight">{row.label}</dt>
                <dd className="text-muted-foreground whitespace-pre-line leading-relaxed">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </main>
      <Footer />
    </>
  );
}
