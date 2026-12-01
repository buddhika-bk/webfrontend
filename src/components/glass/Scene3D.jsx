import React, { useEffect, useRef } from 'react';

/**
 * Full-viewport animated backdrop in the style of flowing silk light:
 *  1. a shader "aurora" of soft ribbons with light streaks,
 *  2. hundreds of fine glowing fibre strands that wave across the screen,
 *  3. sparkles that drift along the strands.
 * Colours are WebPoint blue + orange. The pointer bends the ribbons and
 * strands toward it; scrolling shifts the flow. three.js loads lazily, the
 * loop pauses when the tab is hidden, and reduced-motion users get one still frame.
 */

const NOISE = /* glsl */ `
  vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec2 mod289(vec2 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec3 permute(vec3 x){return mod289(((x*34.0)+1.0)*x);}
  float snoise(vec2 v){
    const vec4 C=vec4(0.211324865405187,0.366025403784439,-0.577350269189626,0.024390243902439);
    vec2 i=floor(v+dot(v,C.yy)); vec2 x0=v-i+dot(i,C.xx);
    vec2 i1=(x0.x>x0.y)?vec2(1.0,0.0):vec2(0.0,1.0);
    vec4 x12=x0.xyxy+C.xxzz; x12.xy-=i1; i=mod289(i);
    vec3 p=permute(permute(i.y+vec3(0.0,i1.y,1.0))+i.x+vec3(0.0,i1.x,1.0));
    vec3 m=max(0.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.0);
    m=m*m; m=m*m;
    vec3 x=2.0*fract(p*C.www)-1.0; vec3 h=abs(x)-0.5; vec3 ox=floor(x+0.5); vec3 a0=x-ox;
    m*=1.79284291400159-0.85373472095314*(a0*a0+h*h);
    vec3 g; g.x=a0.x*x0.x+h.x*x0.y; g.yz=a0.yz*x12.xz+h.yz*x12.yw;
    return 130.0*dot(m,g);
  }
  float fbm(vec2 p){ float f=0.0; float a=0.5; for(int i=0;i<4;i++){ f+=a*snoise(p); p*=2.02; a*=0.5; } return f; }
`;

// shared ribbon path so strands, sparkles and aurora agree
const WAVE = /* glsl */ `
  float wave(float x, float line, float t, vec2 m, float aspect, float scroll){
    float y = -0.30
      + 0.26 * sin(x * 1.15 + t * 0.32 + line * 1.4 + scroll)
      + 0.10 * sin(x * 2.60 - t * 0.47 + line * 3.1)
      + 0.04 * sin(x * 5.30 + t * 0.90 + line * 7.0)
      + (line - 0.5) * (0.30 + 0.18 * sin(x * 0.7 + t * 0.21));
    // rise toward the right like a sweeping curtain
    y += x * 0.18;
    // pointer pulls nearby fibres toward it
    float d = x - m.x * aspect;
    y += (m.y - y) * 0.35 * exp(-d * d * 2.2);
    return y;
  }
`;

