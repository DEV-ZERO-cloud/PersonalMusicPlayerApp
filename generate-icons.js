import {readFileSync} from 'fs';
import {resolve} from 'path';
import sharp from 'sharp';

const svgPath = resolve('public/icons/icon.svg');
const svgContent = readFileSync(svgPath, 'utf-8');

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

async function generateIcons() {
  for (const size of sizes) {
    await sharp(Buffer.from(svgContent))
      .resize(size, size)
      .png()
      .toFile(resolve(`public/icons/icon-${size}x${size}.png`));
    console.log(`Generated icon-${size}x${size}.png`);
  }

  // Also generate shortcut icons
  await sharp(Buffer.from(svgContent))
    .resize(96, 96)
    .png()
    .toFile(resolve('public/icons/home-96x96.png'));
  await sharp(Buffer.from(svgContent))
    .resize(96, 96)
    .png()
    .toFile(resolve('public/icons/playing-96x96.png'));
  await sharp(Buffer.from(svgContent))
    .resize(96, 96)
    .png()
    .toFile(resolve('public/icons/library-96x96.png'));

  console.log('All icons generated!');
}

generateIcons().catch(console.error);