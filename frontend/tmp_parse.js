const fs = require('fs');
const parser = require('@babel/parser');
const src = fs.readFileSync('src/App.jsx', 'utf8');
try {
  parser.parse(src, { sourceType: 'module', plugins: ['jsx'] });
  console.log('PARSE_OK');
} catch (e) {
  console.error(e.message);
  console.error('line', e.loc && e.loc.line, 'col', e.loc && e.loc.column);
  process.exit(1);
}
