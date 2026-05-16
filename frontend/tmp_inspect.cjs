const fs = require('fs');
const lines = fs.readFileSync('src/App.jsx','utf8').split(/\r?\n/);
const start = 1320, end = 1330;
for (let i = start; i <= end; i++) {
  const line = lines[i-1];
  console.log(`${i}: ${JSON.stringify(line)}`);
}
