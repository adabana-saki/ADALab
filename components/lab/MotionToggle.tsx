'use client';

import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';

const KEY = 'lab-motion';

/** 背景の動きを止めるボタン。動く背景があるページのフッターにだけ出る。選んだ設定は次に来たときも続く */
export function MotionToggle({ ja }: { ja: boolean }) {
  const [off, setOff] = useState(false);

  useEffect(() => {
    try {
      setOff(localStorage.getItem(KEY) === 'off');
    } catch {
      // 保存できない設定のブラウザでは、そのページの間だけ効く
    }
  }, []);

  useEffect(() => {
    if (off) document.documentElement.dataset.labMotion = 'off';
    else delete document.documentElement.dataset.labMotion;
  }, [off]);

  const toggle = () => {
    setOff(!off);
    try {
      localStorage.setItem(KEY, off ? 'on' : 'off');
    } catch {
      // 上と同じ
    }
  };

  const Icon = off ? Play : Pause;
  return (
    <button type="button" onClick={toggle} className="lab-motion items-center gap-2 text-[13px] text-muted-foreground transition-colors hover:text-foreground">
      <Icon size={14} strokeWidth={1.6} aria-hidden="true" />
      {off ? (ja ? '背景を動かす' : 'Play background') : ja ? '背景の動きを止める' : 'Pause background'}
    </button>
  );
}
