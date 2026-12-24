"use client";

import { useEffect, useRef } from "react";

const VERT = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// Domain-warped flowing grainy gradient shader inspired by reactbits.dev/c/backgrounds/grainient
// Light warm editorial palette blended seamlessly to #f9f8f5 edges, stirred organically by cursor movement!
const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform vec2 uVel;
uniform float uHover;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  // Cursor stir: soft swirl + directional pull following pointer velocity!
  vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0);
  vec2 diff = p - m;
  float dist = length(diff);
  float stir = exp(-dist * dist * 4.2) * uHover;
  float ang = stir * 1.15;
  mat2 swirl = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  p = m + swirl * diff - uVel * stir * 0.45;

  float t = uTime * 0.14;

  // Random-feeling multi-layer domain warp so gradients drift smoothly on their own
  vec2 q = vec2(
    fbm(p * 1.45 + vec2(t * 0.85, -t * 0.52)),
    fbm(p * 1.45 + vec2(5.2 - t * 0.62, 1.3 + t * 0.78))
  );
  vec2 r = vec2(
    fbm(p * 1.2 + 2.2 * q + vec2(1.7 + t * 0.4, 9.2 - t * 0.36)),
    fbm(p * 1.2 + 2.2 * q + vec2(8.3 - t * 0.48, 2.8 + t * 0.55))
  );

  float f = fbm(p * 1.15 + 1.85 * r + vec2(t * 0.25));

  // Soft light editorial palette harmonized with #f9f8f5 & signal orange (#ff5a1f)
  vec3 cBase    = vec3(0.976, 0.973, 0.961); // #f9f8f5
  vec3 cButter  = vec3(0.996, 0.914, 0.788); // soft warm cream-amber
  vec3 cApricot = vec3(1.000, 0.760, 0.620); // soft apricot
  vec3 cSignal  = vec3(1.000, 0.490, 0.285); // soft signal coral-orange
  vec3 cLilac   = vec3(0.918, 0.890, 0.955); // whisper-soft lavender contrast

  vec3 col = mix(cBase, cButter, smoothstep(0.18, 0.62, f));
  col = mix(col, cLilac, smoothstep(0.28, 0.78, q.y) * 0.55);
  col = mix(col, cApricot, smoothstep(0.38, 0.82, r.x) * 0.75);
  col = mix(col, cSignal, smoothstep(0.55, 0.92, f * 0.7 + r.y * 0.45) * 0.58);

  // Subtle warm highlight right under stirred cursor
  col = mix(col, cSignal, stir * 0.16);

  // Seamless vertical fade into #f9f8f5 at top & bottom boundaries
  float edgeY = smoothstep(0.0, 0.22, uv.y) * smoothstep(1.0, 0.78, uv.y);
  col = mix(cBase, col, edgeY * 0.9);

  // Crisp analog film grain (animated subtly)
  float g = hash(gl_FragCoord.xy + fract(uTime * 0.7) * 100.0) - 0.5;
  col += g * 0.052;

  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

/**
 * Flowing grainy WebGL gradient background inspired by reactbits.dev/c/backgrounds/grainient:
 * - Organic domain-warped gradients drift smoothly at idle in warm apricot, signal coral, butter, and soft lilac.
 * - Moving the cursor gently swirls and stirs the gradients like wet paint.
 * - Auto-pauses offscreen via IntersectionObserver and falls back gracefully if WebGL is unavailable.
 */
export function Grainient({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: "low-power",
    });

    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uMouse = gl.getUniformLocation(prog, "uMouse");
    const uVel = gl.getUniformLocation(prog, "uVel");
    const uHover = gl.getUniformLocation(prog, "uHover");

    let w = 1;
    let h = 1;
    let visible = true;
    let rafId = 0;

    const pointer = {
      x: 0.5,
      y: 0.5,
      tx: 0.5,
      ty: 0.5,
      vx: 0,
      vy: 0,
      hover: 0,
      active: false,
    };

    const resize = () => {
      const parent = canvas.parentElement;
      const r = parent ? parent.getBoundingClientRect() : canvas.getBoundingClientRect();
      // Slightly lower internal resolution gives silky organic softness & effortless 120fps!
      const dpr = Math.min(1.25, window.devicePixelRatio || 1);
      w = Math.max(1, Math.round(r.width * dpr));
      h = Math.max(1, Math.round(r.height * dpr));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    };

    const render = (now: number) => {
      const tSec = now * 0.001;

      const prevX = pointer.x;
      const prevY = pointer.y;
      pointer.x += (pointer.tx - pointer.x) * 0.07;
      pointer.y += (pointer.ty - pointer.y) * 0.07;
      const instVx = (pointer.x - prevX) * 8.5;
      const instVy = (pointer.y - prevY) * 8.5;
      pointer.vx += (instVx - pointer.vx) * 0.14;
      pointer.vy += (instVy - pointer.vy) * 0.14;
      pointer.hover += ((pointer.active ? 1 : 0) - pointer.hover) * 0.06;

      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uTime, reduce ? 12.0 : tSec);
      gl.uniform2f(uMouse, pointer.x, pointer.y);
      gl.uniform2f(uVel, pointer.vx, pointer.vy);
      gl.uniform1f(uHover, pointer.hover);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tick = (now: number) => {
      if (visible && !reduce) {
        render(now);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (!visible || reduce) return;
      const r = canvas.getBoundingClientRect();
      const inside =
        e.clientX >= r.left - 40 &&
        e.clientX <= r.right + 40 &&
        e.clientY >= r.top - 40 &&
        e.clientY <= r.bottom + 40;
      if (!inside) {
        pointer.active = false;
        return;
      }
      pointer.tx = (e.clientX - r.left) / Math.max(1, r.width);
      // WebGL Y origin is bottom
      pointer.ty = 1 - (e.clientY - r.top) / Math.max(1, r.height);
      pointer.active = true;
    };

    const onLeave = () => {
      pointer.active = false;
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(canvas);

    resize();
    render(performance.now());
    if (!reduce) {
      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full bg-[radial-gradient(ellipse_at_25%_35%,#ffe0cc_0%,#f9f8f5_58%),radial-gradient(ellipse_at_80%_70%,#e8dff0_0%,transparent_60%)] ${className}`}
    />
  );
}
