import React, { useEffect, useRef } from 'react';

/**
 * Home hero 3D centrepiece.
 * A glass core with an orange energy heart, tilted orbit rings with travelling
 * light dots, and a carousel of real WebPoint product screens orbiting it.
 * - pointer: camera parallax + ring tilt, hovered screen lifts toward you
 * - click a screen: onSelect(key)
 * - onFront(index): fires when the screen facing the viewer changes
 * three.js is imported lazily; the loop pauses off-screen / when the tab is hidden.
 */
export default function HeroScene({ screens, onSelect, onFront, className }) {
  const hostRef = useRef(null);
  const cbRef = useRef({ onSelect, onFront });
  cbRef.current = { onSelect, onFront };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import('three');
      const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js');
      if (disposed) return;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const size = () => ({ w: host.clientWidth || 1, h: host.clientHeight || 1 });
      let { w, h } = size();
      const small = w < 560;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      renderer.setSize(w, h);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = env;

      const camera = new THREE.PerspectiveCamera(small ? 48 : 40, w / h, 0.1, 100);
      const camBase = new THREE.Vector3(0, 1.1, small ? 9.2 : 11);
      camera.position.copy(camBase);

      scene.add(new THREE.AmbientLight(0x9db8ff, 0.6));
      const keyBlue = new THREE.PointLight(0x3b82f6, 80, 30);
      keyBlue.position.set(-5, 3, 5);
      const keyOrange = new THREE.PointLight(0xff7a1a, 70, 30);
      keyOrange.position.set(5, -2, 4);
      scene.add(keyBlue, keyOrange);

      const world = new THREE.Group();
      scene.add(world);

      // ── glass core ──────────────────────────────────────
      const core = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.25, 1),
        new THREE.MeshPhysicalMaterial({
          color: 0xbcd4ff,
          roughness: 0.05,
          metalness: 0,
          transmission: 1,
          thickness: 1.6,
          ior: 1.5,
          iridescence: 0.6,
          clearcoat: 1,
          envMapIntensity: 1.4,
          flatShading: true,
        })
      );
      world.add(core);

      const heart = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.55, 0),
        new THREE.MeshBasicMaterial({ color: 0xff7a1a, wireframe: true, transparent: true, opacity: 0.9 })
      );
      world.add(heart);

      const glowTex = (() => {
        const c = document.createElement('canvas');
        c.width = c.height = 128;
        const g = c.getContext('2d');
        const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        grd.addColorStop(0, 'rgba(255,255,255,1)');
        grd.addColorStop(0.25, 'rgba(255,255,255,0.45)');
        grd.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = grd;
        g.fillRect(0, 0, 128, 128);
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
      })();

      const sprite = (color, scale, opacity = 1) => {
        const s = new THREE.Sprite(
          new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        s.scale.setScalar(scale);
        return s;
      };
      const heartGlow = sprite(0xff7a1a, 3.2, 0.55);
      world.add(heartGlow);
      const coreGlow = sprite(0x3b82f6, 7, 0.28);
      world.add(coreGlow);

      // ── orbit rings with travelling dots ────────────────
      const rings = [];
      const ringDefs = [
        { r: 2.15, tilt: [1.2, 0, 0.35], color: 0x7cb2ff, speed: 0.6 },
        { r: 2.6, tilt: [1.75, 0.5, -0.4], color: 0xff9a4d, speed: -0.45 },
        { r: 3.05, tilt: [1.45, -0.6, 0.15], color: 0x3b82f6, speed: 0.32 },
      ];
      ringDefs.forEach((d) => {
        const g = new THREE.Group();
        g.rotation.set(...d.tilt);
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(d.r, 0.012, 8, 220),
          new THREE.MeshBasicMaterial({ color: d.color, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending })
        );
        g.add(ring);
        const dot = sprite(d.color, 0.55);
        const dot2 = sprite(0xffffff, 0.18);
        g.add(dot, dot2);
        world.add(g);
        rings.push({ g, dot, dot2, d });
      });

      // ── orbiting glass name tiles ───────────────────────
      await document.fonts?.ready;
      if (disposed) return;

      const rr = (g, x, y, w2, h2, r) => {
        g.beginPath();
        g.moveTo(x + r, y);
        g.arcTo(x + w2, y, x + w2, y + h2, r);
        g.arcTo(x + w2, y + h2, x, y + h2, r);
        g.arcTo(x, y + h2, x, y, r);
        g.arcTo(x, y, x + w2, y, r);
        g.closePath();
      };

      const makeTile = (s) => {
        const W = 640;
        const H = 200;
        const c = document.createElement('canvas');
        c.width = W;
        c.height = H;
        const g = c.getContext('2d');

        // glass body
        rr(g, 4, 4, W - 8, H - 8, 58);
        const body = g.createLinearGradient(0, 0, 0, H);
        body.addColorStop(0, 'rgba(34, 50, 96, 0.94)');
        body.addColorStop(1, 'rgba(9, 15, 36, 0.94)');
        g.fillStyle = body;
        g.fill();

        // accent wash on the left
        const wash = g.createRadialGradient(90, H / 2, 0, 90, H / 2, 300);
        wash.addColorStop(0, s.accent + '55');
        wash.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = wash;
        g.fill();

        // gradient border
        const edge = g.createLinearGradient(0, 0, W, H);
        edge.addColorStop(0, s.accent);
        edge.addColorStop(0.5, 'rgba(255,255,255,0.35)');
        edge.addColorStop(1, s.accent + '66');
        g.lineWidth = 3;
        g.strokeStyle = edge;
        g.stroke();

        // top sheen
        rr(g, 14, 10, W - 28, H * 0.42, 50);
        const sheen = g.createLinearGradient(0, 10, 0, H * 0.5);
        sheen.addColorStop(0, 'rgba(255,255,255,0.16)');
        sheen.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = sheen;
        g.fill();

        // code badge
        rr(g, 30, 32, 136, 136, 38);
        const badge = g.createLinearGradient(30, 32, 166, 168);
        badge.addColorStop(0, s.accent);
        badge.addColorStop(1, 'rgba(10, 16, 40, 0.9)');
        g.fillStyle = badge;
        g.fill();
        g.lineWidth = 2;
        g.strokeStyle = 'rgba(255,255,255,0.35)';
        g.stroke();
        g.fillStyle = '#fff';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.font = '800 44px "JetBrains Mono", monospace';
        g.fillText(s.code, 98, 102);

        // name + kind (shrink to fit)
        g.textAlign = 'left';
        g.textBaseline = 'alphabetic';
        let fs = 54;
        g.font = `800 ${fs}px "Plus Jakarta Sans", sans-serif`;
        while (g.measureText(s.name).width > W - 230 && fs > 30) {
          fs -= 2;
          g.font = `800 ${fs}px "Plus Jakarta Sans", sans-serif`;
        }
        g.fillStyle = '#ffffff';
        g.fillText(s.name, 196, 106);
        g.font = '500 27px "Inter", sans-serif';
        g.fillStyle = 'rgba(220, 230, 255, 0.62)';
        g.fillText(s.kind, 198, 148);

        // live dot
        g.beginPath();
        g.arc(W - 46, 52, 9, 0, Math.PI * 2);
        g.fillStyle = s.accent;
        g.shadowColor = s.accent;
        g.shadowBlur = 18;
        g.fill();
        g.shadowBlur = 0;

        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        return t;
      };

      const RADIUS = small ? 2.55 : 3.2;
      const XF = small ? 1 : 0.72; // narrower orbit on desktop so it clears the headline
      const TW = small ? 2.3 : 2.05;
      const TH = TW * (200 / 640);
      const panels = screens.map((s, i) => {
        const holder = new THREE.Group();
        const tile = new THREE.Mesh(
          new THREE.PlaneGeometry(TW, TH),
          new THREE.MeshBasicMaterial({ map: makeTile(s), transparent: true, toneMapped: false, depthWrite: false })
        );
        const halo = sprite(new THREE.Color(s.accent), TW * 1.6, 0.0);
        halo.position.z = -0.15;
        holder.add(halo, tile);
        holder.userData = { i, key: s.key, angle: (i / screens.length) * Math.PI * 2, hover: 0, halo };
        tile.userData.holder = holder;
        world.add(holder);
        return holder;
      });

      // light links from the core to every tile, with a pulse travelling outward
      const links = panels.map((p, i) => {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
        const line = new THREE.Line(
          geo,
          new THREE.LineBasicMaterial({
            color: new THREE.Color(screens[i].accent),
            transparent: true,
            opacity: 0.4,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        const pulse = sprite(new THREE.Color(screens[i].accent), 0.38, 0.9);
        world.add(line, pulse);
        return { line, pulse, p };
      });

      // ── starfield ───────────────────────────────────────
      const N = small ? 500 : 1100;
      const sp = new Float32Array(N * 3);
      for (let i = 0; i < N; i += 1) {
        const r = 6 + Math.random() * 18;
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(2 * Math.random() - 1);
        sp[i * 3] = r * Math.sin(ph) * Math.cos(th);
        sp[i * 3 + 1] = r * Math.cos(ph) * 0.6;
        sp[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th) - 6;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
      const stars = new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({ size: 0.045, color: 0xbcd4ff, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      scene.add(stars);

      // ── interaction ─────────────────────────────────────
      const pointer = new THREE.Vector2(0, 0);
      const target = new THREE.Vector2(0, 0);
      const ndc = new THREE.Vector2(-9, -9);
      const ray = new THREE.Raycaster();
      let hovered = null;
      let spin = 0;
      let spinVel = 0;
      let dragging = false;
      let lastX = 0;
      let dragDist = 0;

      const onMove = (e) => {
        const r = host.getBoundingClientRect();
        target.set(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2);
        ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        if (dragging) {
          const dx = e.clientX - lastX;
          lastX = e.clientX;
          dragDist += Math.abs(dx);
          spinVel = dx * 0.004;
        }
      };
      const onWinMove = (e) => {
        // gentle parallax even when the pointer is outside the canvas
        target.set((e.clientX / window.innerWidth - 0.5) * 2, (e.clientY / window.innerHeight - 0.5) * 2);
      };
      const onLeave = () => {
        ndc.set(-9, -9);
        dragging = false;
      };
      const onDown = (e) => {
        dragging = true;
        lastX = e.clientX;
        dragDist = 0;
      };
      const onUp = () => {
        if (dragging && dragDist < 6 && hovered) cbRef.current.onSelect?.(hovered.userData.key);
        dragging = false;
      };

      host.addEventListener('pointermove', onMove);
      host.addEventListener('pointerleave', onLeave);
      host.addEventListener('pointerdown', onDown);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointermove', onWinMove, { passive: true });

      // on wide layouts the canvas spans the hero; push the world to the right
      const placeWorld = () => {
        const halfW = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camBase.z * camera.aspect;
        world.position.x = w >= 960 ? halfW * 0.46 : 0;
      };
      const onResize = () => {
        ({ w, h } = size());
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        placeWorld();
      };
      placeWorld();
      const ro = new ResizeObserver(onResize);
      ro.observe(host);

      // ── loop ────────────────────────────────────────────
      const clock = new THREE.Clock();
      let frontIndex = -1;
      let frame = 0;
      let visible = true;
      const tmp = new THREE.Vector3();

      const render = () => {
        const t = clock.getElapsedTime();
        pointer.lerp(target, 0.06);

        // camera parallax
        camera.position.x = camBase.x + pointer.x * 1.3;
        camera.position.y = camBase.y - pointer.y * 0.8;
        camera.lookAt(world.position.x * 0.15, 0.1, 0);

        // carousel spin: auto + drag inertia
        spinVel *= 0.94;
        spin += (reduced ? 0 : 0.0016) + spinVel;

        world.rotation.x = pointer.y * 0.12;
        world.rotation.z = -pointer.x * 0.05;

        core.rotation.y = t * 0.25;
        core.rotation.x = t * 0.12;
        heart.rotation.y = -t * 0.8;
        heart.rotation.z = t * 0.5;
        const pulse = 1 + Math.sin(t * 2.2) * 0.08;
        heart.scale.setScalar(pulse);
        heartGlow.material.opacity = 0.45 + Math.sin(t * 2.2) * 0.12;

        rings.forEach(({ g, dot, dot2, d }, i) => {
          const a = t * d.speed + i * 2;
          dot.position.set(Math.cos(a) * d.r, Math.sin(a) * d.r, 0);
          dot2.position.copy(dot.position);
          g.rotation.z += 0.0008 * (i + 1);
        });

        // hover detection
        ray.setFromCamera(ndc, camera);
        const hits = ray.intersectObjects(panels.flatMap((p) => p.children.filter((c) => c.isMesh)), false);
        const hit = hits.length ? hits[0].object.userData.holder : null;
        if (hit !== hovered) {
          hovered = hit;
          host.style.cursor = hovered ? 'pointer' : dragging ? 'grabbing' : 'grab';
        }

        // place panels on the orbit, facing the camera, closest one brightest
        let bestZ = -Infinity;
        let best = 0;
        panels.forEach((p) => {
          const u = p.userData;
          const a = u.angle + spin;
          const bob = Math.sin(t * 0.9 + u.i * 1.7) * 0.18;
          p.position.set(
            Math.sin(a) * RADIUS * XF,
            bob - Math.cos(a) * 0.95 + (u.i % 2 ? 0.55 : -0.55) * Math.abs(Math.sin(a)),
            Math.cos(a) * RADIUS * 0.62
          );
          p.lookAt(tmp.set(camera.position.x * 0.6, p.position.y, camera.position.z));
          u.hover += ((p === hovered ? 1 : 0) - u.hover) * 0.12;
          const depth = (p.position.z / (RADIUS * 0.62) + 1) / 2; // 0 back … 1 front
          p.scale.setScalar((0.62 + depth * 0.45) * (1 + u.hover * 0.12));
          p.position.z += u.hover * 0.6;
          p.children.forEach((c) => {
            if (c.material && c !== u.halo) {
              c.material.opacity = 0.16 + depth * 0.81;
            }
          });
          u.halo.material.opacity = depth * 0.22 + u.hover * 0.3;
          if (p.position.z > bestZ) {
            bestZ = p.position.z;
            best = u.i;
          }
        });
        links.forEach(({ line, pulse, p }, li) => {
          const arr = line.geometry.attributes.position;
          arr.setXYZ(1, p.position.x, p.position.y, p.position.z - 0.05);
          arr.needsUpdate = true;
          const depth = (p.position.z / (RADIUS * 0.62) + 1) / 2;
          line.material.opacity = 0.08 + depth * 0.4 + p.userData.hover * 0.3;
          const f = (t * 0.35 + li / links.length) % 1;
          pulse.position.set(p.position.x * f, p.position.y * f, p.position.z * f);
          pulse.material.opacity = Math.sin(f * Math.PI) * (0.4 + depth * 0.6);
        });

        if (best !== frontIndex) {
          frontIndex = best;
          cbRef.current.onFront?.(best);
        }

        stars.rotation.y = t * 0.01 + pointer.x * 0.05;
        keyBlue.position.x = -5 + pointer.x * 2;
        keyOrange.position.y = -2 - pointer.y * 2;

        renderer.render(scene, camera);
      };

      const loop = () => {
        frame = requestAnimationFrame(loop);
        if (visible && !document.hidden) render();
      };

      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
      });
      io.observe(host);

      host.style.cursor = 'grab';
      if (reduced) render();
      else loop();
      requestAnimationFrame(() => host.classList.add('is-ready'));

      cleanup = () => {
        cancelAnimationFrame(frame);
        io.disconnect();
        ro.disconnect();
        host.removeEventListener('pointermove', onMove);
        host.removeEventListener('pointerleave', onLeave);
        host.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointermove', onWinMove);
        scene.traverse((o) => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) {
            if (o.material.map) o.material.map.dispose();
            o.material.dispose();
          }
        });
        glowTex.dispose();
        env.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    })().catch(() => {});

    return () => {
      disposed = true;
      cleanup();
    };
    // screens are static for the page lifetime
  }, []);

  return <div ref={hostRef} className={className} aria-hidden="true" />;
}
