const VARIANTS = 5;

/** 見出しの背景に敷く、動かない配線。ページの名前から模様を決めるので、同じページではいつも同じになる */
export function LabLines({ name }: { name: string }) {
  const n = [...name].reduce((sum, c) => sum * 31 + c.charCodeAt(0), 7) % VARIANTS;
  return <div aria-hidden="true" className="lab-lines" style={{ backgroundImage: `url(/images/lab/circuit-lines-${n}.svg)` }} />;
}
