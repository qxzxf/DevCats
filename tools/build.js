/* Складывает в dist/ только то, что должен видеть посетитель */
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), D = path.join(R, 'dist');
fs.rmSync(D, { recursive: true, force: true });
for (const f of ['index.html', 'favicon.svg', 'css', 'js', 'fonts', 'live', 'c']) fs.cpSync(path.join(R, f), path.join(D, f), { recursive: true });
console.log('dist готов');
