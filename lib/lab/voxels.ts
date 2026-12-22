import { clamp, createStage, isSmall, loadImage, program, smooth, type LabMount } from './core';
import { look, mul, ortho, type Vec3 } from './mat';

/**
 * 立方体：製品アイコンを約2300個の立方体で組む。
 * 立方体を明るさの順に並べておき、同じ順番どうしを入れ替えるので、次の製品へ「同じ立方体」が飛んでいく。
 */

const N = 48;
const VS = `layout(location=0) in vec3 pos; layout(location=1) in vec3 nor;
layout(location=2) in vec4 a; layout(location=3) in vec4 ca; layout(location=4) in vec4 b; layout(location=5) in vec4 cb;
uniform mat4 vp; uniform float k,t; uniform vec4 tap; uniform vec3 mouse; out vec3 wp; out vec3 nn; out vec3 col;
mat3 spin(vec3 v){float c=cos(v.x),s=sin(v.x),d=cos(v.y),e=sin(v.y);return mat3(d,0,-e,0,1,0,e,0,d)*mat3(1,0,0,0,c,s,0,-s,c);}
void main(){
  float q=clamp(k*1.7-a.w*.7,0.,1.); q=q*q*(3.-2.*q); float air=sin(q*3.14159);
  vec2 p=mix(a.xy,b.xy,q); float h=mix(a.z,b.z,q), on=mix(ca.w,cb.w,q);
  h*=1.+.10*sin(p.x*3.+t*1.3)*cos(p.y*2.6-t);
  vec2 md=p-mouse.xy; h+=exp(-dot(md,md)*14.)*mouse.z*.28;
  float r=length(p-tap.xy)-tap.z*2.2; h+=exp(-r*r*40.)*tap.w*.4;
  float s=.94/${N}.; vec3 size=vec3(s,s,mix(h,s*2.,air))*step(.02,on)*min(on*1.2,1.);
  mat3 M=spin(vec3(a.w*9.,a.w*5.,0.)*air*1.2); vec3 mid=vec3(0,0,size.z*.5), o=M*(pos*size-mid)+mid;
  vec3 off=vec3(sin(a.w*40.)*.26,cos(a.w*57.)*.26,.5+a.w*.9)*air;
  wp=vec3(p,0.)+o+off; nn=M*nor; col=mix(ca.rgb,cb.rgb,q); gl_Position=vp*vec4(wp,1.);
}`;
const FLOOR_VS = `uniform mat4 vp; out vec3 wp; out vec3 nn; out vec3 col; void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;wp=vec3(q*3.,0.);nn=vec3(0,0,1);col=vec3(1);gl_Position=vp*vec4(wp,1.);}`;
const fs = (taps: number) => `in vec3 wp; in vec3 nn; in vec3 col; out vec4 o; uniform float ground,light; uniform sampler2DShadow shadow; uniform mat4 lvp;
float lit(vec3 p){vec4 q=lvp*vec4(p,1.);if(max(abs(q.x),abs(q.y))>1.)return 1.;vec3 s=q.xyz*.5+.5;s.z-=.0016;float r=0.;for(int i=-${taps};i<=${taps};i++)for(int j=-${taps};j<=${taps};j++)r+=texture(shadow,vec3(s.xy+vec2(i,j)*.0009,s.z));return r/${(taps * 2 + 1) ** 2}.;}
void main(){
  vec3 n=normalize(nn); float s=lit(wp+n*.006);
  if(ground>.5){ o=vec4(0,0,0,(1.-s)*mix(.55,.20,light)*(1.-smoothstep(.7,1.5,length(wp.xy)))); return; }
  vec3 L=normalize(vec3(-.35,-.75,1.15)); float nl=max(dot(n,L),0.), ao=mix(.55,1.,smoothstep(-.02,.30,wp.z));
  vec3 base=max(col,mix(vec3(.024,.026,.070),vec3(.19,.21,.31),light)); vec3 c=base*(.42*ao+.26*n.z+.95*nl*mix(.14,1.,s));
  c+=vec3(.05,.35,.40)*.24*max(-n.x,0.)*ao+vec3(.30,.08,.55)*.24*max(-n.y,0.)*ao; o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);
}`;

