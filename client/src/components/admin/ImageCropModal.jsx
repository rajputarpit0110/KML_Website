import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { X, ZoomIn, ZoomOut, RotateCw, RefreshCcw, Check, Move } from 'lucide-react';

/**
 * LinkedIn / GitHub style image cropper.
 * Drag to reposition, zoom with the slider / mouse wheel / pinch, rotate in 90° steps.
 * Calls onConfirm(blob) with the cropped image (square by default, `outputSize` px).
 *
 * Props:
 *  - src:        object URL or image URL to crop
 *  - aspect:     width / height of the crop area (1 = square)
 *  - shape:      'round' | 'rect' (round only changes the guide; the output stays rectangular)
 *  - outputSize: width of the output image in px (height = outputSize / aspect)
 */
const MIN_ZOOM = 1;
const MAX_ZOOM = 4;

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('blob:') && !src.startsWith('data:')) img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

// Rotate an image by 90° steps into a canvas so the crop math can stay rotation-free.
const rotatedCanvas = (img, quarterTurns) => {
  const turns = ((quarterTurns % 4) + 4) % 4;
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const c = document.createElement('canvas');
  c.width = turns % 2 ? h : w;
  c.height = turns % 2 ? w : h;
  const ctx = c.getContext('2d');
  ctx.translate(c.width / 2, c.height / 2);
  ctx.rotate((turns * Math.PI) / 2);
  ctx.drawImage(img, -w / 2, -h / 2);
  return c;
};

