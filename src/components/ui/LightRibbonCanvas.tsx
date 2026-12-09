import React, { useEffect, useRef } from 'react';
import { useUiStore } from '@/store/useUiStore';

interface LightRibbonCanvasProps {
  className?: string;
  intensity?: number;
}

const VERTEX_SHADER_SOURCE = `
attribute vec2 a_position;
varying vec2 v_uv;

void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SOURCE = `
precision highp float;

varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_resolution;
uniform float u_isDark;
uniform float u_intensity;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float ribbonY(float x, float t, float offset) {
  float slope = -0.14 * (x - 0.5);
  float primary = 0.135 * sin(x * 2.65 - t * 0.65 + offset);
  float secondary = 0.068 * sin(x * 4.85 + t * 0.42 - offset * 1.4);
  float tertiary = 0.026 * cos(x * 7.5 - t * 0.9 + offset * 0.7);
  return 0.52 + slope + primary + secondary + tertiary;
}

void main() {
  vec2 uv = v_uv;
  float t = u_time * 0.34;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);

  // Subtle folded wave thickness & fan spread across X
  float fold = 0.058 + 0.042 * sin(uv.x * 3.2 - t * 0.5);
  float rayFan = 1.0 + 0.38 * cos(uv.x * 5.2 + t * 0.35);

  // Chromatic split offsets along the ribbon spine
  float yR = ribbonY(uv.x, t, 0.16);
  float yG = ribbonY(uv.x, t, 0.0);
  float yB = ribbonY(uv.x, t, -0.18);

  float dR = abs(uv.y - yR);
  float dG = abs(uv.y - yG);
  float dB = abs(uv.y - yB);

  // Traveling luminous pulse gliding left-to-right
  float pulse = 0.58 + 0.42 * sin(uv.x * 3.8 - t * 1.25);
  float waveWidth = mix(0.055, 0.125, pulse) * rayFan;

  // Multi-band veil + bright central caustic ridge
  float veilR = exp(-dR / (waveWidth * 1.45));
  float veilG = exp(-dG / (waveWidth * 1.32));
  float veilB = exp(-dB / (waveWidth * 1.55));

  float core = exp(-dG / (fold * 0.36)) * (0.72 + 0.28 * pulse);
  float crestWidth = mix(0.016, 0.036, u_isDark);
  float crest = exp(-dG / crestWidth) * (0.65 + 0.35 * pulse);

  // Smooth horizontal & vertical edge fade so canvas boundaries never clip harshly
  float edgeFadeX = smoothstep(0.0, 0.12, uv.x) * smoothstep(1.0, 0.88, uv.x);
  float edgeFadeY = smoothstep(0.0, 0.14, uv.y) * smoothstep(1.0, 0.86, uv.y);
  float mask = edgeFadeX * edgeFadeY;

  // Light Mode: rich warm sunset-orange, peach-amber, coral-rose & soft-indigo dispersion
  vec3 lightBand =
    vec3(0.910, 0.370, 0.140) * veilR * 1.05 +
    vec3(0.970, 0.560, 0.240) * veilG * 0.85 +
    vec3(0.890, 0.360, 0.580) * veilB * 0.78 +
    vec3(0.490, 0.440, 0.930) * veilB * (0.48 * (1.0 - pulse));
  vec3 lightCore = vec3(0.96, 0.48, 0.22) * crest * 0.72;
  vec3 lightCol = clamp(lightBand + lightCore, 0.0, 1.0);

  // Dark Mode: calmer, atmospheric Wayglim Sunset Valley dispersion
  vec3 darkBand =
    vec3(1.000, 0.604, 0.353) * veilR * 0.72 +
    vec3(0.957, 0.416, 0.608) * veilG * 0.54 +
    vec3(0.490, 0.827, 0.988) * veilB * 0.42 +
    vec3(0.655, 0.545, 0.980) * veilB * (0.34 * (1.0 - pulse));
  vec3 darkCore = vec3(1.0, 0.96, 0.90) * crest * 0.22;
  vec3 darkCol = clamp(darkBand + darkCore, 0.0, 1.0);

  vec3 col = mix(lightCol, darkCol, u_isDark);

  // Fine drifting sparkle grain clustered strictly along the bright core
  vec2 grainUv = vec2(uv.x * aspect * 150.0, uv.y * 150.0);
  vec2 drift = vec2(cos(t * 0.25), sin(t * 0.25)) * 18.0;
  float n = hash21(floor(grainUv + drift));
  float sparkle = smoothstep(0.93, 0.998, n) * pow(clamp(core + crest * 0.5, 0.0, 1.0), 2.1);
  vec3 sparkleTint = mix(vec3(0.92, 0.38, 0.14), vec3(1.0, 0.95, 0.88), u_isDark);
  col += sparkleTint * sparkle * mix(0.75, 0.38, u_isDark);

  float baseAlpha = clamp((veilG * 0.44 + core * 0.38 + crest * 0.26 + sparkle * 0.26) * mask, 0.0, 1.0);
  float alpha = clamp(baseAlpha * mix(0.86, 0.42, u_isDark) * u_intensity, 0.0, 0.9);

  // Output premultiplied RGBA for clean blending over light & dark canvases
  gl_FragColor = vec4(col * alpha, alpha);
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

