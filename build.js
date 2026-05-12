const fs = require('fs');
const data = JSON.parse(fs.readFileSync('data/illustrations.json', 'utf8'));
fs.writeFileSync('data/illustrations.js', `window.__ILLUSTRATIONS__ = ${JSON.stringify(data, null, 2)};\n`);
