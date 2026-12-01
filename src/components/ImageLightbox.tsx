import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface ImageLightboxProps {
  images: string[];
  initialIndex: number;
  title: string;
  onClose: () => void;
}

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const DOUBLE_TAP_SCALE = 2;

export const ImageLightbox: React.FC<ImageLightboxProps> = ({
  images,
  initialIndex,
  title,
  onClose,
}) => {
  const [currentIndex, setCurrentIndex] = useState(() =>
    Math.max(0, Math.min(initialIndex, images.length - 1))
  );
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [swipeOffsetX, setSwipeOffsetX] = useState(0);
  const [isGestureActive, setIsGestureActive] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const gestureRef = useRef<{
    mode: 'none' | 'pan' | 'pinch' | 'swipe';
    startX: number;
    startY: number;
    startPanX: number;
    startPanY: number;
    startDistance: number;
    startScale: number;
    moved: boolean;
  }>({
    mode: 'none',
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
    startDistance: 0,
    startScale: 1,
    moved: false,
  });
  const lastTapRef = useRef<{ time: number; x: number; y: number }>({
    time: 0,
    x: 0,
    y: 0,
  });

  const isZoomed = scale > 1.02;

  const clampPan = useCallback(
    (x: number, y: number, targetScale: number) => {
      if (targetScale <= 1.01) return { x: 0, y: 0 };
      const rect = stageRef.current?.getBoundingClientRect();
      const maxX = rect ? ((targetScale - 1) * rect.width) / 2 : 300;
      const maxY = rect ? ((targetScale - 1) * rect.height) / 2 : 300;
      return {
        x: Math.max(-maxX, Math.min(maxX, x)),
        y: Math.max(-maxY, Math.min(maxY, y)),
      };
    },
    []
  );

  const resetZoom = useCallback(() => {
    setScale(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const goToIndex = useCallback(
    (nextIndex: number) => {
      if (images.length <= 1) return;
      const bounded = (nextIndex + images.length) % images.length;
      setCurrentIndex(bounded);
      setScale(1);
      setPan({ x: 0, y: 0 });
      setSwipeOffsetX(0);
    },
    [images.length]
  );

  const zoomTo = useCallback(
    (nextScale: number, focusX?: number, focusY?: number) => {
      const clampedScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, nextScale));
      if (clampedScale <= 1.02) {
        setScale(1);
        setPan({ x: 0, y: 0 });
        return;
      }

      if (
        focusX !== undefined &&
        focusY !== undefined &&
        stageRef.current &&
        scale <= 1.02
      ) {
        const rect = stageRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const offsetX = (centerX - focusX) * (clampedScale - 1) * 0.6;
        const offsetY = (centerY - focusY) * (clampedScale - 1) * 0.6;
        setScale(clampedScale);
        setPan(clampPan(offsetX, offsetY, clampedScale));
        return;
      }

      setScale(clampedScale);
      setPan((prev) => clampPan(prev.x, prev.y, clampedScale));
    },
    [clampPan, scale]
  );

  const handleZoomIn = useCallback(() => {
    zoomTo(scale + 0.5);
  }, [scale, zoomTo]);

  const handleZoomOut = useCallback(() => {
    zoomTo(scale - 0.5);
  }, [scale, zoomTo]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowRight') {
        goToIndex(currentIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        goToIndex(currentIndex - 1);
      } else if (e.key === '+' || e.key === '=') {
        handleZoomIn();
      } else if (e.key === '-') {
        handleZoomOut();
      } else if (e.key === '0') {
        resetZoom();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentIndex, goToIndex, handleZoomIn, handleZoomOut, onClose, resetZoom]);

  const getTouchDistance = (touches: React.TouchList) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.hypot(dx, dy);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      setIsGestureActive(true);
      gestureRef.current = {
        mode: 'pinch',
        startX: (e.touches[0].clientX + e.touches[1].clientX) / 2,
        startY: (e.touches[0].clientY + e.touches[1].clientY) / 2,
        startPanX: pan.x,
        startPanY: pan.y,
        startDistance: getTouchDistance(e.touches),
        startScale: scale,
        moved: true,
      };
      return;
    }

    if (e.touches.length === 1) {
      const touch = e.touches[0];
      setIsGestureActive(true);
      gestureRef.current = {
        mode: isZoomed ? 'pan' : 'swipe',
        startX: touch.clientX,
        startY: touch.clientY,
        startPanX: pan.x,
        startPanY: pan.y,
        startDistance: 0,
        startScale: scale,
        moved: false,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const g = gestureRef.current;

    if (e.touches.length === 2 && g.mode === 'pinch') {
      e.preventDefault();
      const dist = getTouchDistance(e.touches);
      if (g.startDistance > 0) {
        const nextScale = Math.max(
          MIN_SCALE,
          Math.min(MAX_SCALE, g.startScale * (dist / g.startDistance))
        );
        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        const dx = midX - g.startX;
        const dy = midY - g.startY;
        setScale(nextScale);
        setPan(clampPan(g.startPanX + dx, g.startPanY + dy, nextScale));
      }
      return;
    }

    if (e.touches.length === 1) {
      const touch = e.touches[0];
      const dx = touch.clientX - g.startX;
      const dy = touch.clientY - g.startY;

      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
        g.moved = true;
      }

      if (g.mode === 'pan') {
        e.preventDefault();
        setPan(clampPan(g.startPanX + dx, g.startPanY + dy, scale));
      } else if (g.mode === 'swipe' && images.length > 1) {
        if (Math.abs(dx) > Math.abs(dy)) {
          e.preventDefault();
          setSwipeOffsetX(dx * 0.45);
        }
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const g = gestureRef.current;

    if (e.touches.length === 1 && g.mode === 'pinch') {
      // Transition smoothly from 2-finger pinch to 1-finger pan
      const touch = e.touches[0];
      gestureRef.current = {
        mode: scale > 1.02 ? 'pan' : 'none',
        startX: touch.clientX,
        startY: touch.clientY,
        startPanX: pan.x,
        startPanY: pan.y,
        startDistance: 0,
        startScale: scale,
        moved: true,
      };
      return;
    }

    setIsGestureActive(false);

    if (g.mode === 'swipe' && images.length > 1 && g.moved) {
      const changed = e.changedTouches[0];
      const dx = changed.clientX - g.startX;
      if (dx <= -48) {
        goToIndex(currentIndex + 1);
        gestureRef.current.mode = 'none';
        return;
      }
      if (dx >= 48) {
        goToIndex(currentIndex - 1);
        gestureRef.current.mode = 'none';
        return;
      }
    }

    setSwipeOffsetX(0);

    // Double-tap detection on touch end when finger did not drag
    if (!g.moved && e.changedTouches.length === 1) {
      const touch = e.changedTouches[0];
      const now = Date.now();
      const prev = lastTapRef.current;
      const timeDiff = now - prev.time;
      const distDiff = Math.hypot(touch.clientX - prev.x, touch.clientY - prev.y);

      if (timeDiff > 0 && timeDiff < 300 && distDiff < 32) {
        if (isZoomed) {
          resetZoom();
        } else {
          zoomTo(DOUBLE_TAP_SCALE, touch.clientX, touch.clientY);
        }
        lastTapRef.current = { time: 0, x: 0, y: 0 };
      } else {
        lastTapRef.current = { time: now, x: touch.clientX, y: touch.clientY };
      }
    }

    gestureRef.current.mode = 'none';
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    e.preventDefault();
    setIsGestureActive(true);
    gestureRef.current = {
      mode: 'pan',
      startX: e.clientX,
      startY: e.clientY,
      startPanX: pan.x,
      startPanY: pan.y,
      startDistance: 0,
      startScale: scale,
      moved: false,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    if (g.mode !== 'pan') return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      g.moved = true;
    }
    setPan(clampPan(g.startPanX + dx, g.startPanY + dy, scale));
  };

  const handleMouseUp = () => {
    if (gestureRef.current.mode === 'pan') {
      gestureRef.current.mode = 'none';
      setIsGestureActive(false);
    }
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isZoomed) {
      resetZoom();
    } else {
      zoomTo(DOUBLE_TAP_SCALE, e.clientX, e.clientY);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.35 : -0.35;
    zoomTo(scale + delta);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-black text-white select-none"
      role="dialog"
      aria-modal="true"
      aria-label={`Full screen photo viewer for ${title}`}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Top Bar: Counter Top-Left & Clear X Close Top-Right */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between bg-gradient-to-b from-black/80 via-black/40 to-transparent px-4 py-3.5 sm:px-6">
        <div
          aria-live="polite"
          className="pointer-events-auto rounded-xl bg-white/15 px-3.5 py-1.5 text-sm font-bold tracking-wide text-white backdrop-blur-md tabular-nums"
        >
          {currentIndex + 1} / {images.length}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close full-screen viewer"
          className="pointer-events-auto flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-white"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      {/* Main Interactive Photo Stage */}
      <div
        ref={stageRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onDoubleClick={handleDoubleClick}
        onWheel={handleWheel}
        className={`relative flex flex-1 items-center justify-center overflow-hidden touch-none ${
          isZoomed ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
        }`}
      >
        <img
          src={images[currentIndex]}
          alt={`${title} - Photo ${currentIndex + 1} of ${images.length}`}
          draggable={false}
          referrerPolicy="no-referrer"
          style={{
            transform: `translate3d(${pan.x + swipeOffsetX}px, ${pan.y}px, 0) scale(${scale})`,
          }}
          className={`max-h-full max-w-full object-contain pointer-events-none ${
            isGestureActive
              ? 'transition-none'
              : 'transition-transform duration-200 ease-out'
          }`}
        />

        {/* Next / Previous Navigation Arrows */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToIndex(currentIndex - 1);
              }}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 z-20 flex min-h-[46px] min-w-[46px] -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-colors hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-white sm:left-5"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToIndex(currentIndex + 1);
              }}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 z-20 flex min-h-[46px] min-w-[46px] -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-colors hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-white sm:right-5"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}
      </div>

      {/* Bottom Floating Zoom Controls (+ / - / Reset) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-4 pb-5 pt-8">
        <div className="pointer-events-auto flex items-center gap-1.5 rounded-2xl border border-white/15 bg-black/70 p-1.5 backdrop-blur-md">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={scale <= MIN_SCALE}
            aria-label="Zoom out"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-white transition-colors hover:bg-white/15 disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <ZoomOut className="h-5 w-5" />
          </button>

          <span className="min-w-[54px] text-center text-xs font-bold text-stone-200 tabular-nums">
            {Math.round(scale * 100)}%
          </span>

          <button
            type="button"
            onClick={handleZoomIn}
            disabled={scale >= MAX_SCALE}
            aria-label="Zoom in"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-white transition-colors hover:bg-white/15 disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <ZoomIn className="h-5 w-5" />
          </button>

          <div className="mx-0.5 h-6 w-px bg-white/20" aria-hidden="true" />

          <button
            type="button"
            onClick={resetZoom}
            disabled={!isZoomed}
            aria-label="Reset zoom"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-white transition-colors hover:bg-white/15 disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
        </div>

        <p className="text-[11px] font-medium text-stone-300 text-center">
          {isZoomed
            ? 'Drag to pan · Double-tap to reset'
            : images.length > 1
            ? 'Double-tap or pinch to zoom · Swipe left/right for more photos'
            : 'Double-tap or pinch to zoom'}
        </p>
      </div>
    </div>
  );
};
