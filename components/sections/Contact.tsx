'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Github, Twitter, Send, AlertCircle, ArrowUpRight } from 'lucide-react';
import { FaDiscord } from 'react-icons/fa';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Toast } from '../ui/toast';
import { EmailLink } from '../ui/EmailLink';
import { FormProgress } from '../ui/ProgressIndicator';
import { SuccessCelebration } from '../effects/SuccessCelebration';
import emailjs from '@emailjs/browser';
import { useLanguage } from '@/contexts/LanguageContext';

const socialLinks = [
  { icon: Github, label: 'GitHub', href: 'https://github.com/adabana-saki' },
  { icon: Twitter, label: 'X', href: 'https://x.com/adasaki_159tech' },
  { icon: FaDiscord, label: 'Discord', href: 'https://discord.gg/7Egm8uJPDs' },
];

// id は /?type=game#contact のように、種別を選んだ状態で開くリンクにも使う（変えると外のリンクが効かなくなる）
const inquiryTypes = [
  { id: 'work', ja: 'お仕事・開発のご相談', en: 'Development request' },
  { id: 'product', ja: 'プロダクトに関するお問い合わせ', en: 'Product Inquiry' },
  { id: 'game', ja: 'ゲームに関するお問い合わせ', en: 'Game Inquiry' },
  { id: 'bug', ja: 'バグ報告・機能要望', en: 'Bug Report / Feature Request' },
  { id: 'partnership', ja: 'パートナーシップ', en: 'Partnership' },
  { id: 'other', ja: 'その他', en: 'Other' },
];

const CONTACT_WORKER_URL =
  process.env.NEXT_PUBLIC_CONTACT_WORKER_URL || 'https://adalab-contact.info-adalabtech.workers.dev';

/**
 * お問い合わせを Worker（workers/contact）へ送る。
 * notified: 通知まで届いた / stored: 控えだけ残った / failed: つながらない / rejected: 送りすぎや入力の誤りで断られた
 */
