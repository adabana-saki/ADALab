import { clamp, createStage, isSmall, LAB_HUE, program, smooth, textureArray, type LabMount } from './core';
import { GAME_ICONS } from './game-icons';

/**
 * フラスコ：ゲームの玉をフラスコで煮る。玉は1つずつ物理計算で動き、互いにも、ガラスにもぶつかる。
 * 沸かすと吹きこぼれ、こぼれた玉はページのカードの上に乗って転がる。
 * フラスコの場所は [data-lab-flask]、玉が乗る場所は [data-lab-solid]。
 */

type V4 = [number, number, number, number];
interface Ball {
  bubble: boolean;
  layer: number;
  /** フラスコの大きさに対する半径 */
  k: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  q: V4;
  w: [number, number, number];
  out: boolean;
  age: number;
}

/** ガラスの内側の半幅。y は口が -1、底が 1 */
const profile = (y: number) => {
  if (y < -0.42) return 0.2 + 0.035 * smooth(-0.86, -1, y);
  const k = (y + 0.42) / 1.42;
  return 0.2 + 0.6 * k - 0.15 * (1 - Math.sqrt(Math.max(0, 1 - (Math.max(0, y - 0.84) / 0.16) ** 2)));
};

const SHAPE = `${LAB_HUE}uniform vec3 fl; uniform float tilt,t,level,heat;
float ss(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
float prof(float y){if(y<-.42)return .20+.035*ss(-.86,-1.,y);float k=(y+.42)/1.42;return mix(.20,.80,k)-.15*(1.-sqrt(max(0.,1.-pow(max(0.,y-.84)/.16,2.))));}
vec2 loc(vec2 p){vec2 q=(p-fl.xy)/fl.z;float c=cos(tilt),s=sin(tilt);return vec2(c*q.x+s*q.y,-s*q.x+c*q.y);}
float body(vec2 q){float d=(abs(q.x)-prof(clamp(q.y,-1.,1.)))*.92;return max(d,max(q.y-1.,-1.-q.y));}
float surf(vec2 w){return level+(.012+.02*heat)*sin(w.x*17.+t*3.)+(.010+.03*heat)*sin(w.x*29.-t*4.3);}
vec3 brew(float y){return hue(clamp(y,0.,1.));}`;
const QUAD = `uniform vec2 res; uniform float top; out vec2 p; void main(){vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(q*2.-1.,0,1);p=vec2(q.x,1.-q.y)*res+vec2(0.,top);}`;
const BACK = `${SHAPE} in vec2 p; out vec4 o; void main(){
  vec2 w=(p-fl.xy)/fl.z; if(dot(w,w)>9.) discard; vec2 q=loc(p); float d=body(q);
  float g=exp(-max(d,0.)*2.6); g*=g; vec3 c=brew((w.y+.2)*.8); float a=g*mix(.17,.10,light)*(1.+heat);
  if(d<0.){ float s=surf(w),under=step(s,w.y),rim=1.-smoothstep(0.,.10,abs(w.y-s)); a=mix(a*.7,mix(.30,.26,light)+.08*sin(q.x*6.+sin(q.y*9.+t)+t*.6)+rim*.45,under); c=mix(c,brew((w.y-level)/(1.-level)),under); }
  // 暗いぼかしが縞に見えないよう、ごく細かい粒を混ぜる
  a=max(0.,a+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/70.*step(.002,a)); o=vec4(c*a,a); }`;
