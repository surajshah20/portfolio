import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { THEME } from '../config';

const CY = THEME === 'cyan';

/**
 * A cricket-ground bowl of ~15k instanced seats. Five stands are the site's menu:
 * hover a stand to light it, pick it and the camera swoops to a seat's eye level
 * (the same move Aasan makes), then the page scrolls to that section.
 */

export interface Stand {
  id: string;
  label: string;
  color: string;
}

export const STANDS: Stand[] = [
  { id: 'work', label: 'Work', color: CY ? '#0d0f14' : '#19b6f0' },
  { id: 'about', label: 'About', color: '#ff2e93' },
  { id: 'stack', label: 'Stack', color: '#ffe14d' },
  { id: 'journey', label: 'Journey', color: '#eceef0' },
  { id: 'contact', label: 'Contact', color: '#ff2e93' }
];

const ROWS = 44;
const BLOCKS = 15;
const NAMED_AT = [1, 4, 7, 10, 13]; // block index for each stand
const R0 = 30, ROW_D = 0.92, RAKE = 0.58, PITCH_X = 1.18, SEAT_GAP = 0.86;
const BLOCK_ARC = (Math.PI * 2) / BLOCKS;
const AISLE = 0.035; // radians kept empty either side of a block

const BASE = new THREE.Color(CY ? '#0b6f97' : '#3a3f4b');
const BASE_HI = new THREE.Color(CY ? '#0e86b5' : '#5b6172');

