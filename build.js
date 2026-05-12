const fs = require('fs');

const EXPORTS = {
  '__ILLUSTRATIONS__': { json: 'data/illustrations.json', js: 'data/illustrations.js' },
  '__SITE__':          { json: 'data/site.json',          js: 'data/site.js' },
};

function sync(varName) {
  const { json: jsonPath, js: jsPath } = EXPORTS[varName];
  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const json = JSON.stringify(data, null, 2).replace(/<\//g, '<\\/');
  fs.writeFileSync(jsPath, `window.${varName} = ${json};\n`);
}

sync('__ILLUSTRATIONS__');
sync('__SITE__');
