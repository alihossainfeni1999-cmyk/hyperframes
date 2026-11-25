import * as THREE from 'three';

// Fresnel "hologram" material with a vertical reveal scan.
export const makeHolo = (color: string, opacity = 1, power = 2.2) =>
  new THREE.ShaderMaterial({
    uniforms: {
      uColor: {value: new THREE.Color(color)},
      uOpacity: {value: opacity},
      uPower: {value: power},
      uReveal: {value: 10},
      uBoost: {value: 0},
    },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying float vY;
      void main(){
        vec4 wp = modelMatrix * vec4(position,1.0);
        vY = wp.y;
        vec4 mv = viewMatrix * wp;
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uOpacity; uniform float uPower; uniform float uReveal; uniform float uBoost;
      varying vec3 vN; varying vec3 vV; varying float vY;
      void main(){
        if (vY > uReveal) discard;
        float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uPower);
        float scan = smoothstep(0.06, 0.0, abs(vY - uReveal)) * step(uReveal, 5.0);
        vec3 c = uColor * (0.35 + 1.7 * f + uBoost) + vec3(1.0) * scan;
        float a = (0.10 + f * 0.9 + uBoost * 0.4 + scan) * uOpacity;
        gl_FragColor = vec4(c, a);
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

// Flowing pulse along a tube (uses uv.x along the curve).
export const makeFlow = (color: string, opacity = 1) =>
  new THREE.ShaderMaterial({
    uniforms: {
      uColor: {value: new THREE.Color(color)},
      uColor2: {value: new THREE.Color('#ffd34d')},
      uMix: {value: 0},
      uTime: {value: 0},
      uOpacity: {value: opacity},
      uReveal: {value: 10},
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying float vY;
      void main(){ vUv = uv; vec4 wp = modelMatrix*vec4(position,1.0); vY = wp.y; gl_Position = projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform vec3 uColor2; uniform float uMix; uniform float uTime; uniform float uOpacity; uniform float uReveal;
      varying vec2 vUv; varying float vY;
      void main(){
        if (vY > uReveal) discard;
        float d = fract(vUv.x * 6.0 - uTime);
        float pulse = smoothstep(0.0, 0.08, d) * smoothstep(0.35, 0.08, d);
        vec3 c = mix(uColor, uColor2, uMix);
        gl_FragColor = vec4(c * (0.6 + 1.8 * pulse), (0.18 + 0.9 * pulse) * uOpacity);
      }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

export const setReveal = (mats: THREE.ShaderMaterial[], y: number) => {
  for (const m of mats) m.uniforms.uReveal.value = y;
};
