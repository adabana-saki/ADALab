'use client';

import { Info, Lightbulb, AlertTriangle, XCircle, CheckCircle } from 'lucide-react';

export type CalloutType = 'info' | 'tip' | 'warn' | 'warning' | 'alert' | 'danger' | 'success';

interface CalloutProps {
  type?: CalloutType;
  title?: string;
  children: React.ReactNode;
}

const calloutConfig: Record<
  CalloutType,
  {
    icon: typeof Info;
    bgColor: string;
    borderColor: string;
    iconColor: string;
    titleColor: string;
    defaultTitle: string;
  }
> = {
  info: {
    icon: Info,
    bgColor: 'bg-surface-2',
    borderColor: 'border-border',
    iconColor: 'text-muted-foreground',
    titleColor: 'text-muted-foreground',
    defaultTitle: 'Info',
  },
  tip: {
    icon: Lightbulb,
    bgColor: 'bg-ok/10',
    borderColor: 'border-ok/40',
    iconColor: 'text-ok',
    titleColor: 'text-ok dark:text-ok',
    defaultTitle: 'Tip',
  },
  warn: {
    icon: AlertTriangle,
    bgColor: 'bg-accent/10',
    borderColor: 'border-accent/40',
    iconColor: 'text-accent',
    titleColor: 'text-accent dark:text-accent',
    defaultTitle: 'Warning',
  },
  warning: {
    icon: AlertTriangle,
    bgColor: 'bg-accent/10',
    borderColor: 'border-accent/40',
    iconColor: 'text-accent',
    titleColor: 'text-accent dark:text-accent',
    defaultTitle: 'Warning',
  },
  alert: {
    icon: XCircle,
    bgColor: 'bg-danger/10',
    borderColor: 'border-danger/40',
    iconColor: 'text-danger',
    titleColor: 'text-danger dark:text-danger',
    defaultTitle: 'Alert',
  },
  danger: {
    icon: XCircle,
    bgColor: 'bg-danger/10',
    borderColor: 'border-danger/40',
    iconColor: 'text-danger',
    titleColor: 'text-danger dark:text-danger',
    defaultTitle: 'Danger',
  },
  success: {
    icon: CheckCircle,
    bgColor: 'bg-ok/10',
    borderColor: 'border-ok/40',
    iconColor: 'text-ok',
    titleColor: 'text-ok dark:text-ok',
    defaultTitle: 'Success',
  },
};

export function Callout({ type = 'info', title, children }: CalloutProps) {
  const config = calloutConfig[type];
  const Icon = config.icon;
  const displayTitle = title || config.defaultTitle;

  return (
    <div
      className={`my-6 rounded-lg border-l-4 ${config.borderColor} ${config.bgColor} overflow-hidden`}
      role="note"
      aria-label={displayTitle}
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          <Icon size={20} className={`${config.iconColor} flex-shrink-0 mt-0.5`} />
          <div className="flex-1 min-w-0">
            {title && (
              <p className={`font-semibold mb-2 ${config.titleColor}`}>
                {displayTitle}
              </p>
            )}
            <div className="text-muted-foreground text-sm leading-relaxed prose-p:my-2 first:prose-p:mt-0 last:prose-p:mb-0">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// マークダウンからCalloutタイプを抽出するヘルパー
export function parseCalloutType(text: string): { type: CalloutType; title?: string } {
  // :::note info のパターン
  const match = text.match(/^(info|tip|warn|warning|alert|danger|success)(?:\s+(.+))?$/i);
  if (match) {
    return {
      type: match[1].toLowerCase() as CalloutType,
      title: match[2]?.trim(),
    };
  }
  // デフォルトはinfo
  return { type: 'info', title: text.trim() || undefined };
}
