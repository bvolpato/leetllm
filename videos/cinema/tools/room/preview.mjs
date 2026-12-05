import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, renameSync, mkdtempSync, rmSync } from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';
import { names, studio, output as out } from './films.mjs';

const clips = [
  ['quantization', 'Count the legs', 1],
  ['diffusion', 'Look at the cat', 1],
  ['reasoning', 'Same snow', 2],
  ['prompt-injection', 'The lighthouse in the report', 2],
  ['reward-hacking', 'A thousand races', 2],
  ['backprop', 'Watch the gears', 2],
  ['descent', 'Jump 13', 1],
  ['moe', 'Granite keeps the eight', 1],
  ['interpretability', 'Now it says', 2],
  ['hallucination', 'The model does not always take July', 2],
  ['dice', 'This ball is a random number', 2],
  ['transformer', 'Layer six, half way', 3],
];
assert.deepEqual(clips.map((c) => c[0]).sort(), Object.keys(names).sort());
const render = process.argv[2] === 'render';
const sample = process.argv[2] === 'sample';
const fps = 30,
  hz = 48000;
const ms = (frame) => Math.round((frame * 1000) / fps);
const stamp = (t) => new Date(t).toISOString().slice(11, 23);
const chapters = [],
  rows = [],
  cuts = [];
let total = 0;
for (const [name, line, count] of clips) {
  const film = JSON.parse(readFileSync(path.join(out, name + '.json'), 'utf8'));
  if (render) assert.equal(film.quality, 'Master', name);
  const index = film.rows.findIndex((r) => r.text.replaceAll('\n', ' ').startsWith(line));
  assert(index >= 0, name + ' changed');
  const cues = film.rows.slice(index, index + count);
  const last = cues.at(-1);
  assert(/[.!?]$/.test(last.text), name + ' ends mid-sentence');
  const previous = film.rows[index - 1]?.end ?? 0,
    next = film.rows[index + count]?.start ?? film.duration;
  const first = Math.ceil((fps * Math.max(previous, cues[0].start - 500, 0)) / 1000);
  const tail = name === 'transformer' ? 1300 : 500;
  const final = Math.floor((fps * Math.min(next - 140, last.end + tail)) / 1000);
  assert(ms(final) > last.end && cues[0].start - ms(first) > 175, name + ' needs a longer pause');
  const frames = final - first;
  console.log(
    film.title,
    first,
    frames,
    stamp(ms(total)),
    cues.map((r) => r.text.replaceAll('\n', ' ')).join(' '),
  );
  for (const r of cues) {
    rows.push({ start: r.start + ms(total - first), end: r.end + ms(total - first), text: r.text });
  }
  chapters.push({ id: name, title: film.title, start: ms(total), end: ms(total + frames) });
  cuts.push({ name, title: film.title, quality: film.quality, first, frames });
  total += frames;
}
console.log(total, 'frames ·', stamp(ms(total)));
if (!sample && !render) process.exit();
const folder = mkdtempSync(path.join(out, '.preview-'));
process.on('exit', () => rmSync(folder, { recursive: true, force: true }));
const cmd = (app, args) => execFileSync(app, args, { encoding: 'utf8', cwd: folder });
const ff = (...args) => cmd('ffmpeg', ['-nostdin', '-v', 'error', '-xerror', '-y', ...args]);
const background = '#101716',
  ink = '#f5f3ee',
  gold = '#ffe393';
