'use client';

import { useState, useEffect } from 'react';
import { Calendar, Clock } from 'lucide-react';
import type { ScheduledPost } from '@/lib/blog';

interface UpcomingPostsProps {
  posts: ScheduledPost[];
}

function formatDate(dateString: string): string {
  const date = new Date(dateString + 'T00:00:00');
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  const weekday = weekdays[date.getDay()];
  return `${month}/${day}（${weekday}）`;
}

function getDaysUntil(dateString: string): number {
  const publishDate = new Date(dateString + 'T00:00:00');
  publishDate.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = publishDate.getTime() - today.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function DaysUntilBadge({ publishDate }: { publishDate: string }) {
  const [daysUntil, setDaysUntil] = useState<number | null>(null);

  useEffect(() => {
    setDaysUntil(getDaysUntil(publishDate));
  }, [publishDate]);

  if (daysUntil === null) {
    return null; // SSR時は表示しない
  }

  return (
    <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs text-muted-foreground">
      {daysUntil <= 0 ? '今日' : daysUntil === 1 ? '明日' : `${daysUntil}日後`}
    </span>
  );
}

export function UpcomingPosts({ posts }: UpcomingPostsProps) {
  if (posts.length === 0) {
    return null;
  }

  return (
    <div className="rounded-panel border border-border bg-surface-2 p-6 backdrop-blur-sm">
      <div className="mb-4 flex items-center gap-2">
        <Calendar className="h-5 w-5 text-muted-foreground" />
        <h3 className="text-lg font-semibold text-muted-foreground dark:text-foreground">公開予定</h3>
      </div>

      <div className="space-y-3">
        {posts.map((post) => (
          <div
            key={post.slug}
            className="group rounded-lg border border-border bg-surface-2 p-4 transition-colors hover:border-border hover:bg-surface-2"
          >
            <div className="mb-2 flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">{formatDate(post.publishDate)}</span>
              <DaysUntilBadge publishDate={post.publishDate} />
            </div>
            <h4 className="line-clamp-2 text-sm font-medium text-muted-foreground transition-colors dark:group-hover:text-foreground group-hover:text-foreground">
              {post.title}
            </h4>
          </div>
        ))}
      </div>

      <p className="mt-4 text-center text-xs text-muted-foreground">
        毎朝 9:00 に自動公開されます
      </p>
    </div>
  );
}
