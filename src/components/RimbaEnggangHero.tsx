'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import * as THREE from 'three';
import { CloudRain, Compass, MapPin, Moon, RefreshCw, Sun } from 'lucide-react';
import { useMood } from '@/context/MoodContext';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const TEMA_HEX: Record<string, string> = {
  '00': '#eef2ea',
  '01': '#c3cfcb',
  '10': '#14263f',
  '11': '#111d2e',
};

const hexToVec3 = (hex: string): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16) / 255,
  parseInt(hex.slice(3, 5), 16) / 255,
  parseInt(hex.slice(5, 7), 16) / 255,
];

interface LayerMeta {
  atur: (m: THREE.Mesh, W: number, H: number) => void;
  x?: number;
  sibak?: number;
}

interface BirdRig {
  b: THREE.Group;
  sayap: Array<{ bahu: THREE.Group; siku: THREE.Group; sisi: number }>;
  angkat: number;
}

export default function RimbaEnggangHero() {
  const heroRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const b1Ref = useRef<HTMLDivElement | null>(null);
  const b2Ref = useRef<HTMLDivElement | null>(null);
  const b3Ref = useRef<HTMLDivElement | null>(null);
  const scrollHintRef = useRef<HTMLDivElement | null>(null);

  const {
    malam,
    hujan,
    thunderstorm,
    cloudCover,
    isLiveMode,
    isLoading,
    localTimeText,
    weather,
    toggleMalam,
    toggleHujan,
    syncLiveWeather,
  } = useMood();

  // Mirror React mood & real weather into mutable refs for zero-restart Three.js loop
  const moodRef = useRef({
    malam,
    hujan,
    thunderstorm,
    cloudCover,
  });

  useEffect(() => {
    moodRef.current = { malam, hujan, thunderstorm, cloudCover };
  }, [malam, hujan, thunderstorm, cloudCover]);

  useEffect(() => {
    const stage = stageRef.current;
    const hero = heroRef.current;
    if (!stage || !hero) return;

    const babEls = [b1Ref.current, b2Ref.current, b3Ref.current];
    const tenang = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let target = 0;
    let p = 0;

    const bacaScroll = () => {
      const r = hero.getBoundingClientRect();
      target = clamp(-r.top / Math.max(1, r.height - stage.clientHeight));
    };

    const updateText = () => {
      const o = [
        1 - smooth(0.1, 0.24, p),
        smooth(0.3, 0.4, p) * (1 - smooth(0.56, 0.66, p)),
        smooth(0.8, 0.92, p),
      ];
      babEls.forEach((el, i) => {
        if (!el) return;
        el.style.opacity = String(o[i]);
        el.style.transform = tenang
          ? ''
          : `translateY(${(1 - o[i]) * (i ? 30 : -40)}px)`;
        el.style.visibility = o[i] < 0.02 ? 'hidden' : 'visible';
      });
      if (scrollHintRef.current) {
        scrollHintRef.current.style.opacity = String(clamp(1 - p * 8, 0, 0.85));
      }
    };

    window.addEventListener('scroll', bacaScroll, { passive: true });
    bacaScroll();
    updateText();

    // ---- Three.js WebGL initialization ----
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      // Fallback gracefully if WebGL is unavailable
      let fallbackRaf = 0;
      const fallbackLoop = () => {
        p = target;
        updateText();
        fallbackRaf = window.requestAnimationFrame(fallbackLoop);
      };
      fallbackRaf = window.requestAnimationFrame(fallbackLoop);
      return () => {
        window.cancelAnimationFrame(fallbackRaf);
        window.removeEventListener('scroll', bacaScroll);
      };
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.autoClear = false;
    stage.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
    const Z0 = 10;
    const TAN = Math.tan((22.5 * Math.PI) / 180);

    const textures: THREE.CanvasTexture[] = [];
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    /* ---------- Procedural canvas textures (from Rimba_Enggang-nmo68g.html) ---------- */
    let seed = 7;
    const rnd = (a = 0, b = 1) =>
      a + (b - a) * ((seed = (seed * 16807) % 2147483647) / 2147483647);

    const tekstur = (
      w: number,
      h: number,
      gambar: (g: CanvasRenderingContext2D, w: number, h: number) => void
    ) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      if (ctx) gambar(ctx, w, h);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      textures.push(t);
      return t;
    };

    const bulat = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => {
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    };

    const daunTaburan = (
      g: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      rx: number,
      ry: number,
      n: number,
      warna: string,
      uk: number
    ) => {
      g.fillStyle = warna;
      for (let i = 0; i < n; i++) {
        const a = rnd(0, 6.283);
        const d = Math.sqrt(rnd());
        g.beginPath();
        g.ellipse(
          cx + Math.cos(a) * rx * d,
          cy + Math.sin(a) * ry * d,
          rnd(uk * 0.6, uk * 1.4),
          rnd(uk * 0.3, uk * 0.6),
          rnd(0, 3.14),
          0,
          7
        );
        g.fill();
      }
    };

    const pohon = (batang: string, daun: string, terang: string) =>
      tekstur(512, 1024, (g) => {
        g.fillStyle = batang;
        g.beginPath();
        g.moveTo(150, 1024);
        g.quadraticCurveTo(235, 960, 238, 820);
        g.lineTo(246, 260);
        g.lineTo(268, 260);
        g.lineTo(276, 820);
        g.quadraticCurveTo(282, 960, 365, 1024);
        g.fill();
        g.strokeStyle = batang;
        g.lineCap = 'round';
        (
          [
            [256, 420, 110, 260],
            [258, 380, 410, 230],
            [256, 330, 190, 150],
            [260, 300, 340, 120],
          ] as const
        ).forEach(([x, y, x2, y2]) => {
          g.lineWidth = 12;
          g.beginPath();
          g.moveTo(x, y);
          g.quadraticCurveTo(x, y2 + 60, x2, y2);
          g.stroke();
        });
        (
          [
            [125, 250, 110, 70],
            [395, 220, 110, 70],
            [200, 145, 130, 80],
            [325, 120, 135, 85],
            [260, 215, 130, 70],
          ] as const
        ).forEach(([x, y, rx, ry]) => {
          g.fillStyle = daun;
          g.beginPath();
          g.ellipse(x, y, rx * 0.75, ry * 0.7, 0, 0, 7);
          g.fill();
          daunTaburan(g, x, y, rx, ry, 240, daun, 13);
          daunTaburan(g, x - 12, y - ry * 0.35, rx * 0.7, ry * 0.45, 70, terang, 9);
        });
        g.strokeStyle = daun;
        g.lineWidth = 3;
        for (let i = 0; i < 7; i++) {
          const x = rnd(110, 420);
          const y = rnd(230, 290);
          g.beginPath();
          g.moveTo(x, y);
          g.bezierCurveTo(
            x + 25,
            y + 80,
            x - 20,
            y + 160,
            x + rnd(-15, 15),
            y + rnd(180, 330)
          );
          g.stroke();
        }
      });

    const barisan = (warna: string, dasar: number, r: number) =>
      tekstur(2048, 512, (g, w, h) => {
        g.fillStyle = warna;
        for (let x = 0; x < w + 40; x += r * 0.8) {
          const y = dasar + Math.sin(x * 0.006) * 40 + rnd(-35, 35);
          bulat(g, x, y, rnd(r * 0.6, r));
          daunTaburan(g, x, y, r * 1.2, r, 40, warna, 9);
          g.fillRect(x - r / 2, y, r + 2, h - y);
          if (rnd() > 0.9) {
            g.fillRect(x - 3, y - r * 2, 6, r * 2);
            daunTaburan(g, x, y - r * 2, r * 1.3, r * 0.6, 110, warna, 9);
          }
        }
      });

    const gunung = tekstur(2048, 512, (g, w, h) => {
      const grad = g.createLinearGradient(0, 80, 0, h);
      grad.addColorStop(0, '#6f9a96');
      grad.addColorStop(1, '#b9cbb4');
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(0, h);
      for (let x = 0; x <= w; x += 8) {
        g.lineTo(
          x,
          260 - Math.abs(Math.sin(x * 0.0032 + 1)) * 170 + Math.sin(x * 0.017) * 22 + rnd(-4, 4)
        );
      }
      g.lineTo(w, h);
      g.fill();
    });

    const kabut = tekstur(16, 256, (g, w, h) => {
      const grad = g.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(232,236,214,0)');
      grad.addColorStop(0.6, 'rgba(232,236,214,.75)');
      grad.addColorStop(1, 'rgba(232,236,214,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
    });

    const semak = (w1: string, w2: string) =>
      tekstur(768, 768, (g) => {
        for (let i = 0; i < 15; i++) {
          const a = -Math.PI / 2 + rnd(-1.35, 1.35);
          const L = rnd(300, 620);
          const sx = 384 + rnd(-70, 70);
          const sy = 768;
          const ex = sx + Math.cos(a) * L;
          const ey = sy + Math.sin(a) * L * 0.9 + rnd(0, 100);
          const mx = sx + Math.cos(a) * L * 0.5;
          const my = sy + Math.sin(a) * L * 0.95;
          const warna = i % 3 ? w1 : w2;
          g.strokeStyle = g.fillStyle = warna;
          g.lineWidth = 6;
          g.beginPath();
          g.moveTo(sx, sy);
          g.quadraticCurveTo(mx, my, ex, ey);
          g.stroke();
          for (let t = 0.12; t < 1; t += 0.045) {
            const q = 1 - t;
            const x = q * q * sx + 2 * q * t * mx + t * t * ex;
            const y = q * q * sy + 2 * q * t * my + t * t * ey;
            const arah = Math.atan2(
              2 * q * (my - sy) + 2 * t * (ey - my),
              2 * q * (mx - sx) + 2 * t * (ex - mx)
            );
            const pj = 75 * (1 - t) + 16;
            for (const s of [-1, 1]) {
              const b = arah + s * 1.05;
              g.beginPath();
              g.ellipse(
                x + (Math.cos(b) * pj) / 2,
                y + (Math.sin(b) * pj) / 2,
                pj / 2,
                pj * 0.13,
                b,
                0,
                7
              );
              g.fill();
            }
          }
        }
      });

    scene.background = tekstur(8, 512, (g, w, h) => {
      const grad = g.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#86b9b4');
      grad.addColorStop(0.38, '#cfdcc0');
      grad.addColorStop(0.58, '#f7cf8f');
      grad.addColorStop(1, '#e8b57c');
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
    });

    /* ---------- Parallax layers ---------- */
    const bidang = new THREE.PlaneGeometry(1, 1);
    geometries.push(bidang);
    const lapisan: Array<THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>> = [];

    const tambah = (
      map: THREE.CanvasTexture,
      z: number,
      atur: LayerMeta['atur'],
      opacity = 1
    ) => {
      const mat = new THREE.MeshBasicMaterial({
        map,
        transparent: true,
        depthWrite: false,
        opacity,
        fog: false,
      });
      materials.push(mat);
      const m = new THREE.Mesh(bidang, mat);
      m.position.z = z;
      m.renderOrder = z + 100;
      m.userData = { atur } satisfies LayerMeta;
      scene.add(m);
      lapisan.push(m);
      return m;
    };

    const penuh =
      (h: number, dasar: number): LayerMeta['atur'] =>
      (m, W, H) => {
        const th = H * h;
        const lebar = Math.max(W * 1.45, th * 3);
        m.scale.set(lebar, th, 1);
        m.position.x = 0;
        m.position.y = -H / 2 + H * dasar + th / 2;
      };

    const satu =
      (fx: number, dasar: number, tinggi: number, rasio: number, sibak = 0): LayerMeta['atur'] =>
      (m, W, H) => {
        const th = H * tinggi * (W / H < 0.8 ? 0.78 : 1);
        m.scale.set(th * rasio, th, 1);
        m.position.y = -H / 2 + H * dasar + th / 2;
        const meta = m.userData as LayerMeta;
        meta.x = (fx * W) / 2;
        meta.sibak = (sibak * Math.sign(fx) * W) / 2;
        m.position.x = meta.x;
      };

    const matahari = tekstur(256, 256, (g) => {
      const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      grad.addColorStop(0, '#fffbe8');
      grad.addColorStop(0.28, '#ffeeb8');
      grad.addColorStop(0.32, 'rgba(255,224,150,.55)');
      grad.addColorStop(1, 'rgba(255,214,140,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 256, 256);
    });

    const langit = (a: string, b: string, c: string) =>
      tekstur(8, 512, (g, w, h) => {
        const grad = g.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, a);
        grad.addColorStop(0.55, b);
        grad.addColorStop(1, c);
        g.fillStyle = grad;
        g.fillRect(0, 0, w, h);
      });

    const bulan = tekstur(256, 256, (g) => {
      const grad = g.createRadialGradient(128, 128, 30, 128, 128, 128);
      grad.addColorStop(0, 'rgba(200,220,255,.55)');
      grad.addColorStop(1, 'rgba(150,190,255,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 256, 256);
      g.fillStyle = '#f3f1e2';
      bulat(g, 128, 128, 42);
      g.fillStyle = 'rgba(150,160,170,.3)';
      bulat(g, 113, 115, 11);
      bulat(g, 143, 139, 15);
      bulat(g, 138, 107, 6);
    });

    const langitMalam = tambah(langit('#0b1630', '#2b4a70', '#557590'), -37, penuh(1.7, -0.3));
    const bintangPos: number[] = [];
    for (let i = 0; i < 260; i++) bintangPos.push(rnd(-45, 45), rnd(-2, 20), -36);
    const gBintang = new THREE.BufferGeometry();
    gBintang.setAttribute('position', new THREE.Float32BufferAttribute(bintangPos, 3));
    const mBintang = new THREE.PointsMaterial({
      color: '#ffffff',
      size: 2,
      sizeAttenuation: false,
      transparent: true,
      depthWrite: false,
    });
    geometries.push(gBintang);
    materials.push(mBintang);
    const bintang = new THREE.Points(gBintang, mBintang);
    bintang.renderOrder = 64;
    scene.add(bintang);

    const surya = tambah(matahari, -34, satu(0.45, 0.4, 0.55, 1));
    const purnama = tambah(bulan, -33.5, satu(0.45, 0.44, 0.42, 1));
    const mendung = tambah(langit('#4d5f68', '#8a9a9c', '#a9b4ae'), -33, penuh(1.7, -0.3));
    const langitLain = new Set([langitMalam, surya, purnama, mendung]);

    tambah(gunung, -30, penuh(0.5, 0.12));
    tambah(kabut, -26, penuh(0.3, 0.14));
    tambah(barisan('#4f7d69', 230, 48), -20, penuh(0.42, -0.04));
    tambah(kabut, -17, penuh(0.26, 0.05), 0.8);
    const jauh = pohon('#3d6754', '#457259', '#628c68');
    [-0.82, -0.42, 0.3, 0.68, 0.98].forEach((x, i) =>
      tambah(jauh, -14 - (i % 2), satu(x, 0.02, rnd(0.5, 0.68), 0.5, 0.1))
    );
    tambah(barisan('#2b5a45', 270, 60), -11, penuh(0.38, -0.08));
    tambah(kabut, -9, penuh(0.22, -0.02), 0.55);
    const tengah = pohon('#1d4032', '#22503a', '#3b7049');
    (
      [
        [-0.94, 0.95],
        [-0.62, 0.66],
        [0.76, 0.82],
        [1.04, 1],
      ] as const
    ).forEach(([x, t], i) => tambah(tengah, -6 + i * 0.3, satu(x, -0.06, t, 0.5, 0.35)));
    tambah(barisan('#173b2c', 310, 66), -3, penuh(0.32, -0.12));
    const dekat = pohon('#0c221b', '#102d22', '#1f4a32');
    tambah(dekat, 0, satu(-1.08, -0.12, 1.28, 0.5, 0.7));
    tambah(dekat, 0.4, satu(1.14, -0.2, 1.2, 0.5, 0.7));
    const sA = semak('#0d2a1f', '#184030');
    const sB = semak('#081a14', '#0f2b20');
    (
      [
        [-0.55, 1.5, sA, 0.34],
        [0.6, 1.8, sA, 0.3],
        [-1, 3, sB, 0.46],
        [1, 3.2, sB, 0.5],
        [0.05, 2.4, sB, 0.2],
      ] as const
    ).forEach(([x, z, map, t]) => tambah(map, z, satu(x, -0.13, t, 1, 0.5)));

    /* ---------- Articulated Hornbills ---------- */
    const mkMat = (c: string) => {
      const m = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide });
      materials.push(m);
      return m;
    };
    const HITAM = mkMat('#12161a');
    const BULU = mkMat('#232b31');
    const PUTIH = mkMat('#f4efe2');
    const KUNING = mkMat('#f2a20c');
    const GADING = mkMat('#f7d774');
    const MERAH = mkMat('#c8361d');

    const bentuk = (titik: number[][], material: THREE.Material, z = 0) => {
      const s = new THREE.Shape();
      s.moveTo(titik[0][0], titik[0][1]);
      titik.slice(1).forEach((pt) => {
        if (pt.length === 4) {
          s.quadraticCurveTo(pt[0], pt[1], pt[2], pt[3]);
        } else {
          s.lineTo(pt[0], pt[1]);
        }
      });
      const geom = new THREE.ShapeGeometry(s, 16);
      geometries.push(geom);
      const m = new THREE.Mesh(geom, material);
      m.position.z = z;
      return m;
    };

    const sayap = (sisi: number) => {
      const bahu = new THREE.Group();
      const siku = new THREE.Group();
      const datar = (titik: number[][], material: THREE.Material, y = 0) => {
        const m = bentuk(
          titik.map((pt) => pt.map((v, i) => (i % 2 ? v * sisi : v))),
          material
        );
        m.rotation.x = Math.PI / 2;
        m.position.y = y;
        return m;
      };
      const warnaSayap = sisi > 0 ? HITAM : BULU;
      bahu.add(
        datar(
          [
            [0.55, 0],
            [0.6, 0.8, 0.4, 1.35],
            [-0.55, 1.35],
            [-0.75, 0.6, -0.55, 0],
          ],
          HITAM
        )
      );
      bahu.add(
        datar(
          [
            [-0.22, 0.1],
            [-0.34, 1.3],
            [-0.47, 1.3],
            [-0.36, 0.1],
          ],
          sisi > 0 ? BULU : HITAM,
          0.006
        )
      );
      const t = [
        [0.4, 0],
        [0.34, 0.8, 0.08, 1.55],
        [-0.02, 1.62],
        [-0.1, 1.12],
        [-0.28, 1.52],
        [-0.38, 1.5],
        [-0.36, 1.02],
        [-0.6, 1.36],
        [-0.68, 1.3],
        [-0.55, 0.84],
        [-0.86, 1.04],
        [-0.92, 0.96],
        [-0.62, 0.6],
        [-0.7, 0.3, -0.55, 0],
      ];
      siku.add(datar(t, warnaSayap));
      siku.position.z = 1.33 * sisi;
      bahu.add(siku);
      bahu.position.set(0.12, 0.14, 0.1 * sisi);
      return { bahu, siku, sisi };
    };

    const enggang = (): BirdRig => {
      const b = new THREE.Group();
      b.add(
        bentuk(
          [
            [-0.7, 0.12],
            [-2.05, 0.14],
            [-2.3, -0.06, -2.05, -0.34],
            [-0.7, -0.18],
          ],
          PUTIH,
          -0.01
        )
      );
      b.add(
        bentuk(
          [
            [-1.5, 0.135],
            [-1.78, 0.138],
            [-1.78, -0.3],
            [-1.5, -0.27],
          ],
          HITAM
        )
      );
      b.add(
        bentuk(
          [
            [0.85, 0.28],
            [0.3, 0.55, -0.3, 0.34],
            [-0.95, 0.12],
            [-0.4, -0.38, 0.3, -0.36],
            [0.8, -0.28, 0.95, 0.02],
          ],
          HITAM,
          0.02
        )
      );
      b.add(
        bentuk(
          [
            [-0.2, -0.3],
            [-0.55, -0.48, -0.85, -0.16],
            [-0.3, -0.16],
          ],
          PUTIH,
          0.03
        )
      );
      b.add(
        bentuk(
          [
            [0.55, 0.28],
            [0.95, 0.4, 1.1, 0.62],
            [1.5, 0.7, 1.6, 0.36],
            [1.25, 0.12],
            [0.95, -0.02, 0.75, -0.16],
          ],
          HITAM,
          0.025
        )
      );
      b.add(
        bentuk(
          [
            [1.5, 0.54],
            [2.1, 0.55, 2.58, -0.04],
            [2.05, 0.26, 1.52, 0.24],
          ],
          GADING,
          0.04
        )
      );
      b.add(
        bentuk(
          [
            [1.52, 0.3],
            [2.0, 0.26, 2.4, 0.0],
            [1.9, 0.06, 1.5, 0.16],
          ],
          KUNING,
          0.035
        )
      );
      b.add(
        bentuk(
          [
            [1.34, 0.62],
            [1.7, 0.78, 2.12, 0.74],
            [2.4, 0.78, 2.48, 1.02],
            [2.42, 0.62, 2.02, 0.47],
            [1.6, 0.5, 1.46, 0.5],
          ],
          KUNING,
          0.05
        )
      );
      b.add(
        bentuk(
          [
            [1.62, 0.68],
            [2.0, 0.74, 2.16, 0.74],
            [2.4, 0.78, 2.48, 1.02],
            [2.36, 0.66, 2.02, 0.57],
          ],
          MERAH,
          0.055
        )
      );
      const mataGeom = new THREE.CircleGeometry(0.075, 16);
      const pupilGeom = new THREE.CircleGeometry(0.038, 12);
      geometries.push(mataGeom, pupilGeom);
      const mata = new THREE.Mesh(mataGeom, MERAH);
      mata.position.set(1.34, 0.45, 0.06);
      const pupil = new THREE.Mesh(pupilGeom, HITAM);
      pupil.position.set(1.35, 0.45, 0.07);
      b.add(mata, pupil);
      const kiri = sayap(-1);
      const kanan = sayap(1);
      b.add(kiri.bahu, kanan.bahu);
      scene.add(b);
      return { b, sayap: [kiri, kanan], angkat: 0 };
    };

    const utama = enggang();
    const teman = enggang();
    const kecil = enggang();

    const kepak = (bird: BirdRig, fase: number) => {
      const dasar = Math.sin(fase);
      const ujung = Math.sin(fase - 0.9);
      for (const s of bird.sayap) {
        s.bahu.rotation.x = -s.sisi * (0.12 + dasar * 0.75);
        s.siku.rotation.x = -s.sisi * (ujung * 0.55);
      }
      bird.angkat = -dasar * 0.12;
    };

    /* ---------- Fireflies / Pollen dust ---------- */
    const N = 140;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) pos.set([rnd(-12, 12), rnd(-6, 6), rnd(-12, 4)], i * 3);
    const serbuk = new THREE.BufferGeometry();
    serbuk.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mSerbuk = new THREE.PointsMaterial({
      color: '#ffe6a3',
      size: 0.06,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    });
    geometries.push(serbuk);
    materials.push(mSerbuk);
    const titik = new THREE.Points(serbuk, mSerbuk);
    titik.renderOrder = 120;
    scene.add(titik);

    /* ---------- Rain streaks ---------- */
    const R = window.innerWidth < 700 ? 700 : 1400;
    const tetes = new Float32Array(R * 6);
    const dataHujan: Array<{ x: number; y: number; z: number; v: number }> = [];
    for (let i = 0; i < R; i++) {
      dataHujan.push({ x: rnd(-1.3, 1.3), y: rnd(-1.1, 1.1), z: rnd(-10, 4), v: rnd(1.5, 2.4) });
    }
    const gHujan = new THREE.BufferGeometry();
    gHujan.setAttribute('position', new THREE.BufferAttribute(tetes, 3));
    const mHujan = new THREE.LineBasicMaterial({
      color: '#cfe4f5',
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    geometries.push(gHujan);
    materials.push(mHujan);
    const hujanMesh = new THREE.LineSegments(gHujan, mHujan);
    hujanMesh.frustumCulled = false;
    hujanMesh.renderOrder = 200;
    scene.add(hujanMesh);

    let asp = 1;
    const jatuhkan = (dt: number) => {
      for (let i = 0; i < R; i++) {
        const d = dataHujan[i];
        if (!tenang) {
          d.y -= d.v * dt;
          d.x -= (d.v * dt * 0.12) / Math.max(0.2, asp);
        }
        if (d.y < -1.1) {
          d.y += 2.2;
          d.x = rnd(-1.1, 1.4);
        }
        const H = (camera.position.z - d.z) * TAN;
        const x = camera.position.x + d.x * H * asp;
        const y = camera.position.y + d.y * H;
        const L = H * 0.055;
        tetes.set([x, y, d.z, x + L * 0.16, y + L, d.z], i * 6);
      }
      gHujan.attributes.position.needsUpdate = true;
    };

    /* ---------- Bottom GLSL cloud shader ---------- */
    const uni = {
      uT: { value: 0 },
      uNaik: { value: 0 },
      uRasio: { value: 1 },
      uDasar: { value: new THREE.Vector3(...hexToVec3(TEMA_HEX['11'])) },
      uTerang: { value: new THREE.Vector3() },
      uBayang: { value: new THREE.Vector3() },
      uKilat: { value: 0 },
    };
    const awanMat = new THREE.ShaderMaterial({
      uniforms: uni,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
      fragmentShader: `
        precision highp float;
        uniform float uT,uNaik,uRasio,uKilat; uniform vec3 uDasar,uTerang,uBayang; varying vec2 vUv;
        float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
        float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
        float fbm(vec2 p){ float v=0.,a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return v; }
        void main(){
          vec2 p=vec2(vUv.x*uRasio,vUv.y)*3.2;
          float warp=fbm(p+vec2(uT*.03,0.));
          float n=fbm(p*1.15+warp*1.4+vec2(uT*.07,-uT*.015));
          float tepi=mix(.17,1.35,uNaik);
          float d=smoothstep(-.09,.16, tepi-vUv.y+(n-.55)*.55);
          float terang=fbm(p*2.+vec2(uT*.09,.35)+warp);
          vec3 c=mix(uBayang, uTerang, smoothstep(.25,.75,terang)) + uKilat*.25;
          c=mix(c, uDasar, max(smoothstep(.12,0.,vUv.y), smoothstep(.8,1.,uNaik)));
          gl_FragColor=vec4(c,d);
        }`,
    });
    materials.push(awanMat);
    const quadGeom = new THREE.PlaneGeometry(2, 2);
    geometries.push(quadGeom);
    const sceneAwan = new THREE.Scene();
    const camAwan = new THREE.Camera();
    const quad = new THREE.Mesh(quadGeom, awanMat);
    quad.frustumCulled = false;
    sceneAwan.add(quad);

    /* ---------- Responsive resize ---------- */
    const ukur = () => {
      if (!renderer) return;
      const w = Math.max(1, stage.clientWidth);
      const h = Math.max(1, stage.clientHeight);
      renderer.setSize(w, h, false);
      asp = w / h;
      camera.aspect = asp;
      camera.updateProjectionMatrix();
      uni.uRasio.value = asp;
      for (const m of lapisan) {
        const H = 2 * (Z0 - m.position.z) * TAN;
        (m.userData as LayerMeta).atur(m, H * asp, H);
      }
      bacaScroll();
    };
    const resizeObs = new ResizeObserver(ukur);
    resizeObs.observe(stage);
    ukur();

    const tikus = { x: 0, y: 0 };
    const halus = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      tikus.x = e.clientX / window.innerWidth - 0.5;
      tikus.y = e.clientY / window.innerHeight - 0.5;
    };
    if (!tenang) window.addEventListener('pointermove', onPointerMove, { passive: true });

    let tampak = true;
    const interObs = new IntersectionObserver(([e]) => {
      tampak = e.isIntersecting;
    });
    interObs.observe(hero);

    const jam = new THREE.Clock();
    let t = 0;
    let fase = 0;
    let mVal = moodRef.current.malam ? 1 : 0;
    let hVal = moodRef.current.hujan ? 1 : 0;
    let cVal = moodRef.current.cloudCover;
    let kilat = 0;
    let jeda = 5;

    const PUTIHW = new THREE.Color(1, 1, 1);
    const BIRU = new THREE.Color(0.16, 0.27, 0.5);
    const ABU = new THREE.Color(0.48, 0.58, 0.64);
    const BURUNG = new THREE.Color(0.42, 0.52, 0.78);
    const rona = new THREE.Color();
    const ronaB = new THREE.Color();
    const targetDasar = new THREE.Vector3();

    const burungMat = [HITAM, BULU, PUTIH, KUNING, GADING, MERAH].map((x) => [
      x,
      x.color.clone(),
    ] as const);

    const AWAN_PAL = [
      ['#b8cfc4', '#fcf7e8'],
      ['#8d9f9f', '#d5dedb'],
      ['#1b3050', '#4f6c92'],
      ['#132033', '#34475f'],
    ].map((pair) => pair.map(hexToVec3));

    const campur = (k: number): [number, number, number] => [0, 1, 2].map((i) => {
      const overcast = Math.max(hVal, cVal * 0.45);
      const a = AWAN_PAL[0][k][i] * (1 - overcast) + AWAN_PAL[1][k][i] * overcast;
      const b = AWAN_PAL[2][k][i] * (1 - overcast) + AWAN_PAL[3][k][i] * overcast;
      return a * (1 - mVal) + b * mVal;
    }) as [number, number, number];

    const dasarKini = new THREE.Vector3(
      ...hexToVec3(TEMA_HEX[`${moodRef.current.malam ? 1 : 0}${moodRef.current.hujan ? 1 : 0}`])
    );

    const updateAtmosphere = (dt: number) => {
      const cur = moodRef.current;
      const k = 1 - Math.exp(-dt * 3);
      mVal += ((cur.malam ? 1 : 0) - mVal) * k;
      hVal += ((cur.hujan ? 1 : 0) - hVal) * k;
      cVal += (cur.cloudCover - cVal) * k;

      // Subtle lightning flash during rain, slightly livelier during real thunderstorms
      jeda -= dt;
      if (jeda < 0) {
        if (cur.hujan && !tenang) kilat = cur.thunderstorm ? 1 : 0.72;
        jeda = cur.thunderstorm ? rnd(3.5, 8) : rnd(8, 16);
      }
      kilat *= Math.exp(-dt * 6);

      const hazeAmt = Math.max(hVal * 0.55, cVal * 0.25);
      rona.copy(PUTIHW).lerp(ABU, hazeAmt).lerp(BIRU, mVal).lerp(PUTIHW, kilat * 0.3 * hVal);
      ronaB.copy(PUTIHW).lerp(BURUNG, mVal).lerp(PUTIHW, kilat * 0.3 * hVal);

      for (const l of lapisan) {
        if (!langitLain.has(l)) l.material.color.copy(rona);
      }
      for (const [matItem, asal] of burungMat) {
        matItem.color.copy(asal).multiply(ronaB);
      }

      const overcastMix = Math.max(hVal, cVal * 0.58);
      langitMalam.material.opacity = mVal;
      mendung.material.opacity = overcastMix * (1 - mVal * 0.55);
      mendung.material.color.copy(PUTIHW).lerp(BIRU, mVal).lerp(PUTIHW, kilat * 0.5);
      surya.material.opacity = (1 - mVal) * (1 - overcastMix * 0.88);
      purnama.material.opacity = mVal * (1 - overcastMix * 0.55);
      mBintang.opacity = mVal * (1 - overcastMix * 0.92);

      mSerbuk.color.set(mVal > 0.5 ? '#d8ff7a' : '#ffe6a3');
      mSerbuk.size = 0.06 + mVal * 0.05;
      mSerbuk.opacity = 0.8 * (1 - hVal * 0.7) * (mVal > 0.5 ? 0.75 + 0.25 * Math.sin(t * 3) : 1);
      mHujan.opacity = hVal * (0.42 + mVal * 0.08);
      jatuhkan(dt);

      const [tr, tg, tb] = campur(1);
      const [br, bg, bb] = campur(0);
      uni.uTerang.value.set(tr, tg, tb);
      uni.uBayang.value.set(br, bg, bb);
      uni.uKilat.value = kilat * hVal;

      const hexKey = `${cur.malam ? 1 : 0}${cur.hujan ? 1 : 0}`;
      const [dr, dg, db] = hexToVec3(TEMA_HEX[hexKey] || TEMA_HEX['11']);
      targetDasar.set(dr, dg, db);
      uni.uDasar.value.copy(dasarKini.lerp(targetDasar, k));
    };

    let rafId = 0;
    const frame = () => {
      rafId = window.requestAnimationFrame(frame);
      const dt = Math.min(jam.getDelta(), 0.05);
      if (!tampak || !renderer) return;
      if (!tenang) t += dt;

      const lama = p;
      p += (target - p) * (tenang ? 1 : 1 - Math.exp(-dt * 7));
      if (!tenang) fase += dt * 5.2 + Math.abs(p - lama) * 14;
      halus.x += (tikus.x - halus.x) * 0.05;
      halus.y += (tikus.y - halus.y) * 0.05;

      const g = tenang ? 0 : p;
      camera.position.set(halus.x * 0.9, g * 1.3 - halus.y * 0.5, Z0 - g * 4);

      for (const layerMesh of lapisan) {
        const meta = layerMesh.userData as LayerMeta;
        if (meta.sibak !== undefined && meta.x !== undefined) {
          layerMesh.position.x = meta.x + meta.sibak * g;
        }
      }

      const hp = asp < 0.8;
      const taruh = (bird: BirdRig, fx: number, fy: number, z: number, skala: number) => {
        const H = (camera.position.z - z) * TAN;
        const W = H * asp;
        bird.b.position.set(
          camera.position.x + fx * W,
          camera.position.y + fy * H + bird.angkat,
          z
        );
        bird.b.scale.setScalar(skala * Math.min(1, W / 4.2));
      };

      kepak(utama, fase);
      kepak(teman, fase * 0.92 + 2);
      kepak(kecil, fase * 1.15 + 4);

      const maju = smooth(0.05, 0.5, g);
      const pergi = smooth(0.55, 0.85, g);
      const datang = smooth(0.78, 1, g);

      taruh(
        utama,
        (hp ? 0.1 : 0.36) - maju * (hp ? 0.15 : 0.4) + pergi * 1.6,
        (hp ? -0.06 : 0.08) + Math.sin(t * 0.8) * 0.025 + pergi * 0.5,
        -1,
        hp ? 1.05 : 0.8 + maju * 0.2
      );
      taruh(
        teman,
        -1.5 + datang * (hp ? 1.45 : 1.75),
        0.02 + Math.sin(t * 0.6) * 0.03,
        -0.5,
        hp ? 0.95 : 0.8
      );
      taruh(kecil, ((t * 0.035 + 0.2) % 2.8) - 1.4, 0.2, -12, 0.5);

      for (const bird of [utama, teman, kecil]) {
        bird.b.rotation.set(0.3, -0.28, 0.05 + Math.sin(t * 0.8) * 0.04 + pergi * 0.12);
      }

      for (let i = 0; i < N; i++) {
        pos[i * 3 + 1] -= dt * (tenang ? 0 : 0.12 + (i % 5) * 0.03);
        pos[i * 3] += Math.sin(t + i) * dt * (tenang ? 0 : 0.12);
        if (pos[i * 3 + 1] < -6) pos[i * 3 + 1] = 6;
      }
      serbuk.attributes.position.needsUpdate = true;

      uni.uT.value = t;
      uni.uNaik.value = smooth(0.68, 1, p);
      updateAtmosphere(dt);
      updateText();
      renderer.clear();
      renderer.render(scene, camera);
      renderer.render(sceneAwan, camAwan);
    };

    frame();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      interObs.disconnect();
      window.removeEventListener('scroll', bacaScroll);
      window.removeEventListener('pointermove', onPointerMove);
      textures.forEach((tex) => tex.dispose());
      geometries.forEach((geom) => geom.dispose());
      materials.forEach((mat) => mat.dispose());
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
    };
  }, []);

  const weatherSummary = isLoading
    ? 'Mendeteksi cuaca lokal...'
    : `${weather.locationName}${weather.temperature !== null ? ` · ${weather.temperature}°C` : ''} · ${weather.weatherLabel}`;

  return (
    <section className="hero" id="hero" ref={heroRef} aria-label="Hero Rimba Enggang">
      <div className="stage" ref={stageRef}>
        <div className="suasana" aria-label="Kontrol suasana dan cuaca real-time">
          <div className="suasana-buttons">
            <button type="button" id="bMalam" onClick={toggleMalam}>
              {malam ? <Sun size={15} /> : <Moon size={15} />}
              {malam ? 'Ganti ke pagi' : 'Ganti ke malam'}
            </button>
            <button type="button" id="bHujan" onClick={toggleHujan}>
              <CloudRain size={15} />
              {hujan ? 'Hentikan hujan' : 'Turunkan hujan'}
            </button>
          </div>
          <div className="weather-badge" role="status" aria-live="polite">
            <span className={`weather-dot ${isLiveMode ? '' : 'manual'}`} />
            <MapPin size={12} />
            <span>{weatherSummary}</span>
            <span>· {localTimeText}</span>
            <button
              type="button"
              className="weather-sync-btn"
              onClick={() => void syncLiveWeather()}
              title="Sinkronkan ulang dengan waktu & cuaca lokasi Anda"
              aria-label="Sinkronkan cuaca lokasi"
            >
              <RefreshCw size={11} className={isLoading ? 'spin-slow' : ''} />
              {isLiveMode ? 'Live' : 'Ikuti lokasi'}
            </button>
          </div>
        </div>

        <div className="bab" id="b1" ref={b1Ref}>
          <h1>Rimba tempat enggang pulang</h1>
          <p>Gulir pelan. Ikuti sayapnya menembus hutan Kalimantan.</p>
          <div>
            <a href="#cerita" className="bab-cta">
              Kenali enggang
            </a>
            <Link href="/peta" className="bab-cta-secondary">
              <Compass size={16} />
              Jelajah Peta Sanggau
            </Link>
          </div>
        </div>

        <div className="bab gelap" id="b2" ref={b2Ref}>
          <h2>Di bawah tajuk, pohon-pohon tua berdiri</h2>
          <p>
            Enggang bersarang di lubang batang pohon besar. Tanpa pohon tua, tak ada anak
            enggang.
          </p>
        </div>

        <div className="bab puncak" id="b3" ref={b3Ref}>
          <h2>Lalu naik, menembus awan</h2>
          <p>Kepak sayapnya terdengar jauh sebelum sosoknya terlihat.</p>
        </div>

        <div className="hero-scroll-indicator" ref={scrollHintRef}>
          <span>Gulir</span>
          <div className="hero-scroll-mouse" />
        </div>
      </div>
    </section>
  );
}