export const mount: LabMount = (canvas, options) => {
  const images = options.images ?? [];
  let wanted = -1;
  let tap: [number, number, number, number] = [0, 0, 9, 0];
  let wake = () => {};
  const handle = createStage({
    canvas,
    options: { ...options, onReady: () => undefined },
    depth: true,
    setup(gl, { signal, redraw }) {
      wake = redraw;
      const small = isSmall();
      const frag = fs(small ? 1 : 2);
      const cube = program(gl, VS, frag);
      const depth = program(gl, VS, 'void main(){}');
      const floor = program(gl, FLOOR_VS, frag);

      // 底面を除く5面
      const verts: number[] = [];
      const face = (n: Vec3, u: Vec3, v: Vec3) => {
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
          const p = [0, 1, 2].map((i) => (n[i] + u[i] * a + v[i] * b) * 0.5);
          verts.push(p[0], p[1], p[2] + 0.5, ...n);
        }
      };
      face([0, 0, 1], [1, 0, 0], [0, 1, 0]);
      face([1, 0, 0], [0, 1, 0], [0, 0, 1]);
      face([-1, 0, 0], [0, -1, 0], [0, 0, 1]);
      face([0, 1, 0], [-1, 0, 0], [0, 0, 1]);
      face([0, -1, 0], [1, 0, 0], [0, 0, 1]);
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
      for (const [loc, offset] of [[0, 0], [1, 12]]) {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 24, offset);
      }

      const buffers: (WebGLBuffer | null)[] = images.map(() => null);
      const pad = document.createElement('canvas');
      pad.width = N;
      pad.height = N;
      const x = pad.getContext('2d', { willReadFrequently: true });
      images.forEach((src, k) => {
        loadImage(src)
          .then((im) => {
            if (signal.aborted || !x) return;
            x.clearRect(0, 0, N, N);
            x.drawImage(im, 0, 0, N, N);
            const d = x.getImageData(0, 0, N, N).data;
            const list: { i: number; j: number; c: number[]; on: number; s: number; h: number }[] = [];
            for (let j = 0; j < N; j++)
              for (let i = 0; i < N; i++) {
                const o = (j * N + i) * 4;
                const c = [d[o] / 255, d[o + 1] / 255, d[o + 2] / 255];
                const on = d[o + 3] > 120 ? 1 : 0;
                const max = Math.max(...c);
                const lum = 0.3 * c[0] + 0.5 * c[1] + 0.2 * c[2];
                list.push({ i, j, c, on, s: on ? lum * 0.7 + max * 0.4 : -1, h: 0.04 + 0.22 * (max * 0.55 + lum * 0.45) });
              }
            list.sort((p, q) => p.s - q.s);
            const f = new Float32Array(N * N * 8);
            list.forEach((p, r) => f.set([(p.i + 0.5) / N - 0.5, 0.5 - (p.j + 0.5) / N, p.h, ((r * 7919) % (N * N)) / (N * N), ...p.c.map((v) => v ** 2.2), p.on], r * 8));
            const b = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, b);
            gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW);
            buffers[k] = b;
            redraw();
          })
          .catch(() => undefined);
      });
      const bind = (loc: number, b: WebGLBuffer | null) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        for (const [i, offset] of [[loc, 0], [loc + 1, 16]]) {
          gl.enableVertexAttribArray(i);
          gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, offset);
          gl.vertexAttribDivisor(i, 1);
        }
      };

      const S = small ? 1024 : 2048;
      const map = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, map);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, S, S);
      for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
        gl.texParameteri(gl.TEXTURE_2D, a, b);
      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0);
      gl.drawBuffers([gl.NONE]);
      gl.readBuffer(gl.NONE);

      const sun = mul(ortho(1.25, 1.25, 0.1, 9), look([-1.05, -2.25, 3.45], [0, 0, 0.2], [0, 0, 1]));
      let from = -1;
      let to = -1;
      let k = 1;
      let idle = 0;
      let auto = 0;
      let shown = false;
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      return ({ t, dt, w, h, cw, ch, still, theme, pointer }) => {
        idle += dt;
        if (wanted < 0 && idle > 3.4 && !still) {
          idle = 0;
          auto = (auto + 1) % Math.max(1, images.length);
        }
        const want = wanted >= 0 ? wanted : auto;
        if (want !== to && buffers[want] && k >= 1) {
          from = to < 0 ? want : to;
          to = want;
          k = from === to ? 1 : 0;
          options.onShow?.(to);
        }
        // 組み替え中に次が決まったら、残りを早回しにして追いつく
        k = still ? 1 : Math.min(1, k + dt / (want !== to ? 0.35 : 1.15));
        const A = to >= 0 ? buffers[from] : null;
        const B = to >= 0 ? buffers[to] : null;

        const box = canvas.getBoundingClientRect();
        const mx = clamp((pointer.x - box.left) / cw, -0.5, 1.5) * 2 - 1;
        const my = 1 - clamp((pointer.y - box.top) / ch, -0.5, 1.5) * 2;
        const as = cw / ch;
        const ang = -Math.PI / 2 + 0.46 + Math.sin(t * 0.23) * 0.2 + mx * 0.22 * pointer.on;
        const el = 0.98 - my * 0.12 * pointer.on;
        const eye: Vec3 = [Math.cos(ang) * Math.cos(el) * 5, Math.sin(ang) * Math.cos(el) * 5, Math.sin(el) * 5];
        // 組み替え中に飛び散った立方体が切れないよう、まわりに余白を取る
        const half = Math.max(0.98, 0.96 * as);
        const vp = mul(ortho(half, half / as, 0.1, 20), look(eye, [0, 0, 0.08], [0, 0, 1]));
        tap[2] += dt;
        tap[3] *= Math.exp(-dt * 1.5);
        const rx = mx * half;
        const ry = (my * half) / as / Math.sin(el);
        const wx = -Math.sin(ang) * rx - Math.cos(ang) * ry;
        const wy = Math.cos(ang) * rx - Math.sin(ang) * ry;

        const set = (g: typeof cube) => {
          gl.uniform1f(g.u.k, smooth(0, 1, k) * 0.35 + k * 0.65);
          gl.uniform1f(g.u.t, still ? 0 : t);
          gl.uniform4fv(g.u.tap, tap);
          gl.uniform3f(g.u.mouse, wx, wy, pointer.on);
        };
        gl.enable(gl.DEPTH_TEST);
        gl.disable(gl.BLEND);
        gl.bindVertexArray(vao);
        if (A && B) {
          bind(2, A);
          bind(4, B);
        }
        gl.bindTexture(gl.TEXTURE_2D, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.viewport(0, 0, S, S);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        if (A && B) {
          gl.useProgram(depth.p);
          set(depth);
          gl.uniformMatrix4fv(depth.u.vp, false, sun);
          gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, N * N);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, w, h);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        if (!A || !B) return;
        gl.bindTexture(gl.TEXTURE_2D, map);
        for (const g of [floor, cube]) {
          const ground = g === floor;
          gl.useProgram(g.p);
          if (!ground) set(g);
          gl.uniformMatrix4fv(g.u.vp, false, vp);
          gl.uniformMatrix4fv(g.u.lvp, false, sun);
          gl.uniform1i(g.u.shadow, 0);
          gl.uniform1f(g.u.ground, ground ? 1 : 0);
          gl.uniform1f(g.u.light, theme === 'light' ? 1 : 0);
          if (ground) {
            gl.disable(gl.DEPTH_TEST);
            gl.enable(gl.BLEND);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            gl.disable(gl.BLEND);
            gl.enable(gl.DEPTH_TEST);
          } else gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, N * N);
        }
        if (!shown) {
          shown = true;
          options.onReady();
        }
      };
    },
  });
  return {
    ...handle,
    select: (i) => {
      wanted = i;
      wake();
    },
    poke: () => {
      tap = [0, 0, 0, 1];
      wake();
    },
  };
};
