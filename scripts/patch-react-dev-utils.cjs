const { readFileSync, writeFileSync } = require('node:fs');
const { createRequire } = require('node:module');

const requireFromReactScripts = createRequire(require.resolve('react-scripts/package.json'));
const checkRequiredFiles = requireFromReactScripts.resolve('react-dev-utils/checkRequiredFiles');
const source = readFileSync(checkRequiredFiles, 'utf8');

// CRA 5 uses a filesystem constant that Node 24 deprecated.
const patchedSource = source.replace(
  'fs.accessSync(filePath, fs.F_OK);',
  'fs.accessSync(filePath, fs.constants.F_OK);',
);

if (patchedSource !== source) {
  writeFileSync(checkRequiredFiles, patchedSource);
}
