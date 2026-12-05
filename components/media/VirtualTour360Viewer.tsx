'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Compass,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Move,
} from 'lucide-react';
import type { PanoramaScene } from '@/lib/media/panorama';

interface VirtualTour360ViewerProps {
  scenes: PanoramaScene[];
  title?: string;
}

const VERT_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAG_SHADER = `
  precision highp float;
  uniform sampler2D u_tex;
  uniform float u_yaw;
  uniform float u_pitch;
  uniform float u_fov;
  uniform float u_aspect;
  varying vec2 v_uv;

  const float PI = 3.14159265359;

  void main() {
    float tanHalfFov = tan(u_fov * 0.5);
    vec3 dir = normalize(vec3(
      v_uv.x * u_aspect * tanHalfFov,
      v_uv.y * tanHalfFov,
      1.0
    ));

    // Pitch around X
    float cp = cos(u_pitch);
    float sp = sin(u_pitch);
    vec3 dirP = vec3(dir.x, dir.y * cp - dir.z * sp, dir.y * sp + dir.z * cp);

    // Yaw around Y
    float cy = cos(u_yaw);
    float sy = sin(u_yaw);
    vec3 dirW = vec3(dirP.x * cy + dirP.z * sy, dirP.y, -dirP.x * sy + dirP.z * cy);

    float lon = atan(dirW.x, dirW.z);
    float lat = asin(clamp(dirW.y, -1.0, 1.0));

    float u = fract(lon / (2.0 * PI) + 0.5);
    float v = clamp(0.5 - lat / PI, 0.001, 0.999);
    gl_FragColor = texture2D(u_tex, vec2(u, v));
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * Downscales an HTMLImageElement onto an offscreen canvas so it never exceeds GPU MAX_TEXTURE_SIZE.
 */
function prepareTextureSource(img: HTMLImageElement, maxDim: number): HTMLCanvasElement | HTMLImageElement {
  if (img.naturalWidth <= maxDim && img.naturalHeight <= maxDim) {
    return img;
  }
  const scale = Math.min(maxDim / img.naturalWidth, maxDim / img.naturalHeight);
  const c = document.createElement('canvas');
  c.width = Math.max(2, Math.floor(img.naturalWidth * scale));
  c.height = Math.max(2, Math.floor(img.naturalHeight * scale));
  const ctx = c.getContext('2d');
  if (!ctx) return img;
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

export default function VirtualTour360Viewer({
  scenes,
  title = 'Tur Virtual 360°',
}: VirtualTour360ViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const webglCanvasRef = useRef<HTMLCanvasElement>(null);
  const fallbackCanvasRef = useRef<HTMLCanvasElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [renderMode, setRenderMode] = useState<'webgl' | '2d'>('webgl');
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');

  // Camera state in refs for 60fps animation loop without re-renders
  const camRef = useRef({ yaw: 0, pitch: 0, fovDeg: 75 });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });
  const autoRotateRef = useRef(true);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const currentScene = scenes[activeIndex] || scenes[0];

  useEffect(() => {
    if (!currentScene?.url) return;

    let rafId = 0;
    let cancelled = false;
    let glRef: WebGLRenderingContext | null = null;
    let texRef: WebGLTexture | null = null;
    let progRef: WebGLProgram | null = null;
    let bufRef: WebGLBuffer | null = null;

    setLoadState('loading');

    const img = new Image();
    if (/^https?:\/\//i.test(currentScene.url)) {
      img.crossOrigin = 'anonymous';
    }

    img.onerror = () => {
      if (!cancelled) setLoadState('error');
    };

    img.onload = () => {
      if (cancelled) return;

      let useWebGL = false;
      const glCanvas = webglCanvasRef.current;

      if (renderMode === 'webgl' && glCanvas) {
        const gl = glCanvas.getContext('webgl', { antialias: true, preserveDrawingBuffer: false });
        if (gl) {
          glRef = gl;
          const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SHADER);
          const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SHADER);
          if (vs && fs) {
            const program = gl.createProgram();
            if (program) {
              gl.attachShader(program, vs);
              gl.attachShader(program, fs);
              gl.linkProgram(program);
              gl.deleteShader(vs);
              gl.deleteShader(fs);

              if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
                progRef = program;
                gl.useProgram(program);

                const buf = gl.createBuffer();
                bufRef = buf;
                gl.bindBuffer(gl.ARRAY_BUFFER, buf);
                gl.bufferData(
                  gl.ARRAY_BUFFER,
                  new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
                  gl.STATIC_DRAW
                );
                const posLoc = gl.getAttribLocation(program, 'a_pos');
                gl.enableVertexAttribArray(posLoc);
                gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

                const maxTex = Math.min(4096, Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 4096);
                const texSource = prepareTextureSource(img, maxTex);

                const texture = gl.createTexture();
                texRef = texture;
                gl.activeTexture(gl.TEXTURE0);
                gl.bindTexture(gl.TEXTURE_2D, texture);
                gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

                try {
                  // Clear any prior GL errors before upload
                  while (gl.getError() !== gl.NO_ERROR) {}
                  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texSource);
                  if (gl.getError() === gl.NO_ERROR) {
                    const texLoc = gl.getUniformLocation(program, 'u_tex');
                    gl.uniform1i(texLoc, 0);
                    useWebGL = true;
                  }
                } catch {
                  useWebGL = false;
                }
              }
            }
          }
        }
      }

      if (!useWebGL && renderMode === 'webgl') {
        // Switch cleanly to dedicated 2D canvas element
        setRenderMode('2d');
        return;
      }

      setLoadState('ready');

      const activeCanvas = useWebGL ? webglCanvasRef.current : fallbackCanvasRef.current;
      if (!activeCanvas) return;
      const ctx2d = !useWebGL ? activeCanvas.getContext('2d') : null;

      let lastTs = performance.now();
      const render = (now: number) => {
        if (cancelled) return;
        const dt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;

        const rect = activeCanvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(2, Math.floor(rect.width * dpr));
        const h = Math.max(2, Math.floor(rect.height * dpr));
        if (activeCanvas.width !== w || activeCanvas.height !== h) {
          activeCanvas.width = w;
          activeCanvas.height = h;
        }

        if (autoRotateRef.current && !dragRef.current.active) {
          camRef.current.yaw += dt * 0.18;
        }

        if (useWebGL && glRef && progRef && texRef) {
          glRef.viewport(0, 0, w, h);
          glRef.useProgram(progRef);
          glRef.activeTexture(glRef.TEXTURE0);
          glRef.bindTexture(glRef.TEXTURE_2D, texRef);
          glRef.uniform1i(glRef.getUniformLocation(progRef, 'u_tex'), 0);
          glRef.uniform1f(glRef.getUniformLocation(progRef, 'u_yaw'), camRef.current.yaw);
          glRef.uniform1f(glRef.getUniformLocation(progRef, 'u_pitch'), camRef.current.pitch);
          glRef.uniform1f(
            glRef.getUniformLocation(progRef, 'u_fov'),
            (camRef.current.fovDeg * Math.PI) / 180
          );
          glRef.uniform1f(glRef.getUniformLocation(progRef, 'u_aspect'), w / h);
          glRef.drawArrays(glRef.TRIANGLES, 0, 6);
        } else if (ctx2d && img.width > 0 && img.height > 0) {
          const zoom = 75 / camRef.current.fovDeg;
          const drawH = h * Math.max(1, zoom);
          const drawW = (img.width / img.height) * drawH;
          const normYaw = (((camRef.current.yaw / (2 * Math.PI)) % 1) + 1) % 1;
          const offsetX = -(normYaw * drawW);
          const pitchShift = (camRef.current.pitch / 1.4) * (drawH - h) * 0.5;
          const y = (h - drawH) * 0.5 + pitchShift;

          ctx2d.clearRect(0, 0, w, h);
          ctx2d.drawImage(img, offsetX, y, drawW, drawH);
          if (offsetX + drawW < w) {
            ctx2d.drawImage(img, offsetX + drawW, y, drawW, drawH);
          }
          if (offsetX > 0) {
            ctx2d.drawImage(img, offsetX - drawW, y, drawW, drawH);
          }
        }

        rafId = requestAnimationFrame(render);
      };

      rafId = requestAnimationFrame(render);
    };

    img.src = currentScene.url;

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (glRef) {
        if (texRef) glRef.deleteTexture(texRef);
        if (bufRef) glRef.deleteBuffer(bufRef);
        if (progRef) glRef.deleteProgram(progRef);
      }
    };
  }, [currentScene?.url, renderMode]);

  if (!scenes || scenes.length === 0) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
    setHasInteracted(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;

    const sensitivity = (camRef.current.fovDeg / 75) * 0.0055;
    camRef.current.yaw -= dx * sensitivity;
    camRef.current.pitch = Math.max(-1.35, Math.min(1.35, camRef.current.pitch + dy * sensitivity));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleZoom = (delta: number) => {
    camRef.current.fovDeg = Math.max(40, Math.min(95, camRef.current.fovDeg + delta));
    setHasInteracted(true);
  };

  const handleReset = () => {
    camRef.current = { yaw: 0, pitch: 0, fovDeg: 75 };
  };

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial
    }
  };

  return (
    <div
      ref={containerRef}
      className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 sm:p-6 shadow-xs space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Compass className="w-5 h-5 text-emerald-500" />
          <span>{title}</span>
          <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
            360°
          </span>
        </h2>

        {scenes.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            {scenes.map((scene, idx) => (
              <button
                key={`${scene.rawUrl}-${idx}`}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  handleReset();
                }}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  idx === activeIndex
                    ? 'bg-[#0B192C] text-white dark:bg-emerald-600'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {scene.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="relative rounded-xl overflow-hidden bg-slate-950 h-72 sm:h-96 md:h-[420px] border border-slate-200 dark:border-slate-700 select-none">
        {renderMode === 'webgl' ? (
          <canvas
            ref={webglCanvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={(e) => {
              e.preventDefault();
              handleZoom(e.deltaY > 0 ? 5 : -5);
            }}
            className="w-full h-full block cursor-grab active:cursor-grabbing touch-none"
          />
        ) : (
          <canvas
            ref={fallbackCanvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={(e) => {
              e.preventDefault();
              handleZoom(e.deltaY > 0 ? 5 : -5);
            }}
            className="w-full h-full block cursor-grab active:cursor-grabbing touch-none"
          />
        )}

        {loadState === 'loading' && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/80 text-white text-xs font-semibold">
            Po ngarkohet pamja 360°...
          </div>
        )}

        {loadState === 'error' && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950 text-slate-300 text-xs px-4 text-center">
            Nuk u arrit të ngarkohej imazhi panoramik 360°.
          </div>
        )}

        {!hasInteracted && loadState !== 'error' && (
          <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 text-white text-[11px] font-semibold backdrop-blur-sm">
            <Move className="w-3.5 h-3.5 text-emerald-400" />
            <span>Tërhiqni për të rrotulluar 360°</span>
          </div>
        )}

        {/* Controls Bar */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-black/60 backdrop-blur-md p-1.5 rounded-xl border border-white/10">
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            title={autoRotate ? 'Ndalo rrotullimin automatik' : 'Fillo rrotullimin automatik'}
            aria-label={autoRotate ? 'Ndalo rrotullimin automatik' : 'Fillo rrotullimin automatik'}
            className="p-2 rounded-lg text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            {autoRotate ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => handleZoom(-10)}
            title="Afro (Zoom In)"
            aria-label="Afro"
            className="p-2 rounded-lg text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(10)}
            title="Largo (Zoom Out)"
            aria-label="Largo"
            className="p-2 rounded-lg text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            title="Rivendos pamjen"
            aria-label="Rivendos pamjen"
            className="p-2 rounded-lg text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Dil nga ekrani i plotë' : 'Ekran i plotë'}
            aria-label={isFullscreen ? 'Dil nga ekrani i plotë' : 'Ekran i plotë'}
            className="p-2 rounded-lg text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
