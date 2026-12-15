const room = location.hash.slice(1);
const address = room.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3}):([1-9]\d{0,4})$/);

if (address) {
  const [first, second, third, fourth, port] = address.slice(1).map(Number);
  const isPrivate = first === 10 || (first === 172 && second >= 16 && second <= 31) ||
    (first === 192 && second === 168);
  const octets = [first, second, third, fourth];
  if (isPrivate && octets.every(octet => octet <= 255) && port <= 65535 &&
      room === `${octets.join('.')}:${port}`) {
    const join = document.getElementById('join');
    join.href = `http://${room}/`;
    join.hidden = false;
    document.getElementById('instructions').textContent =
      '선생님 노트북과 같은 교실 Wi-Fi에 연결한 뒤, 교실 앱을 열어 주세요.';
  }
}