export default function Stadium({ onPick }: { onPick: (id: string) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const api = useRef<{ pick: (i: number) => void; hover: (i: number) => void; reset: () => void } | null>(null);
  const [seatCount, setSeatCount] = useState(0);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const el = host.current!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, coarse ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(CY ? 0x19b6f0 : 0x0d0f14, 160, 330);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 400);

    scene.add(new THREE.HemisphereLight(0xffffff, CY ? 0x0b4a66 : 0x0d0f14, CY ? 1.4 : 1.1));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(40, 80, 30);
    scene.add(sun);

    // ---- pitch: oval outfield, 22-yard strip, boundary rope
    const field = new THREE.Mesh(
      new THREE.CircleGeometry(R0 - 2, 96),
      new THREE.MeshLambertMaterial({ color: CY ? 0x139fd4 : 0x141820 })
    );
    field.rotation.x = -Math.PI / 2;
    field.scale.set(PITCH_X, 1, 1);
    scene.add(field);
    const ringPts = (r: number) =>
      Array.from({ length: 129 }, (_, k) => {
        const a = (k / 128) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(a) * r * PITCH_X, 0.05, Math.sin(a) * r);
      });
    const lineMat = new THREE.LineBasicMaterial({ color: CY ? 0x0d0f14 : 0xeceef0, transparent: true, opacity: CY ? 0.5 : 0.35 });
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ringPts(R0 - 4)), lineMat));
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ringPts(11)), lineMat));
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 10), new THREE.MeshBasicMaterial({ color: 0xffe14d, transparent: true, opacity: 0.85 }));
    strip.rotation.x = -Math.PI / 2;
    strip.position.y = 0.06;
    scene.add(strip);

    // ---- seats
    type Seat = { x: number; y: number; z: number; a: number; block: number; row: number };
    const seats: Seat[] = [];
    for (let row = 0; row < ROWS; row++) {
      const r = R0 + row * ROW_D;
      const circ = Math.PI * 2 * r * ((PITCH_X + 1) / 2);
      const n = Math.floor(circ / SEAT_GAP);
      for (let s = 0; s < n; s++) {
        const a = (s / n) * Math.PI * 2;
        const block = Math.floor(a / BLOCK_ARC);
        const inBlock = a - block * BLOCK_ARC;
        if (inBlock < AISLE || inBlock > BLOCK_ARC - AISLE) continue;
        seats.push({ x: Math.cos(a) * r * PITCH_X, y: 1 + row * RAKE, z: Math.sin(a) * r, a, block, row });
      }
    }
    setSeatCount(seats.length);

    const seatGeo = new THREE.BoxGeometry(0.56, 0.4, 0.5);
    const seatMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const mesh = new THREE.InstancedMesh(seatGeo, seatMat, seats.length);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const blockSeats: number[][] = Array.from({ length: BLOCKS }, () => []);
    const baseColor: THREE.Color[] = [];
    seats.forEach((s, i) => {
      q.setFromAxisAngle(up, -s.a + Math.PI / 2);
      m4.compose(new THREE.Vector3(s.x, s.y, s.z), q, new THREE.Vector3(1, 1, 1));
      mesh.setMatrixAt(i, m4);
      const c = BASE.clone().lerp(BASE_HI, s.row / ROWS);
      baseColor.push(c);
      mesh.setColorAt(i, c);
      blockSeats[s.block].push(i);
    });
    mesh.instanceMatrix.needsUpdate = true;
    scene.add(mesh);

    // named stands get a faint permanent tint + invisible hit wedge for raycasting
    const standColor = STANDS.map(s => new THREE.Color(s.color));
    const tint = (standIdx: number, amount: number) => {
      const b = NAMED_AT[standIdx];
      for (const i of blockSeats[b]) {
        const row = seats[i].row;
        // halftone-ish falloff: front rows fully lit, back rows fade, alternating seats dimmer
        const k = amount * (0.55 + 0.45 * (1 - row / ROWS)) * ((i % 2) ? 0.8 : 1);
        mesh.setColorAt(i, baseColor[i].clone().lerp(standColor[standIdx], k));
      }
      mesh.instanceColor!.needsUpdate = true;
    };
    STANDS.forEach((_, k) => tint(k, 0.5));

    const hits: THREE.Mesh[] = [];
    const anchors: THREE.Vector3[] = [];
    const eyes: { pos: THREE.Vector3; look: THREE.Vector3 }[] = [];
    NAMED_AT.forEach((b, k) => {
      const a0 = b * BLOCK_ARC + AISLE, a1 = (b + 1) * BLOCK_ARC - AISLE;
      const ri = R0 - 0.5, ro = R0 + ROWS * ROW_D;
      const pts: THREE.Vector3[] = [];
      for (let t = 0; t <= 12; t++) { const a = a0 + (a1 - a0) * (t / 12); pts.push(new THREE.Vector3(Math.cos(a) * ri * PITCH_X, 1, Math.sin(a) * ri)); }
      for (let t = 12; t >= 0; t--) { const a = a0 + (a1 - a0) * (t / 12); pts.push(new THREE.Vector3(Math.cos(a) * ro * PITCH_X, 1 + ROWS * RAKE, Math.sin(a) * ro)); }
      // build a ribbon (triangle strip) from inner/outer edges
      const geo = new THREE.BufferGeometry();
      const pos: number[] = [];
      for (let t = 0; t < 12; t++) {
        const i0 = pts[t], i1 = pts[t + 1], o0 = pts[24 - t + 1], o1 = pts[24 - t];
        pos.push(...i0.toArray(), ...o0.toArray(), ...i1.toArray(), ...i1.toArray(), ...o0.toArray(), ...o1.toArray());
      }
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      const hit = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide }));
      hit.userData.stand = k;
      scene.add(hit);
      hits.push(hit);
      const am = (a0 + a1) / 2;
      anchors.push(new THREE.Vector3(Math.cos(am) * (ro + 3) * PITCH_X, 1 + ROWS * RAKE + 4, Math.sin(am) * (ro + 3)));
      const er = R0 + 14 * ROW_D;
      eyes.push({
        pos: new THREE.Vector3(Math.cos(am) * er * PITCH_X, 1 + 14 * RAKE + 1.3, Math.sin(am) * er),
        look: new THREE.Vector3(0, 0, 0)
      });
    });

    // ---- camera rig
    const rig = { angle: -0.6, radius: 196, height: 118, lookY: 10, mode: 'orbit' as 'orbit' | 'swoop' };
    const look = new THREE.Vector3(0, rig.lookY, 0);
    const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    let w = 1, h = 1;

    const placeOrbit = () => {
      camera.position.set(
        Math.cos(rig.angle) * rig.radius + mouse.sx * 8,
        rig.height + mouse.sy * 5,
        Math.sin(rig.angle) * rig.radius
      );
      look.set(0, rig.lookY, 0);
      camera.lookAt(look);
    };

    const resize = () => {
      w = el.clientWidth; h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // keep the whole bowl in frame on narrow screens
      camera.fov = w < 700 ? 40 : 34;
      // on wide screens push the bowl right so the copy has room on the left
      if (w > 900) camera.setViewOffset(w, h, -w * 0.21, -h * 0.07, w, h);
      else camera.clearViewOffset();
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    // ---- interaction
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let hovered = -1;
    const hover = (k: number) => {
      if (k === hovered) return;
      if (hovered >= 0) tint(hovered, 0.5);
      hovered = k;
      if (k >= 0) tint(k, 1);
      el.style.cursor = k >= 0 ? 'pointer' : '';
      labelRefs.current.forEach((b, i) => b?.classList.toggle('is-hot', i === k));
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      if (rig.mode !== 'orbit') return;
      ndc.set(mouse.x, mouse.y);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(hits, false)[0];
      hover(hit ? (hit.object.userData.stand as number) : -1);
    };

    let tl: gsap.core.Timeline | null = null;
    const pick = (k: number) => {
      hover(k);
      setActive(k);
      rig.mode = 'swoop';
      tl?.kill();
      const eye = eyes[k];
      const from = camera.position.clone();
      const lookFrom = look.clone();
      const prog = { t: 0 };
      // arc up and over, then settle at the seat looking at the strip
      const mid = from.clone().lerp(eye.pos, 0.5).setY(Math.max(from.y, eye.pos.y) + 18);
      const curve = new THREE.QuadraticBezierCurve3(from, mid, eye.pos);
      tl = gsap.timeline();
      tl.to(prog, {
        t: 1,
        duration: reduce ? 0.01 : 1.6,
        ease: 'power3.inOut',
        onUpdate: () => {
          camera.position.copy(curve.getPoint(prog.t));
          look.lerpVectors(lookFrom, eye.look, Math.min(1, prog.t * 1.3));
          camera.lookAt(look);
        }
      });
      tl.add(() => onPick(STANDS[k].id), reduce ? 0 : '+=0.35');
    };
    const reset = () => {
      if (rig.mode === 'orbit') return;
      tl?.kill();
      const from = camera.position.clone();
      const lookFrom = look.clone();
      const prog = { t: 0 };
      tl = gsap.timeline();
      tl.to(prog, {
        t: 1,
        duration: reduce ? 0.01 : 1.2,
        ease: 'power2.inOut',
        onUpdate: () => {
          const target = new THREE.Vector3(Math.cos(rig.angle) * rig.radius, rig.height, Math.sin(rig.angle) * rig.radius);
          camera.position.lerpVectors(from, target, prog.t);
          look.lerpVectors(lookFrom, new THREE.Vector3(0, rig.lookY, 0), prog.t);
          camera.lookAt(look);
        },
        onComplete: () => { rig.mode = 'orbit'; setActive(-1); hover(-1); }
      });
    };
    const onClick = () => { if (rig.mode === 'orbit' && hovered >= 0) pick(hovered); };
    api.current = { pick, hover, reset };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', () => { mouse.x = mouse.y = 0; if (rig.mode === 'orbit') hover(-1); });
    el.addEventListener('click', onClick);

    // when the hero comes back into view after a swoop, fly back out
    let visible = true;
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (en.intersectionRatio > 0.85) reset();
    }, { threshold: [0, 0.85] });
    io.observe(el);

    // ---- loop
    const v = new THREE.Vector3();
    let raf = 0, last = performance.now();
    const intro = { r: reduce ? rig.radius : 260, h: reduce ? rig.height : 190 };
    const restR = rig.radius, restH = rig.height;
    if (!reduce) gsap.to(intro, { r: restR, h: restH, duration: 2.6, ease: 'power3.out' });
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      if (rig.mode === 'orbit') {
        if (!reduce) rig.angle += dt * 0.035;
        rig.radius = intro.r; rig.height = intro.h;
        mouse.sx += (mouse.x - mouse.sx) * 0.05;
        mouse.sy += (mouse.y - mouse.sy) * 0.05;
        placeOrbit();
      }
      renderer.render(scene, camera);
      // project stand labels
      anchors.forEach((p, k) => {
        const b = labelRefs.current[k];
        if (!b) return;
        v.copy(p).project(camera);
        const behind = v.z > 1;
        const lx = Math.min(w - 56, Math.max(56, ((v.x + 1) / 2) * w));
        const ly = Math.min(h - 8, Math.max(64, ((1 - v.y) / 2) * h));
        b.style.transform = `translate(-50%,-100%) translate(${lx}px, ${ly}px)`;
        b.style.opacity = behind || rig.mode !== 'orbit' ? '0' : '1';
        b.tabIndex = behind || rig.mode !== 'orbit' ? -1 : 0;
      });
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      tl?.kill();
      ro.disconnect();
      io.disconnect();
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('click', onClick);
      seatGeo.dispose(); seatMat.dispose(); mesh.dispose();
      scene.traverse(o => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | undefined;
        mat?.dispose?.();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [onPick]);

  return (
    <div ref={host} className="stadium" role="group" aria-label="Interactive stadium. Each stand is a section of this site.">
      <div className="stand-labels">
        {STANDS.map((s, k) => (
          <button
            key={s.id}
            ref={el => { labelRefs.current[k] = el; }}
            className="stand-label"
            style={{ ['--sc' as string]: s.color }}
            onPointerEnter={() => api.current?.hover(k)}
            onPointerLeave={() => api.current?.hover(-1)}
            onFocus={() => api.current?.hover(k)}
            onClick={e => { e.stopPropagation(); api.current?.pick(k); }}
          >
            <span className="stand-dot" />
            {s.label}
          </button>
        ))}
      </div>
      <p className={`stadium-note ${active >= 0 ? 'is-hidden' : ''}`}>
        Pick a stand to go there. <span className="mono">{seatCount.toLocaleString('en-US')}</span> seats, one draw call.
      </p>
    </div>
  );
}
