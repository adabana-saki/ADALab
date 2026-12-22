import { clamp, createStage, isSmall, LAB_HUE, program, smooth, type LabMount } from './core';

/**
 * コードの立体：背景の文字は、この背景を描いているプログラム（下の SCENE と TEXT）そのもの。
 * 1文字を1画素とみなして距離関数の立体を光線でたどり、文字の濃さだけで形を見せる。
 */

const FULL = `void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

const SCENE = `uniform vec2 grid,turn; uniform float asp,t,s; uniform vec3 mouse,place; out vec4 o;
mat2 r2(float a){float c=cos(a),d=sin(a);return mat2(c,d,-d,c);}
float box(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float seg(vec2 p,vec2 a,vec2 b){vec2 u=p-a,v=b-a;return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.));}
float letterA(vec3 p){
  float d=min(min(seg(p.xy,vec2(0,.82),vec2(-.66,-.82)),seg(p.xy,vec2(0,.82),vec2(.66,-.82))),seg(p.xy,vec2(-.38,-.26),vec2(.38,-.26)))-.17;
  vec2 w=vec2(d,abs(p.z)-.22); return min(max(w.x,w.y),0.)+length(max(w,0.))-.03; }
float gyroid(vec3 p){float g=abs(dot(sin(p*5.2+t*.4),cos(p.zxy*5.2)))/5.2-.05;return max(length(p)-1.,g*.75);}
float menger(vec3 p){
  float d=box(p,vec3(.78)),k=1.;
  for(int i=0;i<2;i++){vec3 a=mod(p*k/.78+1.,2.)-1.;k*=3.;vec3 r=abs(1.-3.*abs(a));d=max(d,(min(max(r.x,r.y),min(max(r.y,r.z),max(r.z,r.x)))-1.)/k*.78);}
  return d; }
float map(vec3 p){
  float i=floor(s),f=s-i;f=f*f*(3.-2.*f);
  float a=i<.5?letterA(p):i<1.5?gyroid(p):menger(p), b=i<.5?gyroid(p):i<1.5?menger(p):letterA(p);
  return mix(a,b,f)+sin(f*3.14159)*.10*sin(p.x*9.+t*3.)*sin(p.y*8.)*sin(p.z*9.-t*2.); }
