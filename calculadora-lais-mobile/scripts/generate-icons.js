const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const assetsDir = path.join(__dirname, '..', 'assets');

// Ensure assets directory exists
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

// Medical/Calculator themed colors
const primaryColor = '#0066CC';  // LAIS blue
const secondaryColor = '#FFFFFF';

// Create an SVG icon with medical calculator theme
function createIconSvg(size) {
  const padding = size * 0.15;
  const iconSize = size - padding * 2;
  const centerX = size / 2;
  const centerY = size / 2;

  return `
    <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#0077DD;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#004499;stop-opacity:1" />
        </linearGradient>
      </defs>
      <!-- Background with rounded corners -->
      <rect width="${size}" height="${size}" rx="${size * 0.2}" fill="url(#bgGradient)"/>

      <!-- Calculator body -->
      <rect x="${padding}" y="${padding}" width="${iconSize}" height="${iconSize}" rx="${iconSize * 0.1}" fill="${secondaryColor}" opacity="0.95"/>

      <!-- Screen area -->
      <rect x="${padding + iconSize * 0.1}" y="${padding + iconSize * 0.08}" width="${iconSize * 0.8}" height="${iconSize * 0.25}" rx="${iconSize * 0.03}" fill="${primaryColor}"/>

      <!-- Medical cross on screen -->
      <rect x="${centerX - iconSize * 0.08}" y="${padding + iconSize * 0.12}" width="${iconSize * 0.16}" height="${iconSize * 0.17}" rx="2" fill="${secondaryColor}"/>
      <rect x="${centerX - iconSize * 0.17}" y="${padding + iconSize * 0.16}" width="${iconSize * 0.34}" height="${iconSize * 0.09}" rx="2" fill="${secondaryColor}"/>

      <!-- Calculator buttons (3x3 grid) -->
      ${generateButtons(padding, iconSize, size)}

      <!-- Heartbeat line -->
      <path d="M${padding + iconSize * 0.15},${padding + iconSize * 0.2}
               L${padding + iconSize * 0.25},${padding + iconSize * 0.2}
               L${padding + iconSize * 0.3},${padding + iconSize * 0.12}
               L${padding + iconSize * 0.35},${padding + iconSize * 0.28}
               L${padding + iconSize * 0.4},${padding + iconSize * 0.2}
               L${padding + iconSize * 0.5},${padding + iconSize * 0.2}"
            stroke="${secondaryColor}" stroke-width="${size * 0.01}" fill="none" opacity="0.8"/>
    </svg>
  `;
}

function generateButtons(padding, iconSize, size) {
  const buttonSize = iconSize * 0.2;
  const gap = iconSize * 0.05;
  const startX = padding + iconSize * 0.15;
  const startY = padding + iconSize * 0.4;

  let buttons = '';
  const colors = ['#E5E7EB', '#E5E7EB', '#E5E7EB', '#E5E7EB', '#0066CC', '#E5E7EB', '#E5E7EB', '#E5E7EB', '#10B981'];

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const x = startX + col * (buttonSize + gap);
      const y = startY + row * (buttonSize + gap);
      const colorIndex = row * 3 + col;
      buttons += `<rect x="${x}" y="${y}" width="${buttonSize}" height="${buttonSize}" rx="${buttonSize * 0.15}" fill="${colors[colorIndex]}"/>`;
    }
  }
  return buttons;
}

// Create splash screen SVG
function createSplashSvg(width, height) {
  return `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="splashGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#0077DD;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#004499;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#splashGradient)"/>

      <!-- Center icon -->
      <g transform="translate(${width/2 - 100}, ${height/2 - 120})">
        <!-- Calculator body -->
        <rect x="20" y="20" width="160" height="200" rx="20" fill="${secondaryColor}" opacity="0.95"/>

        <!-- Screen -->
        <rect x="35" y="35" width="130" height="50" rx="8" fill="${primaryColor}"/>

        <!-- Medical cross -->
        <rect x="90" y="45" width="20" height="30" rx="2" fill="${secondaryColor}"/>
        <rect x="80" y="55" width="40" height="10" rx="2" fill="${secondaryColor}"/>

        <!-- Buttons -->
        <rect x="35" y="100" width="35" height="35" rx="6" fill="#E5E7EB"/>
        <rect x="82" y="100" width="35" height="35" rx="6" fill="#E5E7EB"/>
        <rect x="130" y="100" width="35" height="35" rx="6" fill="#E5E7EB"/>
        <rect x="35" y="145" width="35" height="35" rx="6" fill="#E5E7EB"/>
        <rect x="82" y="145" width="35" height="35" rx="6" fill="${primaryColor}"/>
        <rect x="130" y="145" width="35" height="35" rx="6" fill="#E5E7EB"/>
        <rect x="35" y="190" width="35" height="35" rx="6" fill="#E5E7EB"/>
        <rect x="82" y="190" width="35" height="35" rx="6" fill="#E5E7EB"/>
        <rect x="130" y="190" width="35" height="35" rx="6" fill="#10B981"/>
      </g>

      <!-- App name -->
      <text x="${width/2}" y="${height/2 + 140}" font-family="Arial, sans-serif" font-size="28" font-weight="bold" fill="${secondaryColor}" text-anchor="middle">Calculadora LAIS</text>
      <text x="${width/2}" y="${height/2 + 170}" font-family="Arial, sans-serif" font-size="14" fill="${secondaryColor}" opacity="0.8" text-anchor="middle">Medicina Fetal</text>
    </svg>
  `;
}

async function generateIcons() {
  console.log('Generating app icons...');

  // App icon (1024x1024)
  const iconSvg = createIconSvg(1024);
  await sharp(Buffer.from(iconSvg))
    .png()
    .toFile(path.join(assetsDir, 'icon.png'));
  console.log('✓ icon.png (1024x1024)');

  // Adaptive icon for Android (1024x1024)
  await sharp(Buffer.from(iconSvg))
    .png()
    .toFile(path.join(assetsDir, 'adaptive-icon.png'));
  console.log('✓ adaptive-icon.png (1024x1024)');

  // Favicon (48x48)
  const faviconSvg = createIconSvg(192);
  await sharp(Buffer.from(faviconSvg))
    .resize(48, 48)
    .png()
    .toFile(path.join(assetsDir, 'favicon.png'));
  console.log('✓ favicon.png (48x48)');

  // Splash icon (200x200 centered content for splash screen)
  const splashIconSvg = createIconSvg(512);
  await sharp(Buffer.from(splashIconSvg))
    .resize(200, 200)
    .png()
    .toFile(path.join(assetsDir, 'splash-icon.png'));
  console.log('✓ splash-icon.png (200x200)');

  console.log('\nAll icons generated successfully!');
}

generateIcons().catch(console.error);
