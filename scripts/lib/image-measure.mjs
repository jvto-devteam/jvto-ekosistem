// Pixel measurements the trip-photo publish uses instead of a person's eye (image-publishing skill, owner 2026-12-04):
// a 16x16 difference hash for near-duplicate frames, and a detail-energy focus for the 4:3 grid crop, so a portrait
// photo is not cut through the middle. ImageMagick only (already required by publish-trip-photos), no new dependency.
import { execFileSync } from "node:child_process";

/** 8-bit grey pixels of an image forced to w x h; trim drops black letterbox bars first. */
export function grayPixels(file, w, h, { trim = false } = {}) {
  const cut = trim ? ["-fuzz", "4%", "-bordercolor", "black", "-border", "1", "-trim", "+repage"] : [];
  return execFileSync("convert", [file, "-auto-orient", ...cut, "-colorspace", "Gray", "-filter", "Box", "-resize", `${w}x${h}!`, "-depth", "8", "gray:-"], { maxBuffer: 1 << 24 });
}

const DHASH_N = 16;
/** Two frames of one trip with at most this many of 256 hash bits apart are one shot taken twice (measured 2026-12-04 on
 * the 585 published photos: the one same-pose pair is 45 apart; the closest different frames are 53, from other trips). */
export const NEAR_DUPLICATE_BITS = 48;

/** 16x16 difference hash as a hex string (each bit: is a pixel brighter than its right neighbour). */
export function dHashOf(px, n = DHASH_N) {
  let bits = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) bits += px[r * (n + 1) + c] > px[r * (n + 1) + c + 1] ? "1" : "0";
  return BigInt(`0b${bits}`).toString(16).padStart((n * n) / 4, "0");
}

/** Hash of the whole letterbox-trimmed frame of an original (not the published 4:3 cut, so it never moves). */
export const dHash = (file) => dHashOf(grayPixels(file, DHASH_N + 1, DHASH_N, { trim: true }));

/** Number of differing bits between two hex hashes. */
export function hashDistance(a, b) {
  let x = BigInt(`0x${a}`) ^ BigInt(`0x${b}`);
  let n = 0;
  while (x) { n += Number(x & 1n); x >>= 1n; }
  return n;
}

/**
 * Where a 4:3 window sits on the long axis of an image, 0..1 (centre of the window). The window that holds the most
 * edge energy (sum of neighbouring-pixel differences) wins: faces, people and vehicles beat empty sky and sand.
 * px is grey w x h; returns { axis: "y" | "x" | null, focus } (axis null = already 4:3, nothing to crop).
 */
export function focusOf(px, w, h, aspect = 4 / 3) {
  const energy = (x, y) => {
    const p = px[y * w + x];
    return (x + 1 < w ? Math.abs(p - px[y * w + x + 1]) : 0) + (y + 1 < h ? Math.abs(p - px[(y + 1) * w + x]) : 0);
  };
  const tall = w / h < aspect - 0.01;
  const wide = w / h > aspect + 0.01;
  if (!tall && !wide) return { axis: null, focus: 0.5 };
  const lines = tall ? h : w;
  const win = Math.round(tall ? w / aspect : h * aspect);
  const lineEnergy = Array.from({ length: lines }, (_, i) => {
    let s = 0;
    if (tall) for (let x = 0; x < w; x++) s += energy(x, i);
    else for (let y = 0; y < h; y++) s += energy(i, y);
    return s;
  });
  let sum = lineEnergy.slice(0, win).reduce((a, b) => a + b, 0);
  let best = sum;
  let start = 0;
  for (let i = 1; i + win <= lines; i++) {
    sum += lineEnergy[i + win - 1] - lineEnergy[i - 1];
    if (sum > best) { best = sum; start = i; }
  }
  return { axis: tall ? "y" : "x", focus: Number(((start + win / 2) / lines).toFixed(3)) };
}

/** Pixel crop of the 4:3 window centred on focus, clamped inside a W x H image. */
export function cropBox(W, H, axis, focus, aspect = 4 / 3) {
  if (axis === "y") {
    const ch = Math.min(H, Math.round(W / aspect));
    return { w: W, h: ch, x: 0, y: Math.max(0, Math.min(H - ch, Math.round(focus * H - ch / 2))) };
  }
  if (axis === "x") {
    const cw = Math.min(W, Math.round(H * aspect));
    return { w: cw, h: H, x: Math.max(0, Math.min(W - cw, Math.round(focus * W - cw / 2))), y: 0 };
  }
  return { w: W, h: H, x: 0, y: 0 };
}