const context = {
  'prompt-injection': 'Fictional example',
  descent: 'Old Faithful · rate 0.2',
  interpretability: 'After an edit to Gemma',
  hallucination: 'Invented birthday',
};
for (const [i, c] of cuts.entries()) {
  if (sample && i !== 3) continue;
  const args = [
    '-size',
    '1920x84',
    'xc:' + background,
    '-font',
    path.join(studio, 'kit/fonts/Geist-Bold.ttf'),
    '-gravity',
    'West',
    '-pointsize',
    '32',
    '-fill',
    gold,
    '-annotate',
    '+80+0',
    'LeetLLM Cinema',
    '-gravity',
    'Center',
    '-pointsize',
    '46',
    '-fill',
    ink,
    '-annotate',
    '+0+0',
    c.title,
  ];
  if (context[c.name]) {
    args.push(
      '-gravity',
      'West',
      '-pointsize',
      '26',
      '-fill',
      '#afd5cf',
      '-annotate',
      '+1186+2',
      context[c.name],
    );
  }
  args.push('-gravity', 'NorthWest');
  for (let j = 0; j < cuts.length; j++) {
    const x = 1830 - (cuts.length - 1 - j) * 24;
    args.push(
      '-fill',
      i === j ? gold : j < i ? '#91aaa6' : '#49635f',
      '-draw',
      'circle ' + x + ',42 ' + (x + (i === j ? 8 : 5)) + ',42',
    );
  }
  cmd('magick', args.concat(['-depth', '8', 'png24:head.png']));
  const video = 'scale=1760:990:flags=lanczos,pad=1920:1080:80:84:color=0x101716';
  if (sample) {
    ff(
      '-ss',
      '4.0',
      '-i',
      out + '/' + c.name + '.mp4',
      '-i',
      'head.png',
      '-filter_complex',
      '[0:v]' + video + '[p];[p][1:v]overlay=0:0,scale=960:540',
      '-frames:v',
      '1',
      'sample.png',
    );
    renameSync(path.join(folder, 'sample.png'), path.join(out, 'preview-sample.png'));
    process.exit();
  }
  const seconds = c.frames / fps;
  const fade =
    'fade=in:s=0:n=4:color=0x101716,fade=out:s=' + (c.frames - 7) + ':n=6:color=0x101716';
  const audio =
    'asetpts=PTS-STARTPTS,aresample=' +
    hz +
    ',atrim=end_sample=' +
    (c.frames * hz) / fps +
    ',afade=t=in:d=0.15,afade=t=out:st=' +
    (seconds - 0.28) +
    ':d=0.28';
  const filters =
    '[0:v]trim=end_frame=' +
    c.frames +
    ',setpts=PTS-STARTPTS,' +
    video +
    ',' +
    fade +
    '[p];[p][1:v]overlay=0:0[v];[0:a]' +
    audio +
    '[a]';
  ff(
    '-threads',
    '2',
    '-ss',
    String(c.first / fps),
    '-i',
    out + '/' + c.name + '.mp4',
    '-i',
    'head.png',
    '-filter_complex_threads',
    '2',
    '-filter_complex',
    filters,
    '-map',
    '[v]',
    '-map',
    '[a]',
    '-map_chapters',
    '-1',
    '-pix_fmt',
    'yuv420p',
    '-c:v',
    'libx264',
    '-crf',
    '15',
    '-preset',
    'fast',
    '-threads',
    '4',
    '-c:a',
    'pcm_s24le',
    '-video_track_timescale',
    '30000',
    '-movie_timescale',
    '30000',
    i + '.mov',
  );
}
const escapeVtt = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const vtt =
  'WEBVTT\n\n' +
  rows
    .map((r) => stamp(r.start) + ' --> ' + stamp(r.end) + '\n' + escapeVtt(r.text))
    .join('\n\n') +
  '\n';
const metadata = chapters
  .map((c) =>
    ['[CHAPTER]', 'TIMEBASE=1/1000', 'START=' + c.start, 'END=' + c.end, 'title=' + c.title].join(
      '\n',
    ),
  )
  .join('\n');
const save = (file, text) => writeFileSync(path.join(folder, file), text);
save('concat.txt', cuts.map((_, i) => 'file ' + i + '.mov').join('\n') + '\n');
save('meta.txt', ';FFMETADATA1\ntitle=LeetLLM Cinema · Twelve new films\n' + metadata + '\n');
save('preview.vtt', vtt);
const video = out + '/preview.part.mp4';
const credits = JSON.parse(readFileSync(out + '/interpretability.json'))
  .notes.split('\n')
  .find((s) => s.includes('CC BY'));
assert(credits);
ff(
  '-f',
  'concat',
  '-i',
  'concat.txt',
  '-i',
  'preview.vtt',
  '-i',
  'meta.txt',
  '-map',
  '0:v',
  '-map',
  '0:a',
  '-map',
  '1:s',
  '-map_metadata',
  '2',
  '-map_chapters',
  '2',
  '-c:v',
  'copy',
  '-af',
  'volume=-0.7dB',
  '-c:a',
  'aac',
  '-b:a',
  '512k',
  '-c:s',
  'mov_text',
  '-metadata',
  'comment=Interpretability. ' + credits,
  '-metadata:s:s:0',
  'language=eng',
  '-disposition:s:0',
  '0',
  '-movflags',
  '+faststart',
  video,
);
const probe = JSON.parse(
  cmd('ffprobe', ['-v', 'error', '-show_streams', '-show_chapters', '-of', 'json', video]),
);
assert.equal(+probe.streams[0].nb_frames, total);
assert.equal(probe.streams[0].r_frame_rate, '30/1');
assert(Math.abs(probe.streams[1].duration - total / fps) < 0.025);
assert.equal(probe.streams[2].codec_name, 'mov_text');
assert.equal(probe.chapters.length, clips.length);
ff('-threads', '2', '-i', video, '-map', '0:v', '-map', '0:a', '-f', 'null', '-');
ff('-ss', '2', '-i', video, '-frames:v', '1', '-q:v', '2', out + '/preview.jpg');
const room = {
  name: 'preview',
  title: 'Twelve new films',
  question: 'Choose a chapter to preview a film. Select the title below to watch it in full.',
  notes:
    'The preview uses excerpts from the twelve full films. Each film has notes about its example.\n\nIn Interpretability, we change one feature in Gemma. ' +
    credits,
  quality: 'Preview',
  width: 1920,
  height: 1080,
  fps: 30,
  rows,
  chapters,
  stills: [],
  duration: ms(total),
};
renameSync(video, out + '/preview.mp4');
writeFileSync(out + '/preview.json', JSON.stringify(room));
writeFileSync(out + '/preview.vtt', vtt);
