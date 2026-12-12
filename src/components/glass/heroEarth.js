/**
 * Night-time Earth for the home hero: real city lights (NASA Black Marble 2016),
 * dark blue land and sea, drifting clouds and a thin blue atmosphere.
 * Textures are built by scripts/earth/pack.py.
 */
const DIR = '/images/earth';
const DEG = Math.PI / 180;
const START_LON = 105; // longitude facing the viewer at first; India and Sri Lanka pass the centre seconds later
const SPIN = 0.1; // radians per second, west to east

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vP;
  void main() {
    vUv = uv;
    vN = normalize(normalMatrix * normal);
    vec4 p = modelViewMatrix * vec4(position, 1.0);
    vP = p.xyz;
    gl_Position = projectionMatrix * p;
  }
`;

const surfaceShader = /* glsl */ `
  uniform sampler2D uLights;
  uniform sampler2D uSurface;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vP;
  void main() {
    vec3 n = normalize(vN);
    float facing = max(dot(n, normalize(-vP)), 0.0);
    vec3 s = texture2D(uSurface, vUv).rgb;
    float city = texture2D(uLights, vUv).r;
    float cloud = texture2D(uSurface, vUv + vec2(uTime * 0.0012, 0.0)).g;

    // moonlight from the upper left
    float moon = smoothstep(-0.15, 1.05, dot(n, normalize(vec3(-0.85, 0.45, 0.25))));
    vec3 sea = mix(vec3(0.0015, 0.005, 0.018), vec3(0.010, 0.050, 0.140), moon);
    vec3 land = mix(vec3(0.007, 0.015, 0.036), vec3(0.040, 0.110, 0.230), moon);
    vec3 col = mix(sea, land, smoothstep(0.02, 0.55, s.r));
    col += vec3(0.16, 0.32, 0.55) * cloud * (0.035 + 0.42 * moon);

    // city lights, slightly dimmed under cloud
    float veil = 1.0 - cloud * 0.55;
    float edge = smoothstep(0.0, 0.35, facing);
    col += vec3(1.0, 0.34, 0.04) * s.b * 0.6 * veil * edge;
    col += mix(vec3(1.0, 0.46, 0.06), vec3(1.0, 0.74, 0.30), city) * pow(city, 1.05) * 4.2 * veil * edge;

    // atmosphere on the limb
    float rim = 1.0 - facing;
    col += vec3(0.05, 0.22, 0.62) * pow(rim, 3.2) * 0.6;
    col += vec3(0.25, 0.62, 1.0) * pow(rim, 10.0) * 1.5;

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// soft halo: brightest at the planet's edge, fading to nothing at the shell's edge
const haloShader = /* glsl */ `
  uniform float uInner;
  varying vec3 vN;
  varying vec3 vP;
  void main() {
    float f = abs(dot(normalize(vN), normalize(-vP)));
    float a = clamp(f / uInner, 0.0, 1.0);
    // alpha follows the glow, so the canvas stays see-through around the planet
    gl_FragColor = vec4(0.30, 0.62, 1.0, pow(a, 3.5) * 0.42 + pow(a, 16.0) * 0.4);
    #include <colorspace_fragment>
  }
`;

export function createEarth(THREE, { radius, small }) {
  const group = new THREE.Group();
  group.rotation.set(8 * DEG, 0, -14 * DEG); // slight tilt of the axis
  group.visible = false; // shown once the textures are in

  const uniforms = { uLights: { value: null }, uSurface: { value: null }, uTime: { value: 0 } };
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 96, 64),
    new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader: surfaceShader })
  );
  const shell = 1.16;
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(radius * shell, 64, 48),
    new THREE.ShaderMaterial({
      uniforms: { uInner: { value: Math.sqrt(1 - 1 / (shell * shell)) } },
      vertexShader,
      fragmentShader: haloShader,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
  );
  group.add(globe, halo);

  const textures = [];
  let disposed = false;

  const load = async () => {
    const loader = new THREE.TextureLoader();
    const files = [small ? 'lights-m' : 'lights', 'surface'];
    const loaded = await Promise.all(files.map((f) => loader.loadAsync(`${DIR}/${f}.webp`)));
    if (disposed) {
      loaded.forEach((t) => t.dispose());
      return;
    }
    loaded.forEach((t) => {
      t.wrapS = THREE.RepeatWrapping;
      t.anisotropy = 8;
      textures.push(t);
    });
    [uniforms.uLights.value, uniforms.uSurface.value] = loaded;
    group.visible = true;
  };

  return {
    group,
    load: () => load().catch(() => {}),
    update(t) {
      uniforms.uTime.value = t;
      globe.rotation.y = (-90 - START_LON) * DEG + t * SPIN;
    },
    dispose() {
      disposed = true;
      textures.forEach((t) => t.dispose());
    },
  };
}
