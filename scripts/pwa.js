// Adds the tags iPhone Safari reads for "Add to Home Screen" to the exported index.html.
const fs = require('fs');
const file = process.argv[2] + '/index.html';
const tags = [
  '<link rel="manifest" href="manifest.json">',
  '<link rel="apple-touch-icon" href="icon-180.png">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-title" content="Fitted">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="default">',
  '<meta name="theme-color" content="#f2f2f7">',
].join('\n');
let html = fs.readFileSync(file, 'utf8');
if (!html.includes('rel="manifest"')) html = html.replace('</head>', tags + '\n</head>');
// viewport-fit=cover lets the tab bar sit above the iPhone's home indicator.
html = html.replace(/<meta name="viewport" content="([^"]*)"/, (m, c) => (c.includes('viewport-fit') ? m : `<meta name="viewport" content="${c}, viewport-fit=cover"`));
fs.writeFileSync(file, html);
console.log('PWA tags added to', file);
// GitHub Pages serves 404.html for unknown paths; a copy of the app lets reloads on /fitted/closet etc. work.
fs.copyFileSync(file, process.argv[2] + '/404.html');
// Tell GitHub Pages not to run Jekyll, which would hide the _expo folder.
fs.writeFileSync(process.argv[2] + '/.nojekyll', '');
