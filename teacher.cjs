const { networkInterfaces } = require('node:os');
const qrcode = require('./vendor/qrcode.js');

const classroomEntry = 'https://duwlsey.github.io/Korean-English/classroom.html';

function makeQr(url) {
  const code = qrcode(0, 'M');
  code.addData(url, 'Byte');
  code.make();
  return code.createSvgTag({ cellSize: 6, margin: 24 });
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, character =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function qrCard(url, title, filename) {
  const image = Buffer.from(makeQr(url)).toString('base64');
  return `<figure>
    <figcaption>${title}</figcaption>
    <img src="data:image/svg+xml;base64,${image}" alt="${title} QR 코드">
    <a href="${url}">링크 열기</a> ·
    <a href="data:image/svg+xml;base64,${image}" download="${filename}">QR 저장</a>
  </figure>`;
}

function renderTeacherPage(port, classroomMode) {
  const interfaces = Object.entries(networkInterfaces()).flatMap(([name, addresses]) =>
    addresses.filter(({ family, internal, address }) => family === 'IPv4' && !internal &&
      /^(?:10\.|172\.(?:1[6-9]|2\d|3[01])\.|192\.168\.)/.test(address))
      .map(({ address }) => ({ name, address })));

  const rooms = classroomMode
    ? interfaces.map(({ name, address }) => {
      const room = `${address}:${port}`;
      const direct = `http://${room}/`;
      return `<section>
        <h2>${escapeHtml(name)}</h2>
        <p><a href="${direct}">${direct}</a></p>
        <div class="classroom-qr">
          ${qrCard(`${classroomEntry}#${room}`, 'GitHub 입장', 'classroom-github.svg')}
          ${qrCard(direct, 'Wi-Fi 바로 접속', 'classroom-wifi.svg')}
        </div>
      </section>`;
    }).join('')
    : '';

  return `<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>학생 접속 QR | 한국어 &amp; English</title>
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/classroom.css">
<main class="classroom">
  <h1>학생 접속 QR</h1>
  <p><a href="/">이 노트북에서 앱 열기</a></p>
  ${rooms ? '<p>학생 태블릿과 같은 네트워크의 QR을 보여 주세요. Wi-Fi가 바뀌면 이 페이지를 새로 고치세요.</p>' + rooms
    : '<p>교실 Wi-Fi에 연결하고 Start-Classroom.cmd로 앱을 실행해 주세요.</p>'}
</main>
</html>`;
}

module.exports = { makeQr, renderTeacherPage };