vec3 normal(vec3 p){vec2 e=vec2(.004,0);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
void main(){
  vec2 u=(gl_FragCoord.xy/grid*2.-1.)*vec2(asp,1.), q=(u-place.xy)/place.z;
  vec3 ro=vec3(0,0,3.6),rd=normalize(vec3(q,-2.6)); mat2 X=r2(turn.y),Y=r2(turn.x);
  ro.yz=X*ro.yz; rd.yz=X*rd.yz; ro.xz=Y*ro.xz; rd.xz=Y*rd.xz;
  float d=2.,hit=0.; vec3 p=ro;
  if(dot(q,q)<3.) for(int i=0;i<64;i++){p=ro+rd*d;float h=map(p);if(h<.003){hit=1.;break;}d+=h*.85;if(d>5.6)break;}
  float lum=0.,sp=0.;
  if(hit>.5){
    vec3 n=normal(p),L=vec3(-.45,.7,.85); L.xz=Y*L.xz; L=normalize(L); float nl=max(dot(n,L),0.),sh=1.,k=.05;
    for(int i=0;i<14;i++){float h=map(p+n*.02+L*k);sh=min(sh,8.*h/k);k+=clamp(h,.02,.12);if(sh<.01)break;}
    float ao=clamp(map(p+n*.14)/.14,0.,1.); sh=clamp(sh,0.,1.);
    lum=.26+.14*ao+.72*nl*sh+pow(1.-max(dot(n,-rd),0.),3.)*.30*ao; sp=pow(max(dot(reflect(rd,n),L),0.),14.)*sh; }
  vec2 m=u-mouse.xy; o=vec4(lum*.8,sp,hit,exp(-dot(m,m)*22.)*mouse.z); }`;

const TEXT = `uniform vec2 res,cell,csize,calm; uniform sampler2D scene,atlas,code; uniform float shift,t; out vec4 o;
${LAB_HUE}
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 f=gl_FragCoord.xy,c=floor(f/cell),l=fract(f/cell); vec4 s=texelFetch(scene,ivec2(c),0);
  float row=floor(res.y/cell.y)-c.y; ivec2 at=ivec2(mod(c.x,csize.x),mod(row+shift,csize.y));
  float ch=floor(texelFetch(code,at,0).r*255.+.5), lit=clamp(s.r/.8,0.,1.2), tick=floor(t*5.);
  if(s.a>.2&&hs(c+tick)<s.a*.35) ch=33.+floor(hs(c.yx+tick)*92.);
  if(s.b>.5&&ch<33.) ch=lit>.62?35.:lit>.34?43.:46.;
  float g=ch-32.; vec2 uv=(vec2(mod(g,16.),floor(g/16.))+vec2(l.x,1.-l.y))/vec2(16.,6.); vec4 a=texture(atlas,uv);
  float ink=mix(a.r,a.g,smoothstep(.45,.8,lit)), pale=calm.x<0.?1.:smoothstep(calm.x,calm.y,f.x/res.x);
  vec2 away=(f/res-vec2(calm.x<0.?.5:.75,.5))*vec2(res.x/res.y,1.); float near=mix(.35,1.,smoothstep(.32,.62,length(away)));
  vec3 solid=mix(violet(),aqua(),smoothstep(.22,.62,lit)); solid=mix(solid,mix(vec3(1),vec3(.02,.10,.16),light),smoothstep(.62,1.02,lit)+smoothstep(.25,.7,s.g)*.6);
  vec3 col=s.b>.5?solid:mix(violet(),aqua(),.35); float al=s.b>.5?ink*mix(.78,1.,smoothstep(.2,.5,lit)):ink*mix(.26,.34,light)*pale*near;
  al=min(1.,al+ink*s.a*.35*pale); o=vec4(col*al,al); }`;

export const mount: LabMount = (canvas, options) => {
  let shape = 0;
  let wake = () => {};
  const handle = createStage({
    canvas,
    options,
    antialias: false,
    touchFps: 30,
    setup(gl, { signal, redraw }) {
      wake = redraw;
      const scene = program(gl, FULL, SCENE);
      const text = program(gl, FULL, TEXT);
      gl.bindVertexArray(gl.createVertexArray());
      const texture = () => {
        const x = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, x);
        for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
        return x;
      };
      const W = 320;
      const source = (SCENE + ' ' + TEXT).replace(/\s+/g, ' ').replace(/[^ -~]/g, ' ');
      const H = Math.ceil(source.length / W);
      const bytes = new Uint8Array(W * H);
      for (let i = 0; i < bytes.length; i++) bytes[i] = source.charCodeAt(i % source.length);
      const code = texture();
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, W, H, 0, gl.RED, gl.UNSIGNED_BYTE, bytes);

      const atlas = texture();
      const mono = getComputedStyle(document.documentElement).getPropertyValue('--font-mono') || 'monospace';
      const bake = (cw: number, ch: number) => {
        const c = document.createElement('canvas');
        c.width = cw * 16;
        c.height = ch * 6;
        const x = c.getContext('2d');
        if (!x) return;
        x.fillStyle = '#000';
        x.fillRect(0, 0, c.width, c.height);
        x.globalCompositeOperation = 'lighter';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        for (const [weight, color] of [['400', '#f00'], ['500', '#0f0']]) {
          x.font = `${weight} ${Math.round(ch * 0.82)}px ${mono}`;
          x.fillStyle = color;
          x.strokeStyle = color;
          x.lineWidth = Math.max(0.6, ch * 0.05);
          for (let i = 0; i < 96; i++) {
            const px = ((i % 16) + 0.5) * cw;
            const py = (Math.floor(i / 16) + 0.54) * ch;
            x.fillText(String.fromCharCode(32 + i), px, py);
            if (weight === '500') x.strokeText(String.fromCharCode(32 + i), px, py);
          }
        }
        gl.bindTexture(gl.TEXTURE_2D, atlas);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      };
      let fonts = 0;
      Promise.all(['400', '500'].map((w) => document.fonts.load(`${w} 16px ${mono}`)))
        .catch(() => undefined)
        .then(() => {
          if (signal.aborted) return;
          fonts++;
          redraw();
        });

      const cells = texture();
      const fb = gl.createFramebuffer();
      let key = '';
      let s = 0;
      let spin = 0;

      return ({ t, dt, w, h, cw, ch, scale, still, theme, pointer }) => {
        const small = isSmall();
        const gx = Math.max(4, Math.round((small ? 6.6 : 8) * scale));
        const gy = Math.max(7, Math.round((small ? 11 : 13.5) * scale));
        const nx = Math.ceil(w / gx);
        const ny = Math.ceil(h / gy);
        const k = [gx, gy, nx, ny, fonts].join();
        if (k !== key) {
          key = k;
          bake(gx, gy);
          gl.bindTexture(gl.TEXTURE_2D, cells);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, nx, ny, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
          gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, cells, 0);
        }
        s = still ? shape : s + clamp(shape - s, -dt * 0.8, dt * 0.8);
        const at = s % 3;
        const away = smooth(0, 0.5, Math.min(at, 3 - at));
        spin += dt * 0.5 * away;
        const near = Math.round(spin / (2 * Math.PI)) * 2 * Math.PI;
        const yaw = (Math.sin(t * 0.5) * 0.42 + near) * (1 - away) + spin * away;
        const box = canvas.getBoundingClientRect();
        const as = cw / ch;
        const mx = ((pointer.x - box.left) / cw) * 2 - 1;
        const my = 1 - ((pointer.y - box.top) / ch) * 2;
        const wide = window.innerWidth >= 1024;

        gl.disable(gl.BLEND);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.viewport(0, 0, nx, ny);
        gl.useProgram(scene.p);
        gl.uniform2f(scene.u.grid, nx, ny);
        gl.uniform2f(scene.u.turn, yaw + clamp(mx, -1, 1) * 0.3 * pointer.on, 0.2 - clamp(my, -1, 1) * 0.2 * pointer.on);
        gl.uniform1f(scene.u.asp, as);
        gl.uniform1f(scene.u.t, still ? 0 : t);
        gl.uniform1f(scene.u.s, at);
        gl.uniform3f(scene.u.mouse, mx * as, my, pointer.on);
        gl.uniform3f(scene.u.place, wide ? as * 0.5 : 0, -0.04, wide ? Math.min(0.78, as * 0.36) : Math.min(0.82, as * 0.92));
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, w, h);
        gl.useProgram(text.p);
        gl.uniform2f(text.u.res, w, h);
        gl.uniform2f(text.u.cell, gx, gy);
        gl.uniform2f(text.u.csize, W, H);
        gl.uniform2f(text.u.calm, wide ? 0.5 : -1, 0.62);
        gl.uniform1f(text.u.shift, still ? 0 : Math.floor(t * 0.8));
        gl.uniform1f(text.u.t, still ? 0 : t);
        gl.uniform1f(text.u.light, theme === 'light' ? 1 : 0);
        ([['scene', cells], ['atlas', atlas], ['code', code]] as const).forEach(([name, x], i) => {
          gl.activeTexture(gl.TEXTURE0 + i);
          gl.bindTexture(gl.TEXTURE_2D, x);
          gl.uniform1i(text.u[name], i);
        });
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.activeTexture(gl.TEXTURE0);
      };
    },
  });
  return {
    ...handle,
    poke: () => {
      shape += 1;
      wake();
    },
  };
};
