import { createStage, LAB_HUE, program, smooth, isSmall, type LabMount } from './core';
import { buildTraces, TRACE_STRIDE, type Rect } from './traces';

/**
 * 回路：ロゴの「A」の中の回路が、ページの文字とカードをよけて伸びる。信号が絶えず流れる。
 * A の場所は [data-lab-logo]、端子を付けるカードは [data-lab-pin]。よける場所はページの文字と画像から自動で拾う。
 */

const VS = `layout(location=0) in vec4 seg; layout(location=1) in vec4 inf;
uniform vec2 res; uniform float top; out vec2 uv; flat out vec4 I; out float d; flat out float len; out vec2 wp;
void main(){
  vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; float w=inf.w<.5?6.:12.; vec2 p; I=inf; len=length(seg.zw-seg.xy);
  if(inf.w<.5){ vec2 t=(seg.zw-seg.xy)/max(len,.001),n=vec2(-t.y,t.x); float e=(c.x+1.)*.5; p=mix(seg.xy-t*w,seg.zw+t*w,e)+n*c.y*w; uv=vec2(mix(-w,len+w,e),c.y*w); d=inf.x+mix(-w,len+w,e); }
  else { p=seg.xy+c*w; uv=c*w; d=inf.x; }
  wp=p; vec2 s=p-vec2(0.,top); gl_Position=vec4(s.x/res.x*2.-1.,1.-s.y/res.y*2.,0,1);
}`;

const FS = `in vec2 uv; flat in vec4 I; in float d; flat in float len; in vec2 wp;
uniform float t,front,vh,view,calm; uniform vec3 cur; uniform vec4 shock[3]; out vec4 o;
${LAB_HUE}
void main(){
  float edge=step(1.5,I.y), fine=step(.5,I.y)*(1.-edge);
  float grow=edge>.5?1.:smoothstep(0.,30.,front-d); if(grow<=0.) discard;
  vec3 c=hue((wp.y-view)/vh*.75+.25*sin(wp.x*.0021+I.z*3.));
  float r=I.w<.5?length(vec2(max(max(-uv.x,uv.x-len),0.),uv.y)):length(uv), rr=mix(4.6,2.3,fine);
  float core=I.w<.5?1.-smoothstep(.6+edge*.9,1.4+edge*.9,r):I.w<1.5?1.-smoothstep(.8,1.5,abs(r-rr)):1.-smoothstep(rr-.2,rr+.6,r);
  float quiet=smoothstep(calm-200.,calm+200.,wp.y); float sp=150.+190.*I.z, gap=700.+1000.*fract(I.z*7.7)+(I.z>.35&&fine<.5?quiet*6000.:0.), s=mod(d-t*sp+I.z*2000.,gap);
  float pulse=I.w<.5?smoothstep(gap-95.,gap,s):smoothstep(gap-150.,gap,mod(I.x-t*sp+I.z*2000.,gap)), head=I.w<.5?smoothstep(gap-7.,gap-1.,s):0.;
  vec2 m=wp-cur.xy; float near=exp(-dot(m,m)/26000.)*cur.z, wave=0.;
  for(int i=0;i<3;i++) if(shock[i].w>0.){float q=(length(wp-shock[i].xy)-shock[i].z*900.)/70.;wave+=exp(-q*q)*shock[i].w;}
  float e=.19+fine*.60+edge*1.0+pulse+near*1.0+wave*1.2, glow=exp(-r*.55)*(pulse*.75+near*.35+wave*.5+fine*.10+edge*.28);
  if(light>.5){ float a=clamp(core*min(e*1.05,1.)+glow*.30,0.,1.)*grow; o=vec4(c*a,a); return; }
  vec3 col=(c*(core*e+glow)+vec3(1)*(head*core+core*wave*.4+core*near*.12+edge*core*.25))*grow; o=vec4(col,min(max(col.r,max(col.g,col.b)),1.));
}`;

/** ページの文字・画像・入力欄の場所を集める */
function measure(root: HTMLElement, layer: HTMLElement) {
  const origin = layer.getBoundingClientRect();
  const rel = (b: DOMRect, pad: number): Rect => [b.left - origin.left - pad, b.top - origin.top - pad, b.right - origin.left + pad, b.bottom - origin.top + pad];
  const avoid: Rect[] = [];
  const range = document.createRange();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!n.nodeValue?.trim() || !el || el.closest('.sr-only,script,style,[data-lab]')) continue;
    range.selectNodeContents(n);
    const b = range.getBoundingClientRect();
    if (b.width > 0 && b.height > 0) avoid.push(rel(b, 12));
  }
  root.querySelectorAll('img,svg,a,ul,ol,dl,form,button,.btn,.panel,.card-i,[data-lab-avoid]').forEach((e) => {
    if (e.closest('[data-lab]')) return;
    const b = e.getBoundingClientRect();
    if (b.width > 0) avoid.push(rel(b, e.tagName === 'svg' || e.tagName === 'A' ? 10 : 4));
  });
  const pins: Rect[] = [];
  root.querySelectorAll('[data-lab-pin]').forEach((e) => {
    const b = e.getBoundingClientRect();
    if (b.width > 0) pins.push(rel(b, 0));
  });
  const spot = root.querySelector('[data-lab-logo]')?.getBoundingClientRect();
  const s = spot ? Math.min(spot.height / 2, spot.width / 2.05) : 0;
  const logo = spot && s > 20 ? { x: spot.left - origin.left + spot.width / 2, y: spot.top - origin.top + spot.height / 2, s } : undefined;
  const first = root.querySelector('section')?.getBoundingClientRect();
  const calmBelow = first ? first.bottom - origin.top : 0;
  return { calmBelow, width: origin.width, height: origin.height, avoid, pins, logo };
}

