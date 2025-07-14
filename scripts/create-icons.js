const fs = require('fs');
const path = require('path');

// Create SVG icon template
const createIconSVG = (size) => `
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#2563eb;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#3b82f6;stop-opacity:1" />
    </linearGradient>
  </defs>
  
  <!-- Background -->
  <rect width="${size}" height="${size}" fill="url(#gradient)" rx="${size * 0.1}"/>
  
  <!-- Route path -->
  <g stroke="white" stroke-width="${size * 0.08}" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M${size * 0.2} ${size * 0.5} L${size * 0.4} ${size * 0.2} L${size * 0.6} ${size * 0.6} L${size * 0.8} ${size * 0.3}"/>
  </g>
  
  <!-- Location pins -->
  <circle cx="${size * 0.2}" cy="${size * 0.5}" r="${size * 0.08}" fill="white"/>
  <circle cx="${size * 0.8}" cy="${size * 0.3}" r="${size * 0.08}" fill="white"/>
  
  <!-- Text for larger icons -->
  ${size >= 192 ? `
  <text x="${size * 0.5}" y="${size * 0.85}" text-anchor="middle" fill="white" 
        font-family="Arial, sans-serif" font-size="${size * 0.12}" font-weight="bold">
    ROTA
  </text>` : ''}
</svg>
`;

// Icon sizes needed
const iconSizes = [72, 96, 128, 144, 152, 192, 384, 512];

// Create icons directory
const iconsDir = path.join(__dirname, '..', 'public', 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Generate SVG files for each size
iconSizes.forEach(size => {
  const svg = createIconSVG(size);
  const filename = `icon-${size}x${size}.svg`;
  fs.writeFileSync(path.join(iconsDir, filename), svg.trim());
  console.log(`Created ${filename}`);
});

// Create shortcut icons
const createShortcutIcon = (name, iconPath) => `
<svg width="96" height="96" viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">
  <rect width="96" height="96" fill="#f3f4f6" rx="10"/>
  <g stroke="#2563eb" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${iconPath}
  </g>
</svg>
`;

// Create shortcut icons
const shortcuts = {
  'shortcut-new-route.svg': 'M48 20 L48 76 M20 48 L76 48', // Plus icon
  'shortcut-routes.svg': 'M20 40 L35 20 L55 50 L80 25', // Route icon
  'shortcut-customers.svg': 'M48 25 A15 15 0 1 1 48 25.1 M25 70 A23 23 0 0 1 71 70' // Person icon
};

Object.entries(shortcuts).forEach(([filename, path]) => {
  const svg = createShortcutIcon(filename, path);
  fs.writeFileSync(path.join(iconsDir, filename), svg.trim());
  console.log(`Created ${filename}`);
});

console.log('\nAll icons created successfully!');
console.log('\nNote: These are SVG icons. For production, you should:');
console.log('1. Convert them to PNG using an online converter or tool');
console.log('2. Replace them with your custom brand icons');
console.log('3. Optimize the file sizes');

// Create a simple HTML file to view and download PNG versions
const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <title>PWA Icons - Akıllı Rota</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .icon-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; }
        .icon-item { text-align: center; padding: 20px; border: 1px solid #ddd; border-radius: 8px; }
        .icon-item img { max-width: 100%; height: auto; }
        .download-btn { 
            background: #2563eb; color: white; padding: 8px 16px; 
            text-decoration: none; border-radius: 4px; display: inline-block; margin-top: 10px;
        }
    </style>
</head>
<body>
    <h1>PWA Icons for Akıllı Rota</h1>
    <p>Right-click and "Save as..." to download PNG versions of these icons:</p>
    
    <div class="icon-grid">
        ${iconSizes.map(size => `
        <div class="icon-item">
            <h3>${size}x${size}px</h3>
            <img src="/icons/icon-${size}x${size}.svg" alt="Icon ${size}x${size}" />
            <br>
            <a href="/icons/icon-${size}x${size}.svg" download="icon-${size}x${size}.png" class="download-btn">
                Download SVG
            </a>
        </div>
        `).join('')}
    </div>
    
    <h2>Shortcut Icons</h2>
    <div class="icon-grid">
        ${Object.keys(shortcuts).map(filename => `
        <div class="icon-item">
            <h3>${filename}</h3>
            <img src="/icons/${filename}" alt="${filename}" />
            <br>
            <a href="/icons/${filename}" download="${filename}" class="download-btn">
                Download SVG
            </a>
        </div>
        `).join('')}
    </div>
    
    <div style="margin-top: 40px; padding: 20px; background: #f3f4f6; border-radius: 8px;">
        <h3>Instructions:</h3>
        <ol>
            <li>These are SVG files that work as placeholders</li>
            <li>For production, convert them to PNG using online tools like <a href="https://cloudconvert.com/svg-to-png">CloudConvert</a></li>
            <li>Replace with your custom brand icons</li>
            <li>Ensure all icons are optimized for file size</li>
        </ol>
    </div>
</body>
</html>
`;

fs.writeFileSync(path.join(__dirname, '..', 'public', 'icons-preview.html'), htmlContent);
console.log('\nCreated icons-preview.html - visit /icons-preview.html to see all icons');