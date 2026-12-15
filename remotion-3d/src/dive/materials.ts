import * as THREE from "three";

/** X-ray hologram skin: fresnel rim + faint scanlines. Pelvis region is dimmed for modesty. */
export const makeHoloMaterial = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
    uniforms: {
      uColor: { value: new THREE.Color("#4fd8ff") },
      uOpacity: { value: 1 },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying vec3 vLocal;
      void main(){
        vLocal = position;
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        vV = -mv.xyz; vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uOpacity; uniform float uTime;
      varying vec3 vN; varying vec3 vV; varying vec3 vLocal;
      void main(){
        float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
        float rim = pow(f, 2.4);
        float scan = 0.5 + 0.5*sin(vLocal.y*520.0 - uTime*3.0);
        float a = rim*0.85 + 0.035 + scan*0.02;
        // modesty: soften the pelvis front
        float pel = smoothstep(0.74,0.80,vLocal.y)*(1.0-smoothstep(0.96,1.02,vLocal.y))*(1.0-smoothstep(0.10,0.16,abs(vLocal.x)));
        a *= 1.0 - 0.8*pel;
        vec3 col = uColor*(0.55 + rim*1.6);
        gl_FragColor = vec4(col*a*uOpacity, a*uOpacity);
      }`,
  });

/** Pulsing blood-flow points along arteries. */
export const makeFlowMaterial = (color: string, size: number) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uTime: { value: 0 },
      uFlow: { value: 1 },
      uSize: { value: size },
      uOpacity: { value: 1 },
      uScale: { value: 1000 },
    },
    vertexShader: /* glsl */ `
      attribute float aSeed; uniform float uTime; uniform float uFlow; uniform float uSize; uniform float uScale;
      varying float vB;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        float wave = 0.5 + 0.5*sin(aSeed*6.283 + position.y*60.0 - uTime*9.0*uFlow);
        vB = mix(0.25, 1.0, pow(wave, 3.0)) * uFlow;
        gl_PointSize = uSize * uScale / -mv.z * (0.6 + 0.6*wave);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uOpacity; varying float vB;
      void main(){
        vec2 d = gl_PointCoord - 0.5; float r = length(d);
        float a = smoothstep(0.5, 0.0, r);
        gl_FragColor = vec4(uColor * vB * a * uOpacity, a * vB * uOpacity);
      }`,
  });

/** Underside of the water surface: bright, rippling, with moving caustics. */
export const makeWaterSurfaceMaterial = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uSplash: { value: 0 }, uCenter: { value: new THREE.Vector2(0, 1.6) }, uOpacity: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec2 vP; uniform float uTime; uniform float uSplash; uniform vec2 uCenter;
      void main(){
        vec3 p = position;
        vec4 w = modelMatrix * vec4(p,1.0);
        vP = w.xz;
        float d = distance(w.xz, uCenter);
        float ripple = sin(d*40.0 - uTime*12.0) * exp(-d*4.0) * uSplash * 0.02;
        float swell = sin(w.x*3.0 + uTime*1.3)*0.006 + sin(w.z*4.0 - uTime*1.1)*0.005;
        w.y += ripple + swell;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vP; uniform float uTime; uniform float uSplash; uniform vec2 uCenter; uniform float uOpacity;
      float caust(vec2 p){
        float c = 0.0;
        for(int i=0;i<3;i++){
          float fi = float(i);
          p += vec2(sin(p.y*1.7 + uTime*0.8 + fi), cos(p.x*1.3 - uTime*0.7 + fi*1.7))*0.45;
          c += abs(sin(p.x*2.1 + p.y*1.9));
        }
        return pow(1.0 - c/3.0, 3.0);
      }
      void main(){
        float c = caust(vP*6.0);
        float d = distance(vP, uCenter);
        float foam = uSplash * smoothstep(0.35, 0.0, d) * (0.6 + 0.4*sin(d*90.0 - uTime*20.0));
        float edge = exp(-length(vP - uCenter)*0.35);
        vec3 col = mix(vec3(0.05,0.35,0.55), vec3(0.75,0.95,1.0), c*0.8 + foam);
        float a = (0.22 + c*0.45 + foam) * edge * uOpacity;
        gl_FragColor = vec4(col, a);
      }`,
  });

/** Large backdrop sphere: navy studio or deep-water gradient. */
export const makeBackdropMaterial = () =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: new THREE.Color("#0b1f3f") },
      uBottom: { value: new THREE.Color("#02050d") },
      uGlow: { value: new THREE.Color("#0e3a66") },
    },
    vertexShader: /* glsl */ `varying vec3 vW; void main(){ vW = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTop; uniform vec3 uBottom; uniform vec3 uGlow; varying vec3 vW;
      void main(){
        float h = vW.y*0.5+0.5;
        vec3 c = mix(uBottom, uTop, smoothstep(0.2, 0.9, h));
        c += uGlow * pow(max(0.0, 1.0 - abs(vW.y-0.15)*2.2), 3.0) * 0.6;
        gl_FragColor = vec4(c,1.0);
      }`,
  });

/** Shrinks vessel walls along their normals ("vasoconstriction"). */
export const addSqueeze = (m: THREE.MeshPhysicalMaterial) => {
  const u = { value: 0 };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uSqueeze = u;
    sh.vertexShader = "uniform float uSqueeze;\n" + sh.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\n transformed -= normal * uSqueeze;",
    );
  };
  m.customProgramCacheKey = () => "squeeze";
  return u;
};

/** Red blood cell: biconcave disc (Evans–Fung profile), radius 1. */
export const makeRbcGeometry = () => {
  const pts: THREE.Vector2[] = [];
  const h = (x: number) => 0.5 * Math.sqrt(Math.max(0, 1 - x * x)) * (0.207 + 2.0 * x * x - 1.12 * x ** 4);
  const N = 24;
  for (let i = 0; i <= N; i++) {
    const x = Math.sin((i / N) * Math.PI * 0.5);
    pts.push(new THREE.Vector2(Math.max(0.0001, x), h(x) + (i === N ? 0 : 0)));
  }
  for (let i = N - 1; i >= 0; i--) {
    const x = Math.sin((i / N) * Math.PI * 0.5);
    pts.push(new THREE.Vector2(Math.max(0.0001, x), -h(x)));
  }
  const g = new THREE.LatheGeometry(pts, 40);
  g.computeVertexNormals();
  return g;
};
