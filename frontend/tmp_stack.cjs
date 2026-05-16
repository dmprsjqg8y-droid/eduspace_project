const fs = require('fs');
const path = require('path');
const text = fs.readFileSync('src/App.jsx', 'utf8');
const lines = text.split(/\r?\n/);
let stack = [];
let inSingle=false, inDouble=false, inBack=false;
for (let i=0;i<lines.length;i++) {
  const line = lines[i];
  for (let j=0;j<line.length;j++) {
    const ch = line[j];
    const prev = line[j-1];
    if (ch==='\\' && !inSingle && !inDouble && !inBack) { j++; continue; }
    if (inSingle) {
      if (ch==='\'' && prev !== '\\') inSingle=false;
      continue;
    }
    if (inDouble) {
      if (ch==='"' && prev !== '\\') inDouble=false;
      continue;
    }
    if (inBack) {
      if (ch==='`' && prev !== '\\') inBack=false;
      continue;
    }
    if (ch==='\'') { inSingle=true; continue; }
    if (ch==='"') { inDouble=true; continue; }
    if (ch==='`') { inBack=true; continue; }
    if (ch==='{' ) stack.push({line:i+1, col:j+1, text: line.trim()});
    if (ch==='}') stack.pop();
  }
}
if (stack.length) {
  console.log('UNMATCHED', stack[stack.length-1]);
  console.log('STACK SIZE', stack.length);
} else {
  console.log('ALL MATCHED');
}
