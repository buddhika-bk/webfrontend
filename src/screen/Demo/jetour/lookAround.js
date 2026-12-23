import { Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, SphereGeometry, SRGBColorSpace, TextureLoader, WebGLRenderer } from 'three';

/* Stand between the T1's front seats and look anywhere. Draws only when the view changes. */
export function createLook(canvas, { src, still, onReady, onError, onTurn }) {
  const r = new WebGLRenderer({ canvas, antialias: false }); r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new Scene(); const cam = new PerspectiveCamera(70, 1, 0.1, 20);
  const geo = new SphereGeometry(5, 96, 64); geo.scale(-1, 1, 1); const mat = new MeshBasicMaterial(); scene.add(new Mesh(geo, mat));
  let lon = 0; let lat = -10; let to = null; let raf = 0; let dead = false; let ok = false;
  const near = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
  const paint = () => {
    raf = 0; if (dead || !ok) return;
    if (to) { const a = to.lon - lon; const b = to.lat - lat; if (still || Math.abs(a) + Math.abs(b) < 0.1) { lon = to.lon; lat = to.lat; to = null; } else { lon += a * 0.09; lat += b * 0.09; } }
    const t = (lon * Math.PI) / 180; const p = (lat * Math.PI) / 180; cam.lookAt(-Math.cos(p) * Math.cos(t), Math.sin(p), -Math.cos(p) * Math.sin(t));
    r.render(scene, cam); onTurn?.(near(lon), lat); if (to) ask();
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(paint); };
  new TextureLoader().load(src, (tex) => {
    if (dead) { tex.dispose(); return; }
    tex.colorSpace = SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = 1006; tex.anisotropy = 4; mat.map = tex; mat.needsUpdate = true; ok = true; paint(); onReady?.();
  }, undefined, () => !dead && onError?.());
  const resize = () => { const w = canvas.clientWidth; const h = canvas.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.fov = w > h ? 64 : 82; cam.updateProjectionMatrix(); ask(); };
  resize();
  return {
    resize,
    drag(dx, dy) { to = null; const k = cam.fov / canvas.clientHeight; lon -= dx * k; lat = Math.max(-62, Math.min(70, lat + dy * k)); ask(); },
    look(a, b) { to = { lon: lon + near(a - lon), lat: b }; ask(); },
    dispose() { dead = true; cancelAnimationFrame(raf); mat.map?.dispose(); mat.dispose(); geo.dispose(); r.dispose(); },
  };
}
