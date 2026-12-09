import { useEffect, useRef } from 'react';

/**
 * Layered canvas snowfall.
 * - 3 depth layers (far flakes are small/slow/faint, near flakes are big and drawn as crystals)
 * - mouse X controls the wind, flakes near the cursor get pushed away
 */
export default function Snowfall({ density = 1, fixed = true, className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let w = 0;
    let h = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let raf;
    let wind = 0;
    let targetWind = 0;
    const mouse = { x: -9999, y: -9999 };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const area = (w * h) / (1440 * 900);
    const base = (w < 768 ? 90 : 190) * density * Math.max(0.6, Math.min(area, 1.6));

    const makeFlake = (randomY = true) => {
      const layer = Math.random() < 0.55 ? 0 : Math.random() < 0.7 ? 1 : 2;
      const r = layer === 0 ? Math.random() * 1.1 + 0.6 : layer === 1 ? Math.random() * 1.6 + 1.6 : Math.random() * 3 + 3.5;
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : -10 - Math.random() * 40,
        r,
        layer,
        vy: (layer + 1) * 0.35 + Math.random() * 0.5,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.008 + Math.random() * 0.018,
        alpha: layer === 0 ? 0.35 + Math.random() * 0.25 : layer === 1 ? 0.6 + Math.random() * 0.3 : 0.85,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.02,
        crystal: layer === 2 && Math.random() < 0.6,
      };
    };

    const flakes = Array.from({ length: Math.round(base) }, () => makeFlake(true));

    const drawCrystal = (f) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.strokeStyle = `rgba(235, 245, 255, ${f.alpha})`;
      ctx.lineWidth = 1.1;
      ctx.lineCap = 'round';
      const R = f.r * 1.6;
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -R);
        ctx.moveTo(0, -R * 0.55);
        ctx.lineTo(-R * 0.28, -R * 0.78);
        ctx.moveTo(0, -R * 0.55);
        ctx.lineTo(R * 0.28, -R * 0.78);
        ctx.stroke();
      }
      ctx.restore();
    };

    const render = () => {
      ctx.clearRect(0, 0, w, h);
      wind += (targetWind - wind) * 0.02;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.sway += f.swaySpeed;
        f.y += f.vy;
        f.x += Math.sin(f.sway) * (0.3 + f.layer * 0.25) + wind * (f.layer + 1) * 0.6;
        f.rot += f.vr;

        // cursor repulsion (near layers only)
        if (f.layer > 0) {
          const dx = f.x - mouse.x;
          const dy = f.y - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 9000) {
            const d = Math.sqrt(d2) || 1;
            const force = (1 - d / 95) * 2.2;
            f.x += (dx / d) * force;
            f.y += (dy / d) * force * 0.6;
          }
        }

        if (f.y > h + 10 || f.x < -30 || f.x > w + 30) {
          Object.assign(f, makeFlake(false));
          if (wind > 0.4) f.x = Math.random() * w * 0.6 - 30;
          if (wind < -0.4) f.x = w * 0.4 + Math.random() * w * 0.6 + 30;
        }

        if (f.crystal) {
          drawCrystal(f);
        } else {
          ctx.beginPath();
          ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
          if (f.layer === 2) {
            ctx.shadowColor = 'rgba(200, 225, 255, 0.8)';
            ctx.shadowBlur = 8;
          }
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }
      raf = requestAnimationFrame(render);
    };

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      targetWind = ((e.clientX / window.innerWidth) - 0.5) * 2.2;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
      targetWind = 0;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    if (reduced) {
      // draw a single static frame
      flakes.forEach((f) => {
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${f.alpha})`;
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      render();
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`${fixed ? 'fixed' : 'absolute'} inset-0 w-full h-full pointer-events-none ${className}`}
    />
  );
}
