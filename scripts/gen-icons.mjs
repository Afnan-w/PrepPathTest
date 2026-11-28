import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="#0f766e"/>
  <path d="M128 132h256v34H128zM128 196h256v34H128zM128 260h176v34H128z" fill="#ccfbf1"/>
  <circle cx="352" cy="336" r="62" fill="none" stroke="#5eead4" stroke-width="26"/>
  <path d="M395 379l52 52" stroke="#5eead4" stroke-width="26" stroke-linecap="round"/>
</svg>`;

const dir = path.resolve(fileURLToPath(new URL('../public/icons/', import.meta.url)));
await mkdir(dir, { recursive: true });

for (const size of [192, 512]) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(path.join(dir, `icon-${size}.png`));
}
await writeFile(path.join(dir, 'icon.svg'), svg);
console.log('Generated PWA icons.');