async function sendToWorker(inquiry: {
  name: string;
  email: string;
  type: string;
  message: string;
}): Promise<'notified' | 'stored' | 'failed' | 'rejected'> {
  try {
    const res = await fetch(`${CONTACT_WORKER_URL}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(inquiry),
      signal: AbortSignal.timeout(10000),
    });
    if (res.status === 400 || res.status === 429) return 'rejected';
    if (!res.ok) return 'failed';
    const result = (await res.json()) as { stored: boolean; notified: boolean };
    if (result.notified) return 'notified';
    return result.stored ? 'stored' : 'failed';
  } catch (error) {
    console.error('Contact worker error:', error);
    return 'failed';
  }
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function Contact() {
  const { language } = useLanguage();

  const content = {
    ja: {
      subtitle: 'プロダクトに関するお問い合わせ、ご質問などお気軽にご連絡ください',
      contactUs: '連絡先',
      email: 'メールアドレス',
      hours: '返信の目安',
      operator: '運営',
      name: 'お名前',
      namePlaceholder: '山田太郎',
      emailLabel: 'メールアドレス',
      inquiryType: 'お問い合わせ種別',
      selectPlaceholder: '選択してください',
      message: 'メッセージ',
      messagePlaceholder: 'ご用件、ご質問、ご感想など',
      submit: '送信する',
      submitting: '送信中...',
      submitted: '送信完了',
      thankYou: 'お問い合わせありがとうございます。',
      confirmEmail: '確認メールをお送りしましたのでご確認ください。',
      willContact: '内容を確認次第、ご連絡いたします。',
      newInquiry: '新しいお問い合わせ',
      formUnavailable: 'お問い合わせフォームは現在ご利用いただけません。',
      contactByEmail: 'メールにてお問い合わせください: ',
      followUs: 'フォローする',
      checkInput: '入力内容を確認してください',
      sendFailed: '送信できませんでした。お手数ですが info.adalabtech@gmail.com へ直接メールしてください。',
      nameRequired: 'お名前を入力してください',
      nameMinLength: 'お名前は2文字以上で入力してください',
      emailRequired: 'メールアドレスを入力してください',
      emailInvalid: '有効なメールアドレスを入力してください',
      messageRequired: 'メッセージを入力してください',
      messageMinLength: 'メッセージは10文字以上で入力してください',
    },
    en: {
      subtitle: 'Questions about the apps? Feel free to reach out — it comes straight to me.',
      contactUs: 'Get in Touch',
      email: 'Email',
      hours: 'Response time',
      operator: 'Built by',
      name: 'Name',
      namePlaceholder: 'John Doe',
      emailLabel: 'Email',
      inquiryType: 'Inquiry Type',
      selectPlaceholder: 'Please select',
      message: 'Message',
      messagePlaceholder: 'Write your questions or feedback about the apps',
      submit: 'Send Message',
      submitting: 'Sending...',
      submitted: 'Message Sent',
      thankYou: 'Thank you for your inquiry.',
      confirmEmail: 'Please check your email for confirmation.',
      willContact: 'I\'ll get back to you once I\'ve read your message.',
      newInquiry: 'New Inquiry',
      formUnavailable: 'The contact form is currently unavailable.',
      contactByEmail: 'Please email me: ',
      followUs: 'Follow Us',
      checkInput: 'Please check your input',
      sendFailed: 'Could not send. Please email info.adalabtech@gmail.com directly.',
      nameRequired: 'Please enter your name',
      nameMinLength: 'Name must be at least 2 characters',
      emailRequired: 'Please enter your email',
      emailInvalid: 'Please enter a valid email address',
      messageRequired: 'Please enter a message',
      messageMinLength: 'Message must be at least 10 characters',
    },
  };

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    inquiryType: '',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error'; isVisible: boolean }>({
    message: '',
    type: 'success',
    isVisible: false,
  });
  const [isConfigured, setIsConfigured] = useState(true);

  useEffect(() => {
    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;
    setIsConfigured(!!(serviceId && templateId && publicKey));
  }, []);

  // ?type=game のように指定されていたら、その種別を選んでおく
  useEffect(() => {
    const type = new URLSearchParams(window.location.search).get('type');
    const hasType = inquiryTypes.some((t) => t.id === type);
    if (hasType) {
      setFormData(prev => ({ ...prev, inquiryType: type as string }));
    }
    // このセクションは後から読み込まれ、ブラウザの #contact への移動が効かないので、ここで動かす
    if (window.location.hash === '#contact' && window.scrollY < 10) {
      const target = document.getElementById(hasType ? 'contact-form' : 'contact');
      target?.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
  }, []);

  const validateField = (name: string, value: string): string | undefined => {
    const c = content[language];
    switch (name) {
      case 'name':
        if (!value.trim()) return c.nameRequired;
        if (value.length < 2) return c.nameMinLength;
        break;
      case 'email':
        if (!value.trim()) return c.emailRequired;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return c.emailInvalid;
        break;
      case 'message':
        if (!value.trim()) return c.messageRequired;
        if (value.length < 10) return c.messageMinLength;
        break;
    }
    return undefined;
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    newErrors.name = validateField('name', formData.name);
    newErrors.email = validateField('email', formData.email);
    newErrors.message = validateField('message', formData.message);

    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched
    setTouched({ name: true, email: true, message: true });

    if (!validateForm()) {
      setToast({
        message: content[language].checkInput,
        type: 'error',
        isVisible: true,
      });
      setTimeout(() => setToast(prev => ({ ...prev, isVisible: false })), 4000);
      return;
    }

    setIsSubmitting(true);

    try {
      // EmailJS設定
      const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
      const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
      const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

      if (!serviceId || !templateId || !publicKey) {
        throw new Error('EmailJS is not configured');
      }

      const typeLabel = inquiryTypes.find((t) => t.id === formData.inquiryType)?.[language] ?? '未選択';
      const params = {
        name: formData.name,
        email: formData.email,
        inquiry_type: typeLabel,
        message: formData.message,
        time: new Date().toLocaleString('ja-JP'),
      };

      // 運営者への通知は Worker から送る。送れなかったときだけ EmailJS で送り直す
      const received = await sendToWorker({
        name: formData.name,
        email: formData.email,
        type: typeLabel,
        message: formData.message,
      });
      if (received === 'rejected') {
        throw new Error('Contact worker rejected the inquiry');
      }
      if (received !== 'notified') {
        try {
          await emailjs.send(serviceId, templateId, params, publicKey);
        } catch (error) {
          // 控えが残っていれば内容は失われないので、受け付けたことにする
          if (received !== 'stored') throw error;
          console.error('EmailJS error:', error);
        }
      }

      // 自動返信は届かなくても、お問い合わせは受け付けている
      const autoReplyId = process.env.NEXT_PUBLIC_EMAILJS_AUTOREPLY_TEMPLATE_ID;
      if (autoReplyId) {
        await emailjs
          .send(serviceId, autoReplyId, params, publicKey)
          .catch((error) => console.error('EmailJS error:', error));
      }

      setIsSubmitted(true);
      setFormData({ name: '', email: '', inquiryType: '', message: '' });
      setErrors({});
      setTouched({});
    } catch (error) {
      console.error('EmailJS error:', error);
      setToast({
        message: content[language].sendFailed,
        type: 'error',
        isVisible: true,
      });
    } finally {
      setIsSubmitting(false);
      // 失敗時はメールアドレスを書き写せるよう長めに表示
      setTimeout(() => setToast(prev => ({ ...prev, isVisible: false })), 10000);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Validate on change if field has been touched
    if (touched[name]) {
      setErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    setErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
  };

  if (!isConfigured) {
    return (
      <section id="contact" className="py-16 md:py-20 border-t border-border relative overflow-hidden">
        <div className="container mx-auto px-4">
          {/* 締めの大きな呼びかけ */}
          <div className="mb-12">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.04em] text-muted-foreground">
              <span className="tnum">07</span>
              <span aria-hidden="true" className="text-subtle">/</span>
              <span>Contact</span>
            </div>
            <h2 className="mt-3 font-semibold leading-[1.2] tracking-[-0.02em] text-[32px] md:text-[40px]">
              <span aria-hidden="true">
                Let&apos;s build.
              </span>
              <span className="sr-only">お問い合わせ</span>
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-[1.85] text-muted-foreground">
              {language === 'ja'
                ? 'お仕事のお話、開発の相談から、ちょっとした感想まで。気軽にどうぞ。'
                : 'Work inquiries, questions, or feedback on the products — feel free to reach out.'}
            </p>
            <EmailLink className="group mt-8 inline-flex max-w-full items-center gap-3 break-all border-b border-line-strong pb-1.5 text-lg md:text-2xl font-medium tracking-[-0.02em] transition-colors hover:border-foreground">
              info.adalabtech@gmail.com
              <ArrowUpRight className="h-5 w-5 shrink-0 text-subtle transition-colors group-hover:text-foreground" strokeWidth={1.6} />
            </EmailLink>
          </div>

        </div>
      </section>
    );
  }

  return (
    <section id="contact" className="py-16 md:py-20 border-t border-border relative overflow-hidden">
      {/* Toast Notification */}
      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={() => setToast(prev => ({ ...prev, isVisible: false }))}
      />


      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        {/* 締めの大きな呼びかけ */}
        <div className="mb-12">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.04em] text-muted-foreground">
            <span className="tnum">07</span>
            <span aria-hidden="true" className="text-subtle">/</span>
            <span>Contact</span>
          </div>
          <h2 className="mt-3 font-semibold leading-[1.2] tracking-[-0.02em] text-[32px] md:text-[40px]">
            <span aria-hidden="true">
              Let&apos;s build.
            </span>
            <span className="sr-only">お問い合わせ</span>
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-[1.85] text-muted-foreground">
            {language === 'ja'
              ? 'お仕事のお話、開発の相談から、ちょっとした感想まで。気軽にどうぞ。'
              : 'Work inquiries, questions, or feedback on the products — feel free to reach out.'}
          </p>
          <EmailLink className="group mt-8 inline-flex max-w-full items-center gap-3 break-all border-b border-line-strong pb-1.5 text-lg md:text-2xl font-medium tracking-[-0.02em] transition-colors hover:border-foreground">
            info.adalabtech@gmail.com
            <ArrowUpRight className="h-5 w-5 shrink-0 text-subtle transition-colors group-hover:text-foreground" strokeWidth={1.6} />
          </EmailLink>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.2 }}
          >
            <div className="rounded-card border border-border bg-card p-8">
              <h3 className="text-2xl font-semibold mb-6">{content[language].contactUs}</h3>

              <div className="space-y-6 mb-8">
                <div>
                  <h4 className="font-semibold mb-2">{content[language].email}</h4>
                  <EmailLink className="text-primary hover:underline">
                    info.adalabtech@gmail.com
                  </EmailLink>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">{content[language].hours}</h4>
                  <p className="text-muted-foreground">
                    {language === 'ja' ? 'だいたい2〜3日以内に返信します' : 'Usually within 2–3 days'}
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">{content[language].operator}</h4>
                  <p className="text-muted-foreground">
                    Adabana Saki
                  </p>
                </div>
              </div>

              {/* Social Links */}
              <div>
                <h4 className="font-semibold mb-4">{content[language].followUs}</h4>
                <div className="flex gap-4">
                  {socialLinks.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-12 h-12 rounded-full bg-primary/10 hover:bg-primary/20 flex items-center justify-center transition-colors group"
                      aria-label={social.label}
                    >
                      <social.icon
                        size={20}
                        className="text-primary transition-transform"
                      />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.2 }}
          >
            {isSubmitted ? (
              <div className="rounded-card border border-border bg-card p-8">
                {/* ピーク・エンドの法則: 印象的な成功体験 */}
                <SuccessCelebration
                  isVisible={isSubmitted}
                  title={content[language].submitted}
                  message={content[language].thankYou}
                  subMessage={content[language].willContact}
                />
                <div className="text-center mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setIsSubmitted(false)}
                    className="transition-transform"
                  >
                    {content[language].newInquiry}
                  </Button>
                </div>
              </div>
            ) : (
            <form id="contact-form" onSubmit={handleSubmit} className="scroll-mt-24 rounded-card border border-border bg-card p-8" noValidate>
              <div className="space-y-6">
                {/* Name */}
                <div>
                  <label htmlFor="name" className="block text-sm font-medium mb-2">
                    {content[language].name} <span className="text-danger">*</span>
                  </label>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    maxLength={100}
                    required
                    value={formData.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder={content[language].namePlaceholder}
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? 'name-error' : undefined}
                    className={errors.name && touched.name ? 'border-danger/40 focus:ring-danger/40' : ''}
                  />
                  {errors.name && touched.name && (
                    <p id="name-error" className="mt-1 text-sm text-danger flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium mb-2">
                    {content[language].emailLabel} <span className="text-danger">*</span>
                  </label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="example@email.com"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    className={errors.email && touched.email ? 'border-danger/40 focus:ring-danger/40' : ''}
                  />
                  {errors.email && touched.email && (
                    <p id="email-error" className="mt-1 text-sm text-danger flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Inquiry Type */}
                <div>
                  <label htmlFor="inquiryType" className="block text-sm font-medium mb-2">
                    {content[language].inquiryType}
                  </label>
                  <select
                    id="inquiryType"
                    name="inquiryType"
                    value={formData.inquiryType}
                    onChange={handleChange}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <option value="">{content[language].selectPlaceholder}</option>
                    {inquiryTypes.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type[language]}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Message */}
                <div>
                  <label htmlFor="message" className="block text-sm font-medium mb-2">
                    {content[language].message} <span className="text-danger">*</span>
                  </label>
                  <Textarea
                    id="message"
                    name="message"
                    required
                    value={formData.message}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder={content[language].messagePlaceholder}
                    rows={5}
                    maxLength={5000}
                    aria-invalid={!!errors.message}
                    aria-describedby={errors.message ? 'message-error' : undefined}
                    className={errors.message && touched.message ? 'border-danger/40 focus:ring-danger/40' : ''}
                  />
                  {errors.message && touched.message && (
                    <p id="message-error" className="mt-1 text-sm text-danger flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.message}
                    </p>
                  )}
                </div>

                {/* 目標勾配効果: 入力進捗を表示 */}
                <FormProgress
                  filledFields={
                    [formData.name, formData.email, formData.message].filter(
                      (v) => v.trim().length > 0
                    ).length
                  }
                  totalFields={3}
                />

                {/* Submit Button */}
                <Button
                  type="submit"
                  size="lg"
                  className="w-full group active:scale-[0.98] transition-transform"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                      />
                      {content[language].submitting}
                    </span>
                  ) : (
                    <>
                      {content[language].submit}
                      <Send size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </Button>
              </div>
            </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
