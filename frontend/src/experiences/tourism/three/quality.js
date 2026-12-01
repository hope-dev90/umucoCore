// Picks a rendering quality for the device and remembers the user's choice.
const KEY = 'umuco.pref.quality3d';

export const QUALITY_LEVELS = ['low', 'medium', 'high'];

export const QUALITY_SETTINGS = {
  low: { pixelRatio: 1, antialias: false, shadows: false, shadowMap: 0, envMap: false, model: 'low', vegetation: 0.35 },
  medium: { pixelRatio: 1.5, antialias: true, shadows: true, shadowMap: 1024, envMap: true, model: 'low', vegetation: 0.7 },
  high: { pixelRatio: 2, antialias: true, shadows: true, shadowMap: 2048, envMap: true, model: 'high', vegetation: 1 },
};

// Probing creates a WebGL context, and browsers only allow a handful, so the
// result is computed once and the probe context is released straight away.
let probe = null;
function probeWebGL() {
  if (probe) return probe;
  probe = { ok: false, gpu: '' };
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (gl) {
      probe.ok = true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      probe.gpu = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch { /* no WebGL */ }
  return probe;
}

export const supportsWebGL = () => probeWebGL().ok;
const gpuName = () => probeWebGL().gpu;

/** Best guess from hardware hints. The scene can still step down if FPS is low. */
export function detectQuality() {
  const mem = navigator.deviceMemory || 4;
  const cores = navigator.hardwareConcurrency || 4;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches;
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const gpu = gpuName().toLowerCase();
  const weakGpu = /mali-4|mali-t|adreno \(tm\) [34]\d\d|powervr|intel\(r\) hd graphics [2-5]|swiftshader|llvmpipe/.test(gpu);
  // Slow network or data saver: the medium level uses the lighter model (~2 MB instead of ~6 MB).
  const net = navigator.connection;
  const slowNet = !!net && (net.saveData || /(^|-)2g|3g/.test(net.effectiveType || '') || (net.downlink > 0 && net.downlink < 5));
  if (weakGpu || mem <= 2 || cores <= 2) return 'low';
  if (coarse || small || mem <= 4 || slowNet) return 'medium';
  return 'high';
}

export function getQuality() {
  try {
    const saved = localStorage.getItem(KEY);
    if (QUALITY_LEVELS.includes(saved)) return { level: saved, auto: false };
  } catch { /* ignore */ }
  return { level: detectQuality(), auto: true };
}

export function saveQuality(level) {
  try {
    if (level === 'auto') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, level);
  } catch { /* ignore */ }
}
