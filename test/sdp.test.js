// Testa os ajustes na ficha da ligação (SDP) que ficam dentro do index.html:
// H.264 na frente dos codecs de vídeo e áudio Opus estéreo a 128 kbps.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const pegar = nome => html.match(new RegExp(`^function ${nome}\\(sdp\\) \\{[\\s\\S]*?^\\}$`, 'm'))[0];
const { preferirH264, audioEstereo } = new Function(pegar('preferirH264') + pegar('audioEstereo') + 'return { preferirH264, audioEstereo };')();

// Pedaço de uma oferta real do Chrome
const CHROME = [
  'v=0',
  'm=video 9 UDP/TLS/RTP/SAVPF 96 97 102 103 104 107 98 99',
  'a=rtpmap:96 VP8/90000',
  'a=rtpmap:97 rtx/90000',
  'a=fmtp:97 apt=96',
  'a=rtpmap:102 H264/90000',
  'a=fmtp:102 level-asymmetry-allowed=1;packetization-mode=1;profile-level-id=42001f',
  'a=rtpmap:103 rtx/90000',
  'a=fmtp:103 apt=102',
  'a=rtpmap:104 H264/90000',
  'a=fmtp:104 level-asymmetry-allowed=1;packetization-mode=0;profile-level-id=42001f',
  'a=rtpmap:107 rtx/90000',
  'a=rtpmap:98 VP9/90000',
  'a=rtpmap:99 rtx/90000',
  'm=audio 9 UDP/TLS/RTP/SAVPF 111 63 9',
  'a=rtpmap:111 opus/48000/2',
  'a=fmtp:111 minptime=10;useinbandfec=1',
  'a=rtpmap:63 red/48000/2',
  'a=fmtp:63 111/111',
  ''
].join('\r\n');

test('H.264 vai pra frente na linha m=video; o resto da ficha não muda', () => {
  const s = preferirH264(CHROME);
  assert.match(s, /\r\nm=video 9 UDP\/TLS\/RTP\/SAVPF 102 104 96 97 103 107 98 99\r\n/);
  assert.strictEqual(s.replace(/m=video[^\r]*/, ''), CHROME.replace(/m=video[^\r]*/, ''));
});

test('Opus do Chrome ganha estéreo e 128 kbps', () => {
  assert.match(audioEstereo(CHROME), /\r\na=fmtp:111 minptime=10;useinbandfec=1;stereo=1;sprop-stereo=1;maxaveragebitrate=128000\r\n/);
});

test('Opus do Firefox (já vem com stereo=1) só ganha o que falta', () => {
  const ff = 'm=audio 9 UDP/TLS/RTP/SAVPF 109\r\na=rtpmap:109 opus/48000/2\r\na=fmtp:109 maxplaybackrate=48000;stereo=1;useinbandfec=1\r\n';
  assert.match(audioEstereo(ff), /a=fmtp:109 maxplaybackrate=48000;stereo=1;useinbandfec=1;sprop-stereo=1;maxaveragebitrate=128000\r\n/);
});

test('aplicar duas vezes dá o mesmo que uma', () => {
  assert.strictEqual(audioEstereo(audioEstereo(CHROME)), audioEstereo(CHROME));
  assert.strictEqual(preferirH264(preferirH264(CHROME)), preferirH264(CHROME));
});

test('ficha sem H.264 e sem Opus sai igual', () => {
  const s = 'm=video 9 UDP/TLS/RTP/SAVPF 96\r\na=rtpmap:96 VP8/90000\r\n';
  assert.strictEqual(preferirH264(s), s);
  assert.strictEqual(audioEstereo(s), s);
});