export default function ImageCropModal({
  src,
  isOpen,
  onCancel,
  onConfirm,
  aspect = 1,
  shape = 'round',
  outputSize = 800,
  title = 'Adjust photo',
  confirmLabel = 'Save photo',
  busy = false,
  onSkip, // optional: "Use original" (keeps the image uncropped)
}) {
  const viewportRef = useRef(null);
  const [source, setSource] = useState(null); // HTMLImageElement | HTMLCanvasElement
  const [preview, setPreview] = useState(''); // displayable URL for the (rotated) source
  const [error, setError] = useState('');
  const [rotation, setRotation] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [box, setBox] = useState({ w: 320, h: 320 });
  const imgRef = useRef(null);
  const drag = useRef(null);
  const pinch = useRef(null);
  const pointers = useRef(new Map());

  // ---------- load + rotate ----------
  useEffect(() => {
    if (!isOpen || !src) return;
    let cancelled = false;
    setError('');
    loadImage(src)
      .then((img) => {
        if (cancelled) return;
        imgRef.current = img;
        setRotation(0);
        setZoom(1);
        setOffset({ x: 0, y: 0 });
        setSource(img);
        setPreview(src);
      })
      .catch(() => !cancelled && setError('Could not load this image.'));
    return () => {
      cancelled = true;
    };
  }, [isOpen, src]);

  useEffect(() => {
    if (!imgRef.current || rotation === 0) {
      if (imgRef.current) {
        setSource(imgRef.current);
        setPreview(src);
      }
      return;
    }
    try {
      const c = rotatedCanvas(imgRef.current, rotation);
      setSource(c);
      setPreview(c.toDataURL('image/jpeg', 0.92));
    } catch {
      setError('This image cannot be rotated (blocked by its host).');
    }
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, [rotation, src]);

  // ---------- viewport size ----------
  useLayoutEffect(() => {
    if (!isOpen) return;
    const el = viewportRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      setBox({ w, h: w / aspect });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isOpen, aspect, source]);

  const natW = source ? source.naturalWidth || source.width : 1;
  const natH = source ? source.naturalHeight || source.height : 1;
  const baseScale = Math.max(box.w / natW, box.h / natH); // "cover" at zoom 1
  const scale = baseScale * zoom;
  const dispW = natW * scale;
  const dispH = natH * scale;

  const clamp = useCallback(
    (o, s = scale) => {
      const maxX = Math.max(0, (natW * s - box.w) / 2);
      const maxY = Math.max(0, (natH * s - box.h) / 2);
      return { x: Math.min(maxX, Math.max(-maxX, o.x)), y: Math.min(maxY, Math.max(-maxY, o.y)) };
    },
    [scale, natW, natH, box.w, box.h]
  );

  const applyZoom = useCallback(
    (next) => {
      const z = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next));
      const s = baseScale * z;
      setOffset((o) => clamp({ x: (o.x * s) / scale, y: (o.y * s) / scale }, s));
      setZoom(z);
    },
    [baseScale, scale, clamp]
  );

  // keep the image covering the frame when the viewport resizes
  useEffect(() => {
    setOffset((o) => clamp(o));
  }, [box.w, box.h, clamp]);

  // ---------- pointer handling (drag + pinch) ----------
  const onPointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom };
      drag.current = null;
    } else {
      drag.current = { x: e.clientX, y: e.clientY, start: offset };
    }
  };
  const onPointerMove = (e) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch.current && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      applyZoom(pinch.current.zoom * (d / pinch.current.dist));
    } else if (drag.current) {
      const dx = e.clientX - drag.current.x;
      const dy = e.clientY - drag.current.y;
      setOffset(clamp({ x: drag.current.start.x + dx, y: drag.current.start.y + dy }));
    }
  };
  const onPointerUp = (e) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 0) drag.current = null;
  };

  // wheel zoom (non-passive so the page doesn't scroll)
  useEffect(() => {
    const el = viewportRef.current;
    if (!el || !isOpen) return;
    const onWheel = (e) => {
      e.preventDefault();
      applyZoom(zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [isOpen, zoom, applyZoom]);

  // keyboard: arrows pan, +/- zoom, Esc cancels
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onCancel?.();
      const step = e.shiftKey ? 30 : 8;
      const moves = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
      if (moves[e.key] && document.activeElement === viewportRef.current) {
        e.preventDefault();
        setOffset((o) => clamp({ x: o.x + moves[e.key][0], y: o.y + moves[e.key][1] }));
      }
      if ((e.key === '+' || e.key === '=') && document.activeElement === viewportRef.current) applyZoom(zoom + 0.1);
      if (e.key === '-' && document.activeElement === viewportRef.current) applyZoom(zoom - 0.1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onCancel, clamp, applyZoom, zoom]);

  // ---------- export ----------
  const [exporting, setExporting] = useState(false);
  const handleConfirm = async () => {
    if (!source) return;
    setExporting(true);
    try {
      const left = box.w / 2 - dispW / 2 + offset.x;
      const top = box.h / 2 - dispH / 2 + offset.y;
      const sx = -left / scale;
      const sy = -top / scale;
      const sw = box.w / scale;
      const sh = box.h / scale;
      const outW = Math.round(Math.min(outputSize, sw));
      const outH = Math.round(outW / aspect);
      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, outW, outH);
      ctx.drawImage(source, sx, sy, sw, sh, 0, 0, outW, outH);
      const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.9));
      if (!blob) throw new Error('empty');
      await onConfirm(blob);
    } catch {
      setError('Could not crop this image. Try uploading it from your computer instead.');
    } finally {
      setExporting(false);
    }
  };

  const reset = () => {
    setRotation(0);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  if (!isOpen) return null;
  const working = busy || exporting;

  return (
    <div className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="w-full max-w-md rounded-2xl bg-[#111113] text-white border border-zinc-800 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between">
          <h3 className="font-display font-bold text-lg">{title}</h3>
          <button type="button" onClick={onCancel} className="p-2 rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          <div
            ref={viewportRef}
            tabIndex={0}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="relative w-full overflow-hidden rounded-xl bg-zinc-900 cursor-grab active:cursor-grabbing select-none touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
            style={{ height: box.h }}
            aria-label="Drag to reposition the image. Use the mouse wheel or plus and minus keys to zoom."
          >
            {preview && !error && (
              <img
                src={preview}
                alt=""
                draggable={false}
                className="absolute top-0 left-0 max-w-none pointer-events-none"
                style={{
                  width: dispW,
                  height: dispH,
                  transform: `translate(${box.w / 2 - dispW / 2 + offset.x}px, ${box.h / 2 - dispH / 2 + offset.y}px)`,
                }}
              />
            )}
            {/* dimmed outside + guide */}
            <div className="absolute inset-0 pointer-events-none">
              <div
                className={`absolute inset-0 ${shape === 'round' ? 'rounded-full' : 'rounded-xl'} ring-2 ring-white/90`}
                style={{ boxShadow: '0 0 0 9999px rgba(0,0,0,0.6)' }}
              />
              {/* rule-of-thirds guide */}
              <div className="absolute inset-0 opacity-30">
                <div className="absolute left-1/3 inset-y-0 w-px bg-white" />
                <div className="absolute left-2/3 inset-y-0 w-px bg-white" />
                <div className="absolute top-1/3 inset-x-0 h-px bg-white" />
                <div className="absolute top-2/3 inset-x-0 h-px bg-white" />
              </div>
            </div>
            {!preview && !error && <div className="absolute inset-0 flex items-center justify-center text-sm text-zinc-400">Loading image…</div>}
            {error && <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-red-300">{error}</div>}
          </div>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-zinc-400">
            <Move className="w-3.5 h-3.5" /> Drag to reposition · scroll or pinch to zoom
          </p>

          <div className="mt-4 flex items-center gap-3">
            <button type="button" onClick={() => applyZoom(zoom - 0.2)} className="p-2 rounded-lg hover:bg-zinc-800 text-zinc-300" aria-label="Zoom out">
              <ZoomOut className="w-4 h-4" />
            </button>
            <input
              type="range"
              min={MIN_ZOOM}
              max={MAX_ZOOM}
              step={0.01}
              value={zoom}
              onChange={(e) => applyZoom(parseFloat(e.target.value))}
              className="flex-1 accent-red-600"
              aria-label="Zoom"
            />
            <button type="button" onClick={() => applyZoom(zoom + 0.2)} className="p-2 rounded-lg hover:bg-zinc-800 text-zinc-300" aria-label="Zoom in">
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setRotation((r) => (r + 1) % 4)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-zinc-300 hover:bg-zinc-800"
            >
              <RotateCw className="w-3.5 h-3.5" /> Rotate
            </button>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-zinc-300 hover:bg-zinc-800"
            >
              <RefreshCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>

        <div className="px-5 py-4 border-t border-zinc-800 flex justify-end gap-2">
          {onSkip && (
            <button type="button" onClick={onSkip} disabled={working} className="mr-auto px-3 py-2 rounded-lg text-sm font-semibold text-zinc-400 hover:text-white hover:bg-zinc-800">
              Use original
            </button>
          )}
          <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-semibold text-zinc-300 hover:bg-zinc-800">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!source || !!error || working}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-700 hover:bg-red-600 text-sm font-semibold disabled:opacity-50"
          >
            <Check className="w-4 h-4" /> {working ? 'Saving…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
