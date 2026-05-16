const fs = require('fs');
const text = fs.readFileSync('src/App.jsx', 'utf8');
const lines = text.split(/\r?\n/);
let brace=0, paren=0, brack=0;
let inSingle=false, inDouble=false, inBack=false;
for (let i=0;i<lines.length;i++) {
  const line=lines[i];
  for (let j=0;j<line.length;j++) {
    const ch=line[j];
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
    if (ch==='\'') inSingle=true;
    else if (ch==='"') inDouble=true;
    else if (ch==='`') inBack=true;
    else if (ch==='{' ) brace++;
    else if (ch==='}') brace--;
    else if (ch==='(' ) paren++;
    else if (ch===')') paren--;
    else if (ch==='[' ) brack++;
    else if (ch===']') brack--;
  }
  if ((i+1)%100===0 || i>=2985 && i<=3010) console.log('line', i+1, 'counts', brace, paren, brack);
}
console.log('final', brace, paren, brack);
