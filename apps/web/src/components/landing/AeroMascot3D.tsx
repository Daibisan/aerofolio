import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface AquaGelOptions {
  rimColor?: number;
  midColor?: number;
  coreColor?: number;
  glossStrength?: number;
  glossCenterY?: number;
}

function createAquaGelMaterial(options: AquaGelOptions = {}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uRimColor: { value: new THREE.Color(options.rimColor ?? 0x0022c4) },
      uMidColor: { value: new THREE.Color(options.midColor ?? 0x1e90ff) },
      uCoreColor: { value: new THREE.Color(options.coreColor ?? 0x4df7ff) },
      uGlossStrength: { value: options.glossStrength ?? 0.92 },
      uGlossCenterY: { value: options.glossCenterY ?? 0.62 },
    },
    vertexShader: `
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uRimColor;
      uniform vec3 uMidColor;
      uniform vec3 uCoreColor;
      uniform float uGlossStrength;
      uniform float uGlossCenterY;

      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;

      void main() {
        vec3 N = normalize(vNormalView);
        vec3 V = normalize(vViewDir);
        float ndotv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 2.3);

        float bottomGlow = smoothstep(0.65, -0.85, N.y) * pow(ndotv, 1.15);
        vec3 baseCol = mix(uMidColor, uCoreColor, bottomGlow * 0.92);
        vec3 col = mix(baseCol, uRimColor, smoothstep(0.18, 0.92, fresnel));

        vec3 glossDir = normalize(vec3(-0.12, uGlossCenterY, 0.78));
        float specAlignment = dot(N, glossDir);
        float domeMask = smoothstep(0.74, 0.86, specAlignment);
        float domeGradient = smoothstep(0.72, 0.98, specAlignment);
        col = mix(col, vec3(1.0), domeMask * domeGradient * uGlossStrength);

        float bottomRim = smoothstep(-0.72, -0.96, N.y) * smoothstep(0.15, 0.65, ndotv);
        col = mix(col, vec3(0.78, 0.98, 1.0), bottomRim * 0.45);

        gl_FragColor = vec4(col, 0.96);
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
  });
}

export function AeroMascot3D() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      36,
      (container.clientWidth || 400) / (container.clientHeight || 400),
      0.1,
      100
    );
    camera.position.set(0, 0.1, 7.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(container.clientWidth || 400, container.clientHeight || 400);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    const outlineMat = new THREE.MeshBasicMaterial({
      color: 0x0022c4,
      side: THREE.BackSide,
    });
    materials.push(outlineMat);

    const attachOutline = (
      geometry: THREE.BufferGeometry,
      sx = 1.045,
      sy = 1.04,
      sz = 1.045
    ) => {
      const outlineMesh = new THREE.Mesh(geometry, outlineMat);
      outlineMesh.scale.set(sx, sy, sz);
      return outlineMesh;
    };

    const mascotGroup = new THREE.Group();
    scene.add(mascotGroup);

    // 1. Kepala Bulat Mengilap
    const headGeo = new THREE.SphereGeometry(0.84, 64, 64);
    const headMat = createAquaGelMaterial({ glossCenterY: 0.64, glossStrength: 0.95 });
    geometries.push(headGeo);
    materials.push(headMat);
    const headMesh = new THREE.Mesh(headGeo, headMat);
    headMesh.position.set(0, 1.16, 0.04);
    headMesh.add(attachOutline(headGeo, 1.048, 1.048, 1.048));
    mascotGroup.add(headMesh);

    // 2. Badan Kubah Mulus
    const torsoCurve = new THREE.SplineCurve([
      new THREE.Vector2(0.0, -1.52),
      new THREE.Vector2(0.72, -1.49),
      new THREE.Vector2(1.06, -1.36),
      new THREE.Vector2(1.12, -0.95),
      new THREE.Vector2(1.02, -0.35),
      new THREE.Vector2(0.78, 0.14),
      new THREE.Vector2(0.42, 0.34),
      new THREE.Vector2(0.0, 0.38),
    ]);
    const torsoGeo = new THREE.LatheGeometry(torsoCurve.getPoints(48), 64);
    const torsoMat = createAquaGelMaterial({ glossCenterY: 0.58, glossStrength: 0.9 });
    geometries.push(torsoGeo);
    materials.push(torsoMat);
    const torsoMesh = new THREE.Mesh(torsoGeo, torsoMat);
    torsoMesh.scale.set(1.06, 1.0, 0.78);
    torsoMesh.position.set(0, -0.14, 0.02);
    torsoMesh.add(attachOutline(torsoGeo, 1.042, 1.032, 1.045));
    mascotGroup.add(torsoMesh);

    // 3. Lengan Samping Melengkung
    const armCurve = new THREE.SplineCurve([
      new THREE.Vector2(0.0, -0.82),
      new THREE.Vector2(0.24, -0.78),
      new THREE.Vector2(0.35, -0.52),
      new THREE.Vector2(0.36, -0.05),
      new THREE.Vector2(0.31, 0.42),
      new THREE.Vector2(0.18, 0.72),
      new THREE.Vector2(0.0, 0.8),
    ]);
    const armGeo = new THREE.LatheGeometry(armCurve.getPoints(40), 48);
    const armMat = createAquaGelMaterial({ glossCenterY: 0.6, glossStrength: 0.88 });
    geometries.push(armGeo);
    materials.push(armMat);

    const leftArm = new THREE.Mesh(armGeo, armMat);
    leftArm.scale.set(0.95, 1.05, 0.76);
    leftArm.position.set(-1.14, -0.72, -0.06);
    leftArm.rotation.z = -0.22;
    leftArm.add(attachOutline(armGeo, 1.07, 1.04, 1.07));
    mascotGroup.add(leftArm);

    const rightArm = new THREE.Mesh(armGeo, armMat);
    rightArm.scale.set(0.95, 1.05, 0.76);
    rightArm.position.set(1.14, -0.72, -0.06);
    rightArm.rotation.z = 0.22;
    rightArm.add(attachOutline(armGeo, 1.07, 1.04, 1.07));
    mascotGroup.add(rightArm);

    // 4. Gelembung Kaca Mengambang
    const bubbleGroup = new THREE.Group();
    scene.add(bubbleGroup);

    const aquaBubbleMat = createAquaGelMaterial({
      rimColor: 0x38bdf8,
      midColor: 0xbae6fd,
      coreColor: 0xffffff,
      glossCenterY: 0.65,
      glossStrength: 0.95,
    });
    const ecoBubbleMat = createAquaGelMaterial({
      rimColor: 0x1b7a2f,
      midColor: 0x34d399,
      coreColor: 0xbbf7d0,
      glossCenterY: 0.65,
      glossStrength: 0.9,
    });
    materials.push(aquaBubbleMat, ecoBubbleMat);

    const bubblesData = [
      { r: 0.22, pos: [-1.88, 1.25, 0.4] as const, mat: aquaBubbleMat, speed: 1.2, offset: 0 },
      { r: 0.15, pos: [1.92, 0.95, 0.35] as const, mat: ecoBubbleMat, speed: 1.5, offset: 1.4 },
      { r: 0.19, pos: [1.72, -1.25, 0.55] as const, mat: aquaBubbleMat, speed: 1.1, offset: 2.5 },
      { r: 0.13, pos: [-1.65, -1.35, 0.5] as const, mat: ecoBubbleMat, speed: 1.7, offset: 0.9 },
    ];

    const bubbleMeshes = bubblesData.map((b) => {
      const bGeo = new THREE.SphereGeometry(b.r, 28, 28);
      geometries.push(bGeo);
      const mesh = new THREE.Mesh(bGeo, b.mat);
      mesh.position.set(b.pos[0], b.pos[1], b.pos[2]);
      bubbleGroup.add(mesh);
      return { mesh, baseY: b.pos[1], speed: b.speed, offset: b.offset };
    });

    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = -0.18;
    let targetRotX = 0.04;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerUp = () => {
      isDragging = false;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const deltaX = e.clientX - prevX;
        const deltaY = e.clientY - prevY;
        targetRotY += deltaX * 0.012;
        targetRotX = Math.max(-0.45, Math.min(0.45, targetRotX + deltaY * 0.008));
        prevX = e.clientX;
        prevY = e.clientY;
      } else {
        const normX = (e.clientX / window.innerWidth) * 2 - 1;
        const normY = (e.clientY / window.innerHeight) * 2 - 1;
        targetRotY = -0.16 + normX * 0.24;
        targetRotX = 0.04 + normY * 0.12;
      }
    };
    const onResize = () => {
      if (!container.clientWidth || !container.clientHeight) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      mascotGroup.position.y = Math.sin(t * 1.7) * 0.14;
      mascotGroup.rotation.y += (targetRotY - mascotGroup.rotation.y) * 0.08;
      mascotGroup.rotation.x += (targetRotX - mascotGroup.rotation.x) * 0.08;

      bubbleMeshes.forEach((b) => {
        b.mesh.position.y = b.baseY + Math.sin(t * b.speed + b.offset) * 0.16;
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
      <div className="absolute w-72 h-72 sm:w-84 sm:h-84 rounded-full bg-gradient-to-tr from-[#38BDF8]/35 via-white/85 to-[#86EFAC]/35 blur-2xl pointer-events-none" />
      <div ref={containerRef} id="three-mascot-wrapper" title="Aero Buddy 3D" />
    </div>
  );
}