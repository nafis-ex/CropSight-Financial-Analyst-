import React, { useEffect, useRef } from 'react';

interface FinancialVideoBackdropProps {
  darkMode: boolean;
}

interface NodeParticle {
  xRatio: number;
  yRatio: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  hue: 'sky' | 'indigo' | 'emerald';
}

export const FinancialVideoBackdrop: React.FC<FinancialVideoBackdropProps> = ({
  darkMode,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let animId = 0;

    // Adaptive density for mobile vs tablet vs desktop/ultrawide
    const createParticles = (vw: number): NodeParticle[] => {
      const count = vw < 640 ? 22 : vw < 1024 ? 34 : 52;
      const hues: NodeParticle['hue'][] = ['sky', 'indigo', 'emerald'];
      return Array.from({ length: count }, (_, i) => ({
        xRatio: (i + 0.5) / count + (Math.random() - 0.5) * 0.04,
        yRatio: 0.1 + Math.random() * 0.78,
        vx: (Math.random() - 0.5) * 0.00028,
        vy: (Math.random() - 0.5) * 0.00022,
        radius: vw < 640 ? 1.8 + Math.random() * 1.6 : 2.1 + Math.random() * 2.1,
        phase: Math.random() * Math.PI * 2,
        hue: hues[i % hues.length],
      }));
    };

    let particles = createParticles(width);

    const resize = () => {
      const prevBucket = width < 640 ? 0 : width < 1024 ? 1 : 2;
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const nextBucket = width < 640 ? 0 : width < 1024 ? 1 : 2;
      if (prevBucket !== nextBucket) {
        particles = createParticles(width);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const drawFrame = (timeMs: number) => {
      const t = timeMs * 0.001;
      ctx.clearRect(0, 0, width, height);

      // 1. Rich Luminous Atmospheric Base Gradient
      const baseGrad = ctx.createLinearGradient(0, 0, width, height);
      if (darkMode) {
        baseGrad.addColorStop(0, '#020617');
        baseGrad.addColorStop(0.42, '#071636');
        baseGrad.addColorStop(0.78, '#0c1540');
        baseGrad.addColorStop(1, '#060c1f');
      } else {
        baseGrad.addColorStop(0, '#f0f7ff');
        baseGrad.addColorStop(0.4, '#e4efff');
        baseGrad.addColorStop(0.75, '#eae8ff');
        baseGrad.addColorStop(1, '#eef8ff');
      }
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Dynamic Volumetric Aurora Orbs (Smooth Looping Motion)
      const orbs = [
        {
          cx: width * (0.18 + Math.sin(t * 0.28) * 0.11),
          cy: height * (0.24 + Math.cos(t * 0.22) * 0.09),
          r: Math.max(width, height) * 0.44,
          c0: darkMode ? 'rgba(14, 165, 233, 0.34)' : 'rgba(56, 189, 248, 0.38)',
          c1: 'rgba(14, 165, 233, 0)',
        },
        {
          cx: width * (0.82 + Math.cos(t * 0.24) * 0.12),
          cy: height * (0.3 + Math.sin(t * 0.27) * 0.1),
          r: Math.max(width, height) * 0.46,
          c0: darkMode ? 'rgba(99, 102, 241, 0.34)' : 'rgba(99, 102, 241, 0.30)',
          c1: 'rgba(99, 102, 241, 0)',
        },
        {
          cx: width * (0.48 + Math.sin(t * 0.19) * 0.14),
          cy: height * (0.76 + Math.cos(t * 0.21) * 0.09),
          r: Math.max(width, height) * 0.42,
          c0: darkMode ? 'rgba(37, 99, 235, 0.28)' : 'rgba(37, 99, 235, 0.24)',
          c1: 'rgba(37, 99, 235, 0)',
        },
        {
          cx: width * (0.65 + Math.cos(t * 0.16) * 0.12),
          cy: height * (0.16 + Math.sin(t * 0.2) * 0.08),
          r: Math.max(width, height) * 0.32,
          c0: darkMode ? 'rgba(16, 185, 129, 0.18)' : 'rgba(16, 185, 129, 0.17)',
          c1: 'rgba(16, 185, 129, 0)',
        },
      ];

      for (const orb of orbs) {
        const rg = ctx.createRadialGradient(orb.cx, orb.cy, 0, orb.cx, orb.cy, orb.r);
        rg.addColorStop(0, orb.c0);
        rg.addColorStop(1, orb.c1);
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, width, height);
      }

      // 3. Moving Architectural Grid + Subtle Light Sweep Beam
      const gridSize = width < 640 ? 44 : 60;
      const offsetX = (t * 14) % gridSize;
      const offsetY = (t * 8) % gridSize;
      ctx.strokeStyle = darkMode
        ? 'rgba(56, 189, 248, 0.075)'
        : 'rgba(37, 99, 235, 0.07)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = -gridSize + offsetX; x < width + gridSize; x += gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = -gridSize + offsetY; y < height + gridSize; y += gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Gliding diagonal light scan ribbon
      const sweepPos = ((t * 0.12) % 1.6) - 0.3;
      const sweepX = sweepPos * width;
      const sweepGrad = ctx.createLinearGradient(
        sweepX - width * 0.18,
        0,
        sweepX + width * 0.18,
        height * 0.45
      );
      sweepGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      sweepGrad.addColorStop(
        0.5,
        darkMode ? 'rgba(56, 189, 248, 0.08)' : 'rgba(255, 255, 255, 0.42)'
      );
      sweepGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = sweepGrad;
      ctx.fillRect(0, 0, width, height);

      // 4. Illuminated Market Histogram & Volume Horizon Bars
      const barCount = width < 640 ? 24 : width < 1024 ? 42 : 68;
      const barSpacing = width / barCount;
      const barWidth = Math.max(2.5, barSpacing * 0.42);
      for (let i = 0; i < barCount; i++) {
        const wave =
          Math.sin(i * 0.32 - t * 1.35) * 0.48 +
          Math.cos(i * 0.16 + t * 0.85) * 0.36 +
          0.95;
        const barHeight = Math.max(14, wave * (height * 0.115));
        const bx = i * barSpacing + (barSpacing - barWidth) * 0.5;
        const by = height - barHeight;

        const isBullAccent = i % 5 === 0;
        const barGrad = ctx.createLinearGradient(0, by, 0, height);
        if (darkMode) {
          barGrad.addColorStop(
            0,
            isBullAccent ? 'rgba(52, 211, 153, 0.38)' : 'rgba(56, 189, 248, 0.34)'
          );
          barGrad.addColorStop(1, 'rgba(37, 99, 235, 0.03)');
        } else {
          barGrad.addColorStop(
            0,
            isBullAccent ? 'rgba(16, 185, 129, 0.28)' : 'rgba(37, 99, 235, 0.24)'
          );
          barGrad.addColorStop(1, 'rgba(56, 189, 248, 0.02)');
        }
        ctx.fillStyle = barGrad;
        ctx.fillRect(bx, by, barWidth, barHeight);

        // Crisp luminous bar cap
        ctx.fillStyle = darkMode
          ? isBullAccent
            ? 'rgba(110, 231, 183, 0.65)'
            : 'rgba(125, 211, 252, 0.6)'
          : isBullAccent
          ? 'rgba(5, 150, 105, 0.48)'
          : 'rgba(2, 132, 199, 0.45)';
        ctx.fillRect(bx, by, barWidth, 2);
      }

      // 5. Flowing Financial Trajectory Waves with Soft Area Glow + Traveling Signal Orbs
      const curves = [
        {
          baseY: height * 0.46,
          amp: height * 0.062,
          freq: 0.004,
          speed: 1.05,
          stroke: darkMode ? 'rgba(56, 189, 248, 0.52)' : 'rgba(2, 132, 199, 0.40)',
          fillTop: darkMode ? 'rgba(56, 189, 248, 0.14)' : 'rgba(56, 189, 248, 0.14)',
          orb: darkMode ? '#7dd3fc' : '#0284c7',
          width: 2.5,
          orbPhase: 0.15,
        },
        {
          baseY: height * 0.57,
          amp: height * 0.052,
          freq: 0.0052,
          speed: -0.78,
          stroke: darkMode ? 'rgba(129, 140, 248, 0.48)' : 'rgba(79, 70, 229, 0.34)',
          fillTop: darkMode ? 'rgba(129, 140, 248, 0.10)' : 'rgba(99, 102, 241, 0.10)',
          orb: darkMode ? '#a5b4fc' : '#4f46e5',
          width: 2.1,
          orbPhase: 0.55,
        },
        {
          baseY: height * 0.68,
          amp: height * 0.044,
          freq: 0.0033,
          speed: 0.68,
          stroke: darkMode ? 'rgba(52, 211, 153, 0.40)' : 'rgba(13, 148, 136, 0.28)',
          fillTop: darkMode ? 'rgba(16, 185, 129, 0.08)' : 'rgba(16, 185, 129, 0.08)',
          orb: darkMode ? '#6ee7b7' : '#059669',
          width: 1.8,
          orbPhase: 0.82,
        },
      ];

      const evalCurveY = (curve: (typeof curves)[number], x: number) =>
        curve.baseY +
        Math.sin(x * curve.freq + t * curve.speed) * curve.amp +
        Math.cos(x * curve.freq * 0.55 - t * curve.speed * 0.7) * (curve.amp * 0.45);

      for (const curve of curves) {
        const step = width < 640 ? 12 : 8;

        // Soft luminous gradient ribbon beneath curve
        ctx.beginPath();
        for (let x = 0; x <= width + step; x += step) {
          const y = evalCurveY(curve, x);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.lineTo(width + step, height);
        ctx.lineTo(0, height);
        ctx.closePath();
        const areaGrad = ctx.createLinearGradient(0, curve.baseY - curve.amp, 0, height);
        areaGrad.addColorStop(0, curve.fillTop);
        areaGrad.addColorStop(0.55, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = areaGrad;
        ctx.fill();

        // Crisp trajectory stroke
        ctx.beginPath();
        for (let x = 0; x <= width + step; x += step) {
          const y = evalCurveY(curve, x);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = curve.stroke;
        ctx.lineWidth = curve.width;
        ctx.stroke();

        // Traveling glowing telemetry pulse along each wave
        const orbX = (((t * 0.085 + curve.orbPhase) % 1) + 1) % 1 * width;
        const orbY = evalCurveY(curve, orbX);
        const halo = ctx.createRadialGradient(orbX, orbY, 0, orbX, orbY, 18);
        halo.addColorStop(0, darkMode ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.95)');
        halo.addColorStop(0.35, curve.stroke);
        halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(orbX, orbY, 18, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = curve.orb;
        ctx.beginPath();
        ctx.arc(orbX, orbY, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. Connected Telemetry Nodes Constellation
      const linkDist = width < 640 ? 105 : 155;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReducedMotion) {
          p.xRatio += p.vx;
          p.yRatio += p.vy;
          if (p.xRatio < 0.02 || p.xRatio > 0.98) p.vx *= -1;
          if (p.yRatio < 0.08 || p.yRatio > 0.92) p.vy *= -1;
        }
        const px = p.xRatio * width;
        const py = p.yRatio * height;
        const pulse = 0.65 + 0.35 * Math.sin(t * 2.2 + p.phase);

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const qx = q.xRatio * width;
          const qy = q.yRatio * height;
          const dx = px - qx;
          const dy = py - qy;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            const alpha = (1 - dist / linkDist) * (darkMode ? 0.28 : 0.22);
            ctx.strokeStyle = darkMode
              ? `rgba(125, 211, 252, ${alpha})`
              : `rgba(37, 99, 235, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(qx, qy);
            ctx.stroke();
          }
        }

        const nodeRgba =
          p.hue === 'emerald'
            ? darkMode
              ? `rgba(52, 211, 153, ${0.55 * pulse})`
              : `rgba(5, 150, 105, ${0.42 * pulse})`
            : p.hue === 'indigo'
            ? darkMode
              ? `rgba(129, 140, 248, ${0.58 * pulse})`
              : `rgba(79, 70, 229, ${0.45 * pulse})`
            : darkMode
            ? `rgba(56, 189, 248, ${0.58 * pulse})`
            : `rgba(2, 132, 199, ${0.46 * pulse})`;

        ctx.fillStyle = nodeRgba;
        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (prefersReducedMotion) {
      drawFrame(2400);
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    const renderLoop = (now: number) => {
      drawFrame(now);
      animId = window.requestAnimationFrame(renderLoop);
    };
    animId = window.requestAnimationFrame(renderLoop);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [darkMode]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
      {/* Light-touch contrast scrim that lets the vibrant motion backdrop shine clearly */}
      <div
        className={`absolute inset-0 ${
          darkMode
            ? 'bg-gradient-to-b from-slate-950/25 via-slate-950/10 to-slate-950/35'
            : 'bg-gradient-to-b from-white/20 via-transparent to-slate-50/30'
        }`}
      />
    </div>
  );
};
