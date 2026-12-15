(function () {
  const defaultPort = 4173;
  const entryUrl = 'https://duwlsey.github.io/Korean-English/classroom.html';
  const networks = [
    { start: 0x0a000000, size: 0x1000000, offset: 0 },
    { start: 0xac100000, size: 0x0100000, offset: 0x1000000 },
    { start: 0xc0a80000, size: 0x0010000, offset: 0x1100000 }
  ];

  function parseRoom(room) {
    const match = room.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3}):([1-9]\d{0,4})$/);
    if (!match) return null;
    const octets = match.slice(1, 5).map(Number);
    const port = Number(match[5]);
    if (octets.some(octet => octet > 255) || port > 65535 ||
        room !== `${octets.join('.')}:${port}`) return null;

    const ip = octets.reduce((value, octet) => value * 256 + octet, 0);
    const network = networks.find(({ start, size }) => ip >= start && ip < start + size);
    return network ? { ip, network, port } : null;
  }

  // Pack the three private IPv4 ranges into eight decimal digits.
  function encode(room) {
    const parsed = parseRoom(room);
    if (!parsed) return null;
    const { ip, network, port } = parsed;
    const code = String(ip - network.start + network.offset + 1).padStart(8, '0');
    return port === defaultPort ? code : code + String(port).padStart(5, '0');
  }

  function decode(text) {
    const code = text.replace(/[\s-]/g, '');
    if (!/^\d{8}(?:\d{5})?$/.test(code)) return null;
    const ordinal = Number(code.slice(0, 8)) - 1;
    const network = networks.find(({ offset, size }) => ordinal >= offset && ordinal < offset + size);
    const port = code.length === 8 ? defaultPort : Number(code.slice(8));
    if (!network || port < 1 || port > 65535) return null;
    const ip = network.start + ordinal - network.offset;
    const address = [24, 16, 8, 0].map(shift => (ip >>> shift) & 255).join('.');
    return `${address}:${port}`;
  }

  const classroomCode = { entryUrl, parseRoom, encode, decode };
  if (typeof module !== 'undefined' && module.exports) module.exports = classroomCode;
  else globalThis.classroomCode = classroomCode;
})();
