import type { ImageMetadata } from 'astro';
import { images, type ImageName } from '../data/images';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/{photos,renders}/*.{jpg,webp}', { eager: true });
const byName = Object.fromEntries(Object.entries(files).map(([path, m]) => [path.split('/').pop()!.replace(/\.\w+$/, ''), m.default]));

export const image = (name: ImageName): ImageMetadata => { const f = byName[name]; if (!f) throw new Error(`Missing image: ${name}`); return f; };
export const alt = (name: ImageName) => images[name][1];
export const caption = (name: ImageName) => (images[name][0] === 'model' ? 'Model made for this website' : 'Stock photograph');
export const widthsFor = (img: ImageMetadata, max = 2200) => { const w = [480, 720, 960, 1280, 1600, 2000, 2200].filter((n) => n <= Math.min(max, img.width)); return w.length ? w : [img.width]; };