const GLASS = `${SHAPE} in vec2 p; out vec4 o; void main(){
  vec2 w=(p-fl.xy)/fl.z; if(dot(w,w)>3.) discard; vec2 q=loc(p); float d=body(q),a=fwidth(d),in_=step(d,0.);
  float line=(1.-smoothstep(.0045,.0045+a*1.4,abs(d)))*.95, e=exp(-abs(d)*16.)*in_;
  float hl=in_*(1.-smoothstep(.0,.02,abs(abs(q.x)-prof(q.y)+.085)-.012))*step(q.x,0.)*smoothstep(-.35,-.1,q.y)*(1.-smoothstep(.5,.8,q.y));
  float lip=1.-smoothstep(.016,.016+a*2.,length(max(abs(q-vec2(0,-1.))-vec2(.25,0.),0.))), tick=0.;
  for(int i=0;i<5;i++){float y=.08+float(i)*.17;tick=max(tick,step(abs(q.y-y),.006)*step(prof(q.y)-(i%2==0?.20:.13),q.x)*step(q.x,prof(q.y)-.05));}
  vec3 c=mix(vec3(.80,.93,1.),vec3(.16,.20,.34),light); float al=max(max(line,lip),max(e*.18,max(hl*mix(.6,.0,light),tick*.65))), under=step(surf(w),w.y)*in_*.15*(1.-al);
  float shine=hl*light*.55*(1.-al); o=vec4(c*al+brew((w.y-level)/(1.-level))*under+vec3(shine),al+under+shine); }`;
const BALL_VS = `layout(location=0) in vec4 b; layout(location=1) in vec4 r; uniform vec2 res; uniform float top; out vec2 u; flat out vec4 q; flat out float ic;
void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;u=c*1.04;q=r;ic=b.w;vec2 p=b.xy+u*b.z-vec2(0.,top);gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0,1);}`;
const BALL_FS = `${LAB_HUE} in vec2 u; flat in vec4 q; flat in float ic; uniform sampler2DArray icons; out vec4 o;
vec3 rot(vec4 k,vec3 v){return v+2.*cross(k.xyz,cross(k.xyz,v)+k.w*v);}
void main(){ float r2=dot(u,u),a=fwidth(length(u)),cov=1.-smoothstep(1.-a,1.+a*.5,sqrt(r2)); if(cov<=0.) discard;
  vec3 n=vec3(u.x,-u.y,sqrt(max(1.-r2,0.))),L=normalize(vec3(-.5,.72,.62)),env=hue(.5-n.y*.6); float nl=max(dot(n,L),0.),sp=pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),70.),fr=pow(1.-n.z,3.);
  if(ic<0.){ float al=(fr*.55+.08+sp*.6)*cov; o=vec4((env*(fr*1.1+.10)*mix(1.,.6,light)+vec3(sp*.9))*cov,al); return; }
  vec3 m=rot(vec4(-q.xyz,q.w),n); vec2 uv=m.xy*vec2(m.z>0.?1.:-1.,-1.)*.52+.5; vec3 c=pow(texture(icons,vec3(uv,ic)).rgb,vec3(2.2));
  c=c*(.34+1.05*nl)+env*fr*.75+env*max(-n.y,0.)*.16+sp*.8; o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2))*cov,cov); }`;

