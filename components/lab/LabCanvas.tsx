'use client';

import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import type { LabHandle, LabMount } from '@/lib/lab/core';

/** 背景ごとのプログラムは、そのページを開いたときだけ読み込む */
const scenes = {
  circuit: () => import('@/lib/lab/circuit'),
  voxels: () => import('@/lib/lab/voxels'),
  code: () => import('@/lib/lab/code'),
  flask: () => import('@/lib/lab/flask'),
} satisfies Record<string, () => Promise<{ mount: LabMount }>>;

export interface LabRef {
  select: (index: number) => void;
}

interface LabCanvasProps {
  scene: keyof typeof scenes;
  images?: string[];
  /** 立方体：いま見せている製品が変わったとき */
  onShow?: (index: number) => void;
  className?: string;
  ref?: Ref<LabRef>;
}

/** ボタンから背景に合図を送る（吹きこぼし・形の切り替え） */
export const pokeLab = () => window.dispatchEvent(new Event('lab:poke'));

/**
 * 動く背景の置き場所。飾りなので読み上げからは外し、クリックも受け取らない。
 * 用意ができたら親要素に data-lab-state="ready" を付ける。それまでと、描けない端末では
 * .lab-fallback の静止画が見えたままになる。
 */
export function LabCanvas({ scene, images, onShow, className = 'absolute inset-0 -z-10', ref }: LabCanvasProps) {
  const host = useRef<HTMLDivElement>(null);
  const handle = useRef<LabHandle | null>(null);
  const wanted = useRef(-1);
  const show = useRef(onShow);
  const list = images?.join('\n') ?? '';

  useEffect(() => {
    show.current = onShow;
  }, [onShow]);

  useImperativeHandle(ref, () => ({
    select: (index) => {
      wanted.current = index;
      handle.current?.select?.(index);
    },
  }), []);

  useEffect(() => {
    const layer = host.current;
    const parent = layer?.parentElement;
    if (!layer || !parent) return;
    // 通信量を節約する設定の人には、静止画のままにする
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    let gone = false;
    const canvas = document.createElement('canvas');
    canvas.className = 'lab-canvas';
    const poke = () => handle.current?.poke?.();
    window.addEventListener('lab:poke', poke);

    const start = async () => {
      try {
        const { mount } = await scenes[scene]();
        if (gone) return;
        layer.append(canvas);
        handle.current = mount(canvas, {
          images: list ? list.split('\n') : [],
          onReady: () => { parent.dataset.labState = 'ready'; },
          onFail: () => {
            delete parent.dataset.labState;
            canvas.remove();
          },
          onShow: (index) => show.current?.(index),
        });
        if (wanted.current >= 0) handle.current.select?.(wanted.current);
      } catch (error) {
        console.warn(error);
      }
    };
    // 文字と画像の表示を先に終わらせてから始める
    const idle = typeof window.requestIdleCallback === 'function';
    const id = idle ? window.requestIdleCallback(start, { timeout: 1500 }) : window.setTimeout(start, 300);

    return () => {
      gone = true;
      if (idle) window.cancelIdleCallback(id);
      else window.clearTimeout(id);
      window.removeEventListener('lab:poke', poke);
      handle.current?.dispose();
      handle.current = null;
      canvas.remove();
      delete parent.dataset.labState;
    };
  }, [scene, list]);

  return <div ref={host} data-lab aria-hidden="true" className={`pointer-events-none overflow-hidden ${className}`} />;
}
