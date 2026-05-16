const fs = require('fs');
const lines = fs.readFileSync('src/App.jsx','utf8').split(/\r?\n/);
let stack = [];
let inSingle=false, inDouble=false, inBack=false;
let inScene=false;
for (let i=0;i<lines.length;i++) {
  const line = lines[i];
  if (line.includes('function Scene3D({')) inScene=true;
  if (!inScene) continue;
  for (let j=0;j<line.length;j++) {
    const ch = line[j];
    const prev = j>0 ? line[j-1] : null;
    if (ch==='\\' && !inSingle && !inDouble && !inBack) { j++; continue; }
    if (inSingle) { if (ch==='\'' && prev !== '\\') inSingle=false; continue; }
    if (inDouble) { if (ch==='"' && prev !== '\\') inDouble=false; continue; }
    if (inBack)  { if (ch==='`' && prev !== '\\') inBack=false; continue; }
    if (ch==='\'') { inSingle=true; continue; }
    if (ch==='"') { inDouble=true; continue; }
    if (ch==='`') { inBack=true; continue; }
    if (ch==='{' ) stack.push({line:i+1,col:j+1,text:line.trim()});
    if (ch==='}') stack.pop();
  }
  if (i >= 1320 && i <= 1337) {
    console.log('line', i+1, 'stacksize', stack.length, stack.length && stack[stack.length-1]);
  }
}
console.log('final stack size', stack.length, stack[stack.length-1]);