export default function Scene3D() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import('three');
      if (disposed) return;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const small = window.innerWidth < 760;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1 : 1.5));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(0x040816, 1);
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      let aspect = window.innerWidth / window.innerHeight;
      const camera = new THREE.OrthographicCamera(-aspect, aspect, 1, -1, -10, 10);

      const uniforms = {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uAspect: { value: aspect },
        uScroll: { value: 0 },
        uBlue: { value: new THREE.Color(0x2563eb) },
        uSky: { value: new THREE.Color(0x60a5fa) },
        uOrange: { value: new THREE.Color(0xff7a1a) },
        uPixel: { value: renderer.getPixelRatio() },
      };

      // ── 1. aurora ribbons (fullscreen shader) ──────────────
      const aurora = new THREE.Mesh(
        new THREE.PlaneGeometry(2, 2),
        new THREE.ShaderMaterial({
          uniforms,
          depthWrite: false,
          vertexShader: /* glsl */ `
            varying vec2 vUv;
            void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
          `,
          fragmentShader: /* glsl */ `
            precision highp float;
            uniform float uTime, uAspect, uScroll;
            uniform vec2 uMouse;
            uniform vec3 uBlue, uSky, uOrange;
            varying vec2 vUv;
            ${NOISE}
            ${WAVE}
            void main(){
              vec2 p = vec2((vUv.x * 2.0 - 1.0) * uAspect, vUv.y * 2.0 - 1.0);
              float t = uTime;
              float n = fbm(vec2(p.x * 0.7 + t * 0.04, p.y * 1.2 - t * 0.03) + uMouse * 0.15);

              // two silk curtains following the fibre path
              float c1 = wave(p.x, 0.5 + n * 0.4, t, uMouse, uAspect, uScroll);
              float c2 = wave(p.x, 0.15 - n * 0.3, t * 0.8 + 3.0, uMouse, uAspect, uScroll) + 0.32;
              float d1 = p.y - c1;
              float d2 = p.y - c2;

              // soft body of the ribbon (brighter on the upper edge, fades upward like light)
              float body1 = exp(-abs(d1) * 3.2) * (0.55 + 0.45 * n);
              float body2 = exp(-abs(d2) * 4.5) * (0.45 + 0.55 * fbm(p * 1.3 - t * 0.05));
              float glow1 = smoothstep(0.9, 0.0, d1) * smoothstep(-0.25, 0.05, d1) * 0.35;

              // vertical light streaks inside the curtains
              float streak = pow(max(0.0, fbm(vec2(p.x * 7.0 + n * 2.0, t * 0.12))), 2.0) * 2.2;
              float rays = streak * exp(-abs(d1) * 1.6);

              // colour drifts blue -> sky -> orange across the screen
              float k = smoothstep(-uAspect, uAspect * 1.1, p.x + n * 0.6);
              vec3 c1Col = mix(uBlue, uSky, 0.35 + 0.35 * n);
              vec3 c2Col = mix(uBlue, uOrange, k);

              vec3 col = vec3(0.012, 0.024, 0.06);
              col += c1Col * (body1 * 1.15 + glow1 * 0.9 + rays * 0.8);
              col += c2Col * body2 * 0.95;

              // pointer light
              vec2 m = vec2(uMouse.x * uAspect, uMouse.y);
              col += mix(uSky, uOrange, 0.3) * 0.10 * exp(-length(p - m) * 2.5);

              // vignette
              col *= 1.0 - 0.35 * length(vUv - 0.5);
              col = col / (1.0 + col * 0.6); // soft tone-map so highlights stay silky
              gl_FragColor = vec4(col, 1.0);
            }
          `,
        })
      );
      aurora.frustumCulled = false;
      aurora.renderOrder = 0;
      scene.add(aurora);

      // ── 2. fibre strands ───────────────────────────────────
      const LINES = small ? 70 : 160;
      const SEG = small ? 90 : 160;
      const strandPos = new Float32Array(LINES * SEG * 3);
      const strandT = new Float32Array(LINES * SEG);
      const strandLine = new Float32Array(LINES * SEG);
      const idx = [];
      for (let l = 0; l < LINES; l += 1) {
        for (let s = 0; s < SEG; s += 1) {
          const i = l * SEG + s;
          strandT[i] = s / (SEG - 1);
          strandLine[i] = l / (LINES - 1);
          if (s < SEG - 1) idx.push(i, i + 1);
        }
      }
      const strandGeo = new THREE.BufferGeometry();
      strandGeo.setAttribute('position', new THREE.BufferAttribute(strandPos, 3));
      strandGeo.setAttribute('aT', new THREE.BufferAttribute(strandT, 1));
      strandGeo.setAttribute('aLine', new THREE.BufferAttribute(strandLine, 1));
      strandGeo.setIndex(idx);

      const strands = new THREE.LineSegments(
        strandGeo,
        new THREE.ShaderMaterial({
          uniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          vertexShader: /* glsl */ `
            uniform float uTime, uAspect, uScroll;
            uniform vec2 uMouse;
            uniform vec3 uBlue, uSky, uOrange;
            attribute float aT;
            attribute float aLine;
            varying vec3 vCol;
            varying float vAlpha;
            ${WAVE}
            float hash(float n){ return fract(sin(n * 91.345) * 47453.53); }
            void main(){
              float x = mix(-uAspect * 1.15, uAspect * 1.15, aT);
              float line = aLine * 0.9 + 0.05;
              float y = wave(x, line, uTime, uMouse, uAspect, uScroll) - 0.16;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(x, y, 0.0, 1.0);

              float r = hash(aLine * 300.0);
              float k = smoothstep(-0.6, 1.0, aT + sin(aLine * 9.0 + uTime * 0.4) * 0.25);
              vCol = mix(mix(uSky, uBlue, r), uOrange, k * k);
              // brighter near the centre, fades at the ends, some fibres glow more
              vAlpha = sin(aT * 3.14159) * (0.10 + 0.55 * pow(r, 3.0)) * (0.6 + 0.4 * sin(uTime * 0.8 + r * 20.0));
            }
          `,
          fragmentShader: /* glsl */ `
            varying vec3 vCol;
            varying float vAlpha;
            void main(){ gl_FragColor = vec4(vCol, vAlpha); }
          `,
        })
      );
      strands.frustumCulled = false;
      strands.renderOrder = 1;
      scene.add(strands);

      // ── 3. sparkles drifting along the fibres ─────────────
      const SPARKS = small ? 260 : 650;
      const sparkSeed = new Float32Array(SPARKS * 3);
      for (let i = 0; i < SPARKS; i += 1) {
        sparkSeed[i * 3] = Math.random(); // start position along x
        sparkSeed[i * 3 + 1] = Math.random(); // which fibre
        sparkSeed[i * 3 + 2] = Math.random(); // speed / size
      }
      const sparkGeo = new THREE.BufferGeometry();
      sparkGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SPARKS * 3), 3));
      sparkGeo.setAttribute('aSeed', new THREE.BufferAttribute(sparkSeed, 3));
      const sparks = new THREE.Points(
        sparkGeo,
        new THREE.ShaderMaterial({
          uniforms,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          vertexShader: /* glsl */ `
            uniform float uTime, uAspect, uScroll, uPixel;
            uniform vec2 uMouse;
            uniform vec3 uSky, uOrange;
            attribute vec3 aSeed;
            varying vec3 vCol;
            varying float vAlpha;
            ${WAVE}
            void main(){
              float tt = fract(aSeed.x + uTime * (0.012 + aSeed.z * 0.03));
              float x = mix(-uAspect * 1.15, uAspect * 1.15, tt);
              float line = aSeed.y * 0.9 + 0.05;
              float y = wave(x, line, uTime, uMouse, uAspect, uScroll) - 0.16;
              y += (aSeed.z - 0.5) * 0.06;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(x, y, 0.0, 1.0);
              float tw = 0.5 + 0.5 * sin(uTime * (2.0 + aSeed.z * 4.0) + aSeed.y * 40.0);
              gl_PointSize = (1.6 + aSeed.z * 3.4) * (0.6 + tw) * uPixel;
              vCol = mix(uSky, uOrange, step(0.82, aSeed.y) + smoothstep(0.4, 1.0, tt) * 0.5);
              vAlpha = sin(tt * 3.14159) * (0.35 + 0.65 * tw);
            }
          `,
          fragmentShader: /* glsl */ `
            varying vec3 vCol;
            varying float vAlpha;
            void main(){
              float d = length(gl_PointCoord - 0.5);
              float a = smoothstep(0.5, 0.0, d);
              gl_FragColor = vec4(vCol, a * a * vAlpha);
            }
          `,
        })
      );
      sparks.frustumCulled = false;
      sparks.renderOrder = 2;
      scene.add(sparks);

      // ── interaction ────────────────────────────────────────
      const target = new THREE.Vector2(0.25, -0.1);
      const onPointer = (e) => {
        target.set((e.clientX / window.innerWidth - 0.5) * 2, -(e.clientY / window.innerHeight - 0.5) * 2);
      };
      let scrollTarget = 0;
      const onScroll = () => {
        scrollTarget = window.scrollY * 0.0012;
      };
      const onResize = () => {
        aspect = window.innerWidth / window.innerHeight;
        camera.left = -aspect;
        camera.right = aspect;
        camera.updateProjectionMatrix();
        uniforms.uAspect.value = aspect;
        renderer.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener('pointermove', onPointer, { passive: true });
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize);
      onScroll();
      uniforms.uScroll.value = scrollTarget;

      const clock = new THREE.Clock();
      let frame = 0;
      const render = () => {
        uniforms.uTime.value = clock.getElapsedTime() + 8.0;
        uniforms.uMouse.value.lerp(target, 0.045);
        uniforms.uScroll.value += (scrollTarget - uniforms.uScroll.value) * 0.06;
        renderer.render(scene, camera);
      };

      const loop = () => {
        frame = requestAnimationFrame(loop);
        render();
      };

      const onVisibility = () => {
        cancelAnimationFrame(frame);
        if (!document.hidden && !reduced) loop();
      };
      document.addEventListener('visibilitychange', onVisibility);

      if (reduced) render();
      else loop();
      requestAnimationFrame(() => host.classList.add('is-ready'));

      cleanup = () => {
        cancelAnimationFrame(frame);
        window.removeEventListener('pointermove', onPointer);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
        document.removeEventListener('visibilitychange', onVisibility);
        scene.traverse((o) => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) o.material.dispose();
        });
        renderer.dispose();
        renderer.domElement.remove();
      };
    })().catch(() => {
      /* WebGL unavailable — the CSS aurora backdrop still shows */
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <div ref={hostRef} className="wp-scene" aria-hidden="true" />;
}
