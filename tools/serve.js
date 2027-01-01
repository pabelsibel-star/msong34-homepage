// 개발용 미리보기 서버 — 이 PC(127.0.0.1)에서만 접속된다. 배포에는 쓰지 않는다.
// 사용: node tools/serve.js [폴더] [포트]   (기본: 프로젝트 폴더, 5500)
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const port = Number(process.argv[3] || 5500);

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
};

console.log('starting');

const server = http.createServer((req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent(req.url.split('?')[0]);
  } catch (e) {
    res.writeHead(400);
    return res.end('bad request');
  }
  if (urlPath.endsWith('/')) urlPath += 'index.html';

  const file = path.resolve(root, '.' + urlPath);
  // 프로젝트 폴더 밖과 숨김 폴더(.git, .vscode)는 내보내지 않는다
  const inside = file === root || file.startsWith(root + path.sep);
  const hidden = path.relative(root, file).split(path.sep).some((part) => part.startsWith('.'));
  if (!inside || hidden) {
    res.writeHead(403);
    return res.end('forbidden');
  }

  fs.readFile(file, (err, data) => {
    if (err) {
      // 없는 주소: GitHub Pages 처럼 404.html 을 보낸다 (그 파일도 없으면 글 한 줄)
      return fs.readFile(path.join(root, '404.html'), (err404, page) => {
        res.writeHead(404, { 'Content-Type': (err404 ? 'text/plain' : 'text/html') + '; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(err404 ? '찾을 수 없음: ' + urlPath : page);
      });
    }
    res.writeHead(200, {
      'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    res.end(data);
  });
});

server.on('error', (err) => {
  console.log('ERROR ' + (err.code === 'EADDRINUSE' ? '포트 ' + port + ' 사용 중' : err.message));
  process.exit(1);
});

server.listen(port, '127.0.0.1', () => {
  console.log('serving ' + root + ' → http://127.0.0.1:' + port + '/');
});