export const mount: LabMount = (canvas, options) => {
  let boil = 0;
  let wake = () => {};
  const handle = createStage({
    canvas,
    options,
    roam: true,
    setup(gl, { signal, top, redraw }) {
      wake = redraw;
      const layer = canvas.parentElement as HTMLElement;
      const root = layer.parentElement as HTMLElement;
      const back = program(gl, QUAD, BACK);
      const glass = program(gl, QUAD, GLASS);
      const ball = program(gl, BALL_VS, BALL_FS);
      const icons = textureArray(gl, 256, GAME_ICONS.length);
      GAME_ICONS.forEach((paint, i) => icons.put(i, paint));
      const vao = gl.createVertexArray();
      const empty = gl.createVertexArray();
      const vb = gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      for (const [loc, offset] of [[0, 0], [1, 16]]) {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 32, offset);
        gl.vertexAttribDivisor(loc, 1);
      }

      let seed = 3;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      let F = { x: 0, y: 0, r: 0 };
      let solids: { l: number; t: number; r: number; b: number }[] = [];
      let pageW = 0;
      let pageH = 0;
      const measure = () => {
        const o = layer.getBoundingClientRect();
        const spot = root.querySelector('[data-lab-flask]')?.getBoundingClientRect();
        pageW = o.width;
        pageH = o.height;
        if (spot) {
          const next = { x: spot.left - o.left + spot.width / 2, y: spot.top - o.top + spot.height / 2, r: Math.min(spot.height / 2.12, spot.width / 1.75) };
          if (F.r)
            for (const b of balls)
              if (!b.out) {
                b.x = next.x + ((b.x - F.x) * next.r) / F.r;
                b.y = next.y + ((b.y - F.y) * next.r) / F.r;
              }
          F = next;
        }
        solids = [...root.querySelectorAll('[data-lab-solid]')].map((e) => {
          const b = e.getBoundingClientRect();
          return { l: b.left - o.left, t: b.top - o.top, r: b.right - o.left, b: b.bottom - o.top };
        });
      };

      const small = isSmall();
      const NB = small ? 16 : 22;
      const NU = small ? 22 : 42;
      const balls: Ball[] = [];
      let tilt = 0;
      let turn = 0;
      let heat = 0;

      const spawn = (o: Ball, first = false) => {
        const a = rnd() * 2 - 1;
        o.x = F.x + a * F.r * (first || o.bubble ? 0.4 : 0.05);
        o.y = F.y + F.r * (o.bubble ? 0.86 : first ? 0.75 - rnd() * 0.7 : -1.16);
        o.vx = 0;
        o.vy = 0;
        o.out = false;
        o.age = 0;
      };
      measure();
      for (let i = 0; i < NB + NU; i++) {
        const bubble = i >= NB;
        const o: Ball = { bubble, layer: bubble ? -1 : i % GAME_ICONS.length, k: bubble ? 0.018 + rnd() * 0.035 : 0.1 + rnd() * 0.052, x: 0, y: 0, vx: 0, vy: 0, r: 1, q: [0, 0, 0, 1], w: [0, 0, 0], out: false, age: 0 };
        balls.push(o);
        spawn(o, true);
        if (bubble) o.y = F.y + F.r * (0.9 - rnd() * 0.8);
      }

      const push = (o: Ball, nx: number, ny: number, depth: number, c: number, s: number, bounce: number) => {
        const ux = c * nx - s * ny;
        const uy = s * nx + c * ny;
        o.x += ux * depth * F.r;
        o.y += uy * depth * F.r;
        const v = o.vx * ux + o.vy * uy;
        if (v < 0) {
          o.vx -= v * (1 + bounce) * ux;
          o.vy -= v * (1 + bounce) * uy;
        }
      };

      const step = (dt: number, t: number, hand: { x: number; y: number; vx: number; vy: number; on: number }) => {
        const c = Math.cos(tilt);
        const s = Math.sin(tilt);
        const level = F.y + F.r * 0.02;
        for (const o of balls) o.r = o.k * F.r;
        // 玉どうしを先に離し、最後にガラスの内側へ戻す（押し合いで外へはみ出さないように）
        for (let i = 0; i < NB; i++)
          for (let j = i + 1; j < NB; j++) {
            const a = balls[i];
            const b = balls[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const r = a.r + b.r;
            if (Math.abs(dx) > r || Math.abs(dy) > r) continue;
            const d = Math.hypot(dx, dy) || 0.01;
            if (d >= r) continue;
            const ux = dx / d;
            const uy = dy / d;
            const p = (r - d) * 0.5;
            a.x -= ux * p;
            a.y -= uy * p;
            b.x += ux * p;
            b.y += uy * p;
            const v = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy;
            if (v < 0) {
              a.vx += v * 0.62 * ux;
              a.vy += v * 0.62 * uy;
              b.vx -= v * 0.62 * ux;
              b.vy -= v * 0.62 * uy;
            }
          }
        for (const o of balls) {
          o.age += dt;
          if (o.bubble) {
            o.vy += (-700 - 500 * heat) * dt;
            o.vx += Math.sin(t * 5 + o.k * 900) * 200 * dt;
            o.vx *= 1 - 3 * dt;
            o.vy *= 1 - 3.2 * dt;
            if (o.y < level + o.r) {
              spawn(o);
              o.y = F.y + F.r * (0.8 + rnd() * 0.12);
            }
          } else {
            o.vy += 1300 * dt;
            if (!o.out && o.y > level) {
              const sub = clamp((o.y - level) / (o.r * 2));
              o.vy -= 1300 * sub * (0.95 + 0.24 * Math.sin(o.k * 777 + t * 0.8)) * dt;
              const stir = (240 + 1300 * heat) * dt;
              o.vx += (Math.sin(t * 1.7 + o.k * 1999) + Math.sin(o.y * 0.02 + t)) * stir;
              o.vy += (Math.cos(t * 1.3 + o.k * 2777) + 0.25 * Math.sin(o.x * 0.03 - t * 2)) * stir;
              o.vx *= 1 - 1.6 * dt;
              o.vy *= 1 - 1.6 * dt;
            }
            if (hand.on > 0.4) {
              const dx = o.x - hand.x;
              const dy = o.y - hand.y;
              const d = Math.hypot(dx, dy) || 1;
              const q = Math.max(0, 1 - d / 110);
              o.vx += ((dx / d) * 1600 + hand.vx * 0.8) * q * dt * 2;
              o.vy += ((dy / d) * 1600 + hand.vy * 0.8) * q * dt * 2;
            }
          }
          o.vx = clamp(o.vx, -1800, 1800);
          o.vy = clamp(o.vy, -1800, 1800);
          o.x += o.vx * dt;
          o.y += o.vy * dt;

          const lx = (c * (o.x - F.x) + s * (o.y - F.y)) / F.r;
          const ly = (-s * (o.x - F.x) + c * (o.y - F.y)) / F.r;
          const k = o.k;
          if (!o.out) {
            const slope = (profile(clamp(ly + 0.01, -1, 1)) - profile(clamp(ly - 0.01, -1, 1))) / 0.02;
            const inv = 1 / Math.hypot(1, slope);
            const gap = (profile(clamp(ly, -1, 1)) - Math.abs(lx)) * inv - k;
            const side = Math.sign(lx) || 1;
            if (ly > -1.02 && gap < 0) push(o, -side * inv, slope * inv, -gap, c, s, 0.35);
            // 口の上で待つ玉は、漏斗で受けるように真ん中へ寄せる
            else if (ly <= -1.02) o.vx += clamp(-lx * 40, -1, 1) * 900 * dt;
            if (ly > 1 - k) push(o, 0, -1, ly - (1 - k), c, s, 0.3);
          } else {
            for (const q of solids) {
              // 速い玉がカードの中まで入り込んだら、いちばん近い辺から外へ出す
              if (o.x > q.l && o.x < q.r && o.y > q.t && o.y < q.b) {
                const gaps = [o.y - q.t, o.x - q.l, q.r - o.x, q.b - o.y];
                const side = gaps.indexOf(Math.min(...gaps));
                if (side === 0) { o.y = q.t - o.r; o.vy = -Math.abs(o.vy) * 0.5; }
                else if (side === 1) { o.x = q.l - o.r; o.vx = -Math.abs(o.vx) * 0.5; }
                else if (side === 2) { o.x = q.r + o.r; o.vx = Math.abs(o.vx) * 0.5; }
                else { o.y = q.b + o.r; o.vy = Math.abs(o.vy) * 0.5; }
                continue;
              }
              const nx = clamp(o.x, q.l, q.r);
              const ny = clamp(o.y, q.t, q.b);
              const dx = o.x - nx;
              const dy = o.y - ny;
              const d = Math.hypot(dx, dy);
              if (d < o.r && d > 0) {
                const ux = dx / d;
                const uy = dy / d;
                o.x += ux * (o.r - d);
                o.y += uy * (o.r - d);
                const v = o.vx * ux + o.vy * uy;
                if (v < 0) {
                  o.vx -= v * 1.5 * ux;
                  o.vy -= v * 1.5 * uy;
                }
                o.w[2] = (-o.vx * uy) / -o.r;
              }
            }
            if (o.x < o.r) { o.x = o.r; o.vx = Math.abs(o.vx) * 0.6; }
            if (o.x > pageW - o.r) { o.x = pageW - o.r; o.vx = -Math.abs(o.vx) * 0.6; }
            if (o.y > pageH + 80 || o.age > 10) spawn(o);
          }
          if (!o.bubble) {
            const [x, y, z, w] = o.q;
            // 中では絵が正面を向くように戻す。外では転がる
            o.w[0] += ((o.vy / o.r) * 0.3 - o.w[0]) * 2 * dt - (o.out ? 0 : Math.sin(2 * Math.atan2(x, w)) * 9 * dt);
            o.w[1] += ((o.vx / o.r) * 0.3 - o.w[1]) * 2 * dt - (o.out ? 0 : Math.sin(2 * Math.atan2(y, w)) * 9 * dt);
            o.w[2] -= o.out ? 0 : Math.sin(2 * Math.atan2(z, w)) * 6 * dt;
            for (let i = 0; i < 3; i++) o.w[i] = clamp(o.w[i] * (1 - 1.2 * dt), -14, 14);
            const [a, b, e] = o.w.map((v) => (v * dt) / 2);
            const n: V4 = [x + a * w + b * z - e * y, y + b * w + e * x - a * z, z + e * w + a * y - b * x, w - a * x - b * y - e * z];
            const l = Math.hypot(...n);
            o.q = [n[0] / l, n[1] / l, n[2] / l, n[3] / l];
          }
        }
      };
      const none = { x: 0, y: 0, vx: 0, vy: 0, on: 0 };
      for (let i = 0; i < 300; i++) step(1 / 90, i / 90, none);

      const ro = new ResizeObserver(() => { measure(); redraw(); });
      ro.observe(root);
      signal.addEventListener('abort', () => ro.disconnect());

      const data = new Float32Array((NB + NU) * 8);
      let done = 0;
      let wait = 0;
      const queue: Ball[] = [];
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      return ({ t, dt, w, h, cw, ch, still, theme, pointer }) => {
        const o = layer.getBoundingClientRect();
        const hand = { x: pointer.x - o.left, y: pointer.y - o.top, vx: pointer.vx, vy: pointer.vy, on: pointer.on };
        if (!still && F.r) {
          const lean = clamp((F.x - hand.x) / 700, -1, 1) * 0.13 * pointer.on + Math.sin(t * 0.7) * 0.03;
          turn += ((lean - tilt) * 38 - turn * 6) * dt;
          tilt += turn * dt;
          heat *= Math.exp(-dt * 0.9);
          if (boil !== done) {
            done = boil;
            heat = 1;
            balls
              .filter((b) => !b.bubble && !b.out && !queue.includes(b))
              .sort((a, b) => a.y - b.y)
              .slice(0, 9)
              .forEach((b) => queue.push(b));
          }
          // 口から1つずつ吹き出す
          wait -= dt;
          while (queue.length && wait <= 0) {
            const b = queue.shift() as Ball;
            wait = 0.07;
            b.x = F.x + Math.sin(tilt) * F.r + (rnd() - 0.5) * F.r * 0.08;
            b.y = F.y - F.r * 1.1;
            b.vy = -650 - rnd() * 450;
            b.vx = (rnd() - 0.68) * 1300;
            b.out = true;
            b.age = 0;
          }
          for (let i = 0; i < 3; i++) step(dt / 3, t, hand);
        }
        balls.forEach((b, i) => data.set([b.x, b.y, b.r * (b.out ? smooth(10, 9.4, b.age) : b.bubble ? 1 : smooth(0, 0.25, b.age)), b.layer, ...b.q], i * 8));
        gl.viewport(0, 0, w, h);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        if (!F.r) return;
        const set = (g: typeof back) => {
          gl.useProgram(g.p);
          gl.uniform2f(g.u.res, cw, ch);
          gl.uniform1f(g.u.top, top());
          gl.uniform3f(g.u.fl, F.x, F.y, F.r);
          gl.uniform1f(g.u.tilt, tilt);
          gl.uniform1f(g.u.t, still ? 0 : t);
          gl.uniform1f(g.u.level, 0.02);
          gl.uniform1f(g.u.heat, heat);
          gl.uniform1f(g.u.light, theme === 'light' ? 1 : 0);
        };
        gl.bindVertexArray(empty);
        set(back);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, vb);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
        set(ball);
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, icons.tex);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, NB + NU);
        gl.bindVertexArray(empty);
        set(glass);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
    },
  });
  return {
    ...handle,
    poke: () => {
      boil += 1;
      wake();
    },
  };
};
