import { useEffect, useRef } from 'react';

/** Decorative WebGL scene; all product content remains normal, accessible HTML. */
export default function MintGlassBackground({ enabled, variant = 'mint' }) {
  const host = useRef(null);
  const enabledRef = useRef(enabled);
  const redraw = useRef(() => {});
  useEffect(() => { enabledRef.current = enabled; redraw.current(); }, [enabled]);
  useEffect(() => {
    let cancelled = false;
    let cleanup = () => {};
    async function setup() {
      try {
        const THREE = await import('three');
        const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
        if (cancelled || !host.current) return;
        const preference = matchMedia('(prefers-reduced-motion: reduce)');
        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
        renderer.setClearColor(0xffffff, 0);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        host.current.appendChild(renderer.domElement);
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, .1, 60);
        camera.position.z = 16;
        const pmrem = new THREE.PMREMGenerator(renderer);
        const room = new RoomEnvironment();
        const environment = pmrem.fromScene(room, .04);
        scene.environment = environment.texture;
        room.dispose();
        pmrem.dispose();
        scene.add(new THREE.AmbientLight(0xffffff, .8));
        const key = new THREE.DirectionalLight(0xffffff, 2.1);
        key.position.set(-4, 6, 8);
        scene.add(key);
        const group = new THREE.Group();
        scene.add(group);
        // Broad, open mint ribbons replace all spheres and circular rings.
        const objects = [];
        const ribbons = [
          { color: variant === 'resto' ? 0x1f6b67 : variant === 'lms' ? 0xe7bd54 : variant === 'one' ? 0x8186ed : variant === 'warm' ? 0xe6a270 : 0x3acf92, radius: 1.32, points: [[-10,8,-3],[-9,3,-2],[-7,-1,-2],[-4,-3,-3],[-1,-1,-4],[-.4,4,-4],[-1,9,-4]] },
          { color: variant === 'resto' ? 0xddb34a : variant === 'lms' ? 0x8caade : variant === 'one' ? 0x90c5f4 : variant === 'warm' ? 0xf3c6a0 : 0x62e4ae, radius: 1.65, points: [[3,10,-4],[2.6,5,-3],[4.9,2,-3],[4.5,-1,-2],[4,-5,-3],[7,-9,-3]] },
        ];
        ribbons.forEach(({ color, radius, points }, index) => {
          const path = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)));
          const geometry = new THREE.TubeGeometry(path, 160, radius, 24, false);
          const material = new THREE.MeshPhysicalMaterial({
            color, metalness: .02, roughness: .32, transmission: .08,
            thickness: 1.5, ior: 1.3, clearcoat: .55,
            transparent: true, opacity: .86, envMapIntensity: .85,
          });
          const mesh = new THREE.Mesh(geometry, material);
          group.add(mesh);
          objects.push({ mesh, y: 0, z: 0, phase: index * 1.8 });
        });
        const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
        let frame = 0;
        let previousTime = 0;
        let elapsed = 0;
        let contextLost = false;
        const active = () => enabledRef.current && !preference.matches && !document.hidden && !contextLost;
        function draw(time = 0) {
          frame = 0;
          const moving = active();
          const delta = previousTime ? Math.min((time - previousTime) / 1000, .05) : 0;
          previousTime = time;
          if (moving) elapsed += delta;
          pointer.x += ((moving ? pointer.targetX : 0) - pointer.x) * .045;
          pointer.y += ((moving ? pointer.targetY : 0) - pointer.y) * .045;
          group.rotation.y = pointer.x * .075;
          group.rotation.x = pointer.y * .055;
          group.position.x = pointer.x * .6;
          group.position.y = -pointer.y * .4;
          objects.forEach(({ mesh, y, z, phase }) => {
            mesh.position.y = y + (moving ? Math.sin(elapsed * .32 + phase) * .17 : 0);
            mesh.position.z = z + pointer.x * Math.sin(phase) * .5;
            mesh.rotation.z = Math.sin(elapsed * .12 + phase) * .025;
          });
          renderer.render(scene, camera);
          if (moving) frame = requestAnimationFrame(draw);
        }
        function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
        function pointerMove(event) {
          if (event.pointerType === 'touch') return;
          pointer.targetX = (event.clientX / innerWidth - .5) * 2;
          pointer.targetY = (event.clientY / innerHeight - .5) * 2;
          if (active()) schedule();
        }
        function resetPointer() { pointer.targetX = 0; pointer.targetY = 0; }
        function resize() {
          camera.aspect = innerWidth / innerHeight;
          camera.updateProjectionMatrix();
          camera.position.z = innerWidth < 700 ? 21 : 16;
          renderer.setSize(innerWidth, innerHeight);
          schedule();
        }
        function visibility() { previousTime = 0; schedule(); }
        function lost(event) { event.preventDefault(); contextLost = true; cancelAnimationFrame(frame); frame = 0; host.current?.setAttribute('data-webgl', 'unavailable'); }
        redraw.current = schedule;
        window.addEventListener('pointermove', pointerMove, { passive: true });
        document.addEventListener('pointerleave', resetPointer);
        window.addEventListener('resize', resize);
        document.addEventListener('visibilitychange', visibility);
        preference.addEventListener('change', visibility);
        renderer.domElement.addEventListener('webglcontextlost', lost);
        host.current.dataset.webgl = 'ready';
        resize();
        cleanup = () => {
          redraw.current = () => {};
          cancelAnimationFrame(frame);
          window.removeEventListener('pointermove', pointerMove);
          document.removeEventListener('pointerleave', resetPointer);
          window.removeEventListener('resize', resize);
          document.removeEventListener('visibilitychange', visibility);
          preference.removeEventListener('change', visibility);
          renderer.domElement.removeEventListener('webglcontextlost', lost);
          objects.forEach(({ mesh }) => mesh.geometry.dispose());
          objects.forEach(({ mesh }) => mesh.material.dispose());
          environment.dispose();
          renderer.dispose();
          renderer.domElement.remove();
        };
      } catch {
        // A static mint backdrop remains if WebGL or the optional chunk fails.
        if (host.current) host.current.dataset.webgl = 'unavailable';
      }
    }
    setup();
    return () => { cancelled = true; cleanup(); };
  }, [variant]);
  return <div ref={host} data-glass-background aria-hidden="true" />;
}
