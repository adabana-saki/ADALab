import type { CpuLevel } from '@/lib/arcade-cpu';
import { createSeededRandom } from '@/lib/seededRandom';
import { getWords } from '@/lib/typing-words';
import { CPU, CpuSocket, ME, type Msg } from './cpu-socket';

export interface TypingSettings {
  wordCount: number;
  language: 'en' | 'ja';
  difficulty: 'easy' | 'medium' | 'hard';
}

/** 打つ速さ（WPM）と、単語を打ち損じる割合 */
const SPEC: Record<CpuLevel, { wpm: number; miss: number }> = {
  easy: { wpm: 18, miss: 0.12 },
  normal: { wpm: 38, miss: 0.05 },
  hard: { wpm: 70, miss: 0.015 },
};

/** 連続正解で相手に起きること。stun は、CPU が受けたときに手が止まる秒数 */
const ATTACKS: Record<number, { type: string; duration?: number; stun: number }> = {
  3: { type: 'blurWord', duration: 2000, stun: 1.2 },
  5: { type: 'scrambleWord', stun: 1 },
  7: { type: 'hideLetters', duration: 3000, stun: 1.8 },
  10: { type: 'addExtraWord', stun: 1.5 },
};

const TICK_MS = 50;
const FORCE_END_MS = 5000;

const fresh = () => ({
  index: 0,
  correct: 0,
  wpm: 0,
  accuracy: 100,
  streak: 0,
  maxStreak: 0,
  attacksSent: 0,
  finishTime: undefined as number | undefined,
  finished: false,
});
type Side = ReturnType<typeof fresh>;

export class TypingCpu extends CpuSocket {
  private me: Side = fresh();
  private cpu: Side = fresh();
  private words: string[] = [];
  private stun = 0;

  constructor(
    nickname: string,
    level: CpuLevel,
    private readonly settings: TypingSettings,
    random?: () => number
  ) {
    super(nickname, level, random);
  }

  protected joined() {
    return { settings: this.settings };
  }

  protected start(): void {
    const seed = this.newSeed();
    const { language, difficulty, wordCount } = this.settings;
    // 人と同じ単語が、同じ順番で出る
    this.words = createSeededRandom(seed)
      .shuffle([...getWords(language, difficulty)])
      .slice(0, wordCount)
      .map((w) => w.reading || w.text);
    this.me = fresh();
    this.cpu = fresh();
    this.stun = 1;
    this.emit({ type: 'game_start', seed, ...this.settings });
    this.emit({ type: 'opponent_progress', id: CPU, wordIndex: 0, wpm: 0, accuracy: 100, streak: 0 });

    const { wpm, miss } = SPEC[this.level];
    let typed = 0;
    let shown = 0;
    let time = 0;
    let correct = 0;
    let total = 0;
    this.every(TICK_MS, () => {
      const c = this.cpu;
      if (c.finished) return;
      if (this.stun > 0) {
        this.stun -= TICK_MS / 1000;
        if (time > 0) time += TICK_MS / 1000;
        return;
      }
      time += TICK_MS / 1000;
      typed += ((wpm * 5) / 60) * (TICK_MS / 1000) * (0.6 + this.random() * 0.8);
      const word = this.words[c.index];
      if (typed < word.length) {
        if (Math.floor(typed) !== shown) {
          shown = Math.floor(typed);
          this.emit({ type: 'opponent_input', id: CPU, wordIndex: c.index, currentInput: word.slice(0, shown) });
        }
        return;
      }
      typed = 0;
      shown = 0;
      const ok = this.random() >= miss;
      total += word.length;
      if (ok) correct += word.length;
      c.wpm = Math.round(correct / 5 / (time / 60));
      c.accuracy = Math.round((correct / total) * 100);
      this.completed(CPU, ok);
      this.emit({ type: 'opponent_progress', id: CPU, wordIndex: c.index, wpm: c.wpm, accuracy: c.accuracy, streak: c.streak });
      if (c.index >= this.words.length) this.cpuDone(Math.round(time * 1000));
    });
  }

  protected receive(msg: Msg): void {
    if (msg.type === 'word_complete') {
      this.me.wpm = msg.wpm as number;
      this.me.accuracy = msg.accuracy as number;
      this.completed(ME, Boolean(msg.correct));
    } else if (msg.type === 'game_finished' && !this.me.finished) {
      Object.assign(this.me, { finished: true, wpm: msg.finalWpm, accuracy: msg.finalAccuracy, finishTime: msg.finishTime });
      if (this.cpu.finished) this.end();
      else this.after(FORCE_END_MS, () => this.end());
    }
  }

  private completed(id: string, ok: boolean): void {
    const s = id === ME ? this.me : this.cpu;
    s.index++;
    if (!ok) {
      if (s.streak >= 3) this.emit({ type: 'streak_broken', playerId: id, previousStreak: s.streak });
      s.streak = 0;
      return;
    }
    s.correct++;
    s.streak++;
    s.maxStreak = Math.max(s.maxStreak, s.streak);
    const attack = ATTACKS[s.streak];
    if (!attack) return;
    this.emit({ type: 'streak_milestone', playerId: id, streak: s.streak });
    if ((id === ME ? this.cpu : this.me).finished) return;
    s.attacksSent++;
    if (id === ME) this.stun = Math.max(this.stun, attack.stun);
    else this.emit({ type: 'streak_attack', attackType: attack.type, duration: attack.duration, senderId: CPU, senderStreak: s.streak });
  }

  private cpuDone(finishTime: number): void {
    const c = this.cpu;
    c.finished = true;
    c.finishTime = finishTime;
    this.emit({ type: 'opponent_finished', id: CPU, finalWpm: c.wpm, finalAccuracy: c.accuracy, finishTime });
    if (this.me.finished) this.end();
  }

  private end(): void {
    const rows = [
      { id: ME, ...this.me },
      { id: CPU, ...this.cpu },
    ].sort(
      (
        a,
        b // 正しく打てた数。同じなら、早く終わった方
      ) => b.correct - a.correct || (a.finishTime ?? Infinity) - (b.finishTime ?? Infinity) || b.wpm - a.wpm
    );
    this.finish({
      winner: rows[0].id,
      winnerNickname: this.nameOf(rows[0].id),
      results: rows.map(({ id, wpm, accuracy, finishTime, maxStreak, attacksSent }) => ({
        id,
        nickname: this.nameOf(id),
        wpm,
        accuracy,
        finishTime,
        maxStreak,
        attacksSent,
      })),
    });
  }
}