function render2DFallback(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  isDark: boolean,
  intensity: number,
) {
  ctx.clearRect(0, 0, width, height);
  if (width === 0 || height === 0) return;

  const t = timeSec * 0.34;
  const bands = isDark
    ? [
        { offset: 0.16, color: 'rgba(255, 154, 90, 0.15)', blur: 34, lineWidth: 28 },
        { offset: 0.0, color: 'rgba(244, 106, 155, 0.12)', blur: 22, lineWidth: 16 },
        { offset: -0.18, color: 'rgba(125, 211, 252, 0.10)', blur: 26, lineWidth: 18 },
      ]
    : [
        { offset: 0.16, color: 'rgba(232, 106, 51, 0.36)', blur: 32, lineWidth: 30 },
        { offset: 0.0, color: 'rgba(255, 170, 92, 0.30)', blur: 20, lineWidth: 18 },
        { offset: -0.18, color: 'rgba(154, 139, 246, 0.24)', blur: 26, lineWidth: 20 },
      ];

  ctx.save();
  ctx.globalAlpha = Math.min(1, Math.max(0.2, intensity));

  for (const band of bands) {
    ctx.beginPath();
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const nx = i / steps;
      const x = nx * width;
      const ny =
        0.52 -
        0.14 * (nx - 0.5) +
        0.135 * Math.sin(nx * 2.65 - t * 0.65 + band.offset) +
        0.068 * Math.sin(nx * 4.85 + t * 0.42 - band.offset * 1.4);
      const y = (1 - ny) * height;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = band.color;
    ctx.lineWidth = band.lineWidth;
    ctx.lineCap = 'round';
    ctx.filter = `blur(${band.blur}px)`;
    ctx.stroke();
  }

  ctx.restore();
}

export const LightRibbonCanvas: React.FC<LightRibbonCanvasProps> = ({
  className = '',
  intensity = 1,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const theme = useUiStore((s) => s.theme);
  const isDarkRef = useRef(theme === 'dark');
  const intensityRef = useRef(intensity);

  useEffect(() => {
    isDarkRef.current = theme === 'dark';
  }, [theme]);

  useEffect(() => {
    intensityRef.current = intensity;
  }, [intensity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId: number | null = null;
    let isVisible = true;
    let isTabVisible = typeof document !== 'undefined' ? !document.hidden : true;
    const startMs = performance.now();

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: 'low-power',
    });

    let cleanupWebGL: (() => void) | null = null;
    let drawFrame: (elapsedSec: number) => void;

    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
      const program = vs && fs ? gl.createProgram() : null;

      if (program && vs && fs) {
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);

        if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.useProgram(program);

          const posLoc = gl.getAttribLocation(program, 'a_position');
          const buffer = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW,
          );
          gl.enableVertexAttribArray(posLoc);
          gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

          const uTime = gl.getUniformLocation(program, 'u_time');
          const uRes = gl.getUniformLocation(program, 'u_resolution');
          const uIsDark = gl.getUniformLocation(program, 'u_isDark');
          const uIntensity = gl.getUniformLocation(program, 'u_intensity');

          gl.clearColor(0, 0, 0, 0);

          drawFrame = (elapsedSec: number) => {
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.useProgram(program);
            gl.uniform1f(uTime, elapsedSec);
            gl.uniform2f(uRes, canvas.width, canvas.height);
            gl.uniform1f(uIsDark, isDarkRef.current ? 1.0 : 0.0);
            gl.uniform1f(uIntensity, intensityRef.current);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
          };

          cleanupWebGL = () => {
            gl.deleteBuffer(buffer);
            gl.deleteProgram(program);
            gl.deleteShader(vs);
            gl.deleteShader(fs);
          };
        } else {
          if (vs) gl.deleteShader(vs);
          if (fs) gl.deleteShader(fs);
          gl.deleteProgram(program);
          const ctx2d = canvas.getContext('2d');
          drawFrame = (elapsedSec: number) => {
            if (ctx2d) {
              render2DFallback(
                ctx2d,
                canvas.width,
                canvas.height,
                elapsedSec,
                isDarkRef.current,
                intensityRef.current,
              );
            }
          };
        }
      } else {
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
        const ctx2d = canvas.getContext('2d');
        drawFrame = (elapsedSec: number) => {
          if (ctx2d) {
            render2DFallback(
              ctx2d,
              canvas.width,
              canvas.height,
              elapsedSec,
              isDarkRef.current,
              intensityRef.current,
            );
          }
        };
      }
    } else {
      const ctx2d = canvas.getContext('2d');
      drawFrame = (elapsedSec: number) => {
        if (ctx2d) {
          render2DFallback(
            ctx2d,
            canvas.width,
            canvas.height,
            elapsedSec,
            isDarkRef.current,
            intensityRef.current,
          );
        }
      };
    }

    const updateSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const nextW = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const nextH = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
      if (prefersReducedMotion) {
        drawFrame(2.4);
      }
    };

    const tick = (now: number) => {
      if (!isVisible || !isTabVisible || prefersReducedMotion) {
        rafId = null;
        return;
      }
      drawFrame((now - startMs) / 1000);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (prefersReducedMotion) {
        drawFrame(2.4);
        return;
      }
      if (rafId === null && isVisible && isTabVisible) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(canvas);
    updateSize();

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry?.isIntersecting ?? true);
        if (isVisible && isTabVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 },
    );
    intersectionObserver.observe(canvas);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isVisible && isTabVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    startLoop();

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      cleanupWebGL?.();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
};
