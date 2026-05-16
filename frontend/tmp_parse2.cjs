const fs = require('fs');
const parser = require('@babel/parser');
const path = require('path');
const src = fs.readFileSync('src/App.jsx', 'utf8');
const lines = src.split(/\r?\n/);
let code = '';
for (let i = 0; i < lines.length; i++) {
  code += lines[i] + '\n';
  try {
    parser.parse(code, { sourceType: 'module', plugins: ['jsx'] });
  } catch (e) {
    console.error('FAILED AT LINE', i+1, 'message:', e.message);
    if (e.loc) console.error('loc', e.loc.line, e.loc.column);
    process.exit(1);
  }
}
console.log('PARSE_OK_ALL_LINES');
