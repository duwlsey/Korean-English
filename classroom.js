const room = location.hash.slice(1);
const form = document.getElementById('room-form');
const input = document.getElementById('room-code');
const error = document.getElementById('room-error');

if (classroomCode.parseRoom(room)) {
  const join = document.getElementById('join');
  join.href = `http://${room}/`;
  join.hidden = false;
  form.hidden = true;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const address = classroomCode.decode(input.value);
  if (address) {
    location.assign(`http://${address}/`);
    return;
  }
  input.setAttribute('aria-invalid', 'true');
  error.textContent = '교실 번호를 다시 확인해 주세요.';
  error.hidden = false;
  input.focus();
});

input.addEventListener('input', () => {
  input.removeAttribute('aria-invalid');
  error.hidden = true;
});