export const mount: LabMount = (canvas, options) => {
  let seed = 11;
  let rewire = () => {};
  const handle = createStage({
    canvas,
    options,
    roam: true,
    touchFps: 30,
    setup(gl, { signal, redraw, top }) {
      const layer = canvas.parentElement as HTMLElement;
      const root = layer.parentElement as HTMLElement;
      const g = program(gl, VS, FS);
      const vao = gl.createVertexArray();
      const vb = gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      for (const [loc, offset] of [[0, 0], [1, 16]]) {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, TRACE_STRIDE * 4, offset);
        gl.vertexAttribDivisor(loc, 1);
      }

      let count = 0;
      let key = '';
      let born = 0;
      let calm = 0;
      const rebuild = () => {
        if (signal.aborted) return;
        const page = measure(root, layer);
        const next = JSON.stringify([seed, Math.round(page.width), Math.round(page.height), page.avoid.map((r) => Math.round(r[0] + r[1] * 3 + r[2] * 7))]);
        if (next === key) return;
        key = next;
        calm = page.calmBelow;
        const data = buildTraces({ ...page, grid: isSmall() ? 12 : 14, sparse: 46, seed });
        count = data.length / TRACE_STRIDE;
        gl.bindBuffer(gl.ARRAY_BUFFER, vb);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        redraw();
      };
      let timer = 0;
      const later = () => {
        window.clearTimeout(timer);
        timer = window.setTimeout(rebuild, 180);
      };
      rebuild();
      rewire = () => {
        born = 0;
        rebuild();
      };
      document.fonts?.ready.then(later).catch(() => undefined);
      const ro = new ResizeObserver(later);
      ro.observe(root);
      // 言語の切り替えなどで文字が変わったら引き直す
      const mo = new MutationObserver(later);
      mo.observe(root, { childList: true, characterData: true, subtree: true });
      signal.addEventListener('abort', () => {
        ro.disconnect();
        mo.disconnect();
        window.clearTimeout(timer);
      });

      const shocks: [number, number, number, number][] = [];
      window.addEventListener(
        'pointerdown',
        (e) => {
          const o = layer.getBoundingClientRect();
          shocks.push([e.clientX - o.left, e.clientY - o.top, 0, 1]);
          if (shocks.length > 3) shocks.shift();
        },
        { passive: true, signal }
      );

      gl.enable(gl.BLEND);
      return ({ t, dt, w, h, cw, ch, still, theme, pointer }) => {
        born += dt;
        for (const s of shocks) {
          s[2] += dt;
          s[3] = Math.exp(-s[2] * 1.5);
        }
        while (shocks[0] && shocks[0][2] > 3) shocks.shift();
        const o = layer.getBoundingClientRect();
        gl.viewport(0, 0, w, h);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        if (!count) return;
        gl.useProgram(g.p);
        gl.blendFunc(gl.ONE, theme === 'light' ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE);
        gl.uniform2f(g.u.res, cw, ch);
        gl.uniform1f(g.u.top, top());
        gl.uniform1f(g.u.view, -o.top);
        gl.uniform1f(g.u.vh, window.innerHeight);
        gl.uniform1f(g.u.calm, calm);
        gl.uniform1f(g.u.t, t);
        gl.uniform1f(g.u.light, theme === 'light' ? 1 : 0);
        gl.uniform1f(g.u.front, still ? 1e6 : born * 1100 * smooth(0, 0.4, born));
        gl.uniform3f(g.u.cur, pointer.x - o.left, pointer.y - o.top, pointer.on);
        const s = new Float32Array(12);
        if (!still) shocks.forEach((q, i) => s.set(q, i * 4));
        gl.uniform4fv(g.u.shock, s);
        gl.bindVertexArray(vao);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
      };
    },
  });
  return {
    ...handle,
    // 種を変えて、同じ文字とカードを別の道順でよけ直す
    poke: () => {
      seed = (seed * 48271) % 2147483647;
      rewire();
    },
  };
};
