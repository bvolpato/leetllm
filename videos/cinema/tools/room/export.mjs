import { execFileSync as run } from 'node:child_process';
import {
  readFileSync as read,
  writeFileSync as write,
  renameSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  unlinkSync,
} from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { library as titles, studio, output as out, slugOf } from './films.mjs';
const edition = process.env.EDITION ?? 'final';
assert(['draft', 'final'].includes(edition), 'Set EDITION to final or draft.');
assert(process.argv.length > 2, 'Choose at least one film from ' + Object.keys(titles).join(', '));
const hash = (name) => createHash('sha256').update(read(name)).digest('hex');
const cmd = (name, args) => run(name, args, { encoding: 'utf8', maxBuffer: 5e6 }).trim();
function time(ms) {
  return new Date(ms).toISOString().slice(11, 23);
}
const probe = (movie) =>
  JSON.parse(
    cmd('ffprobe', ['-v', 'error', '-show_streams', '-show_chapters', '-of', 'json', movie]),
  );
function wrap(tokens) {
  const s = tokens.join(' ');
  if (s.length <= 42) return s;
  const split = tokens
    .slice(1)
    .map((_, i) => [tokens.slice(0, i + 1).join(' '), tokens.slice(i + 1).join(' ')]);
  return split
    .filter((p) => p.every((z) => z.length <= 42))
    .sort((a, b) => Math.abs(a[0].length - a[1].length) - Math.abs(b[0].length - b[1].length))[0]
    ?.join('\n');
}
// Keep a short sentence intact when possible. End a long cue at a natural pause.
function cues(beat, start) {
  const tokens = beat.say.trim().split(/\s+/);
  let n = 0;
  const words = tokens.map((s) => {
    const expanded =
      beat.words.length > tokens.length && /\b(qwen3|top-p|strewnterry|KV)\b/i.test(s);
    const count = expanded ? 2 : 1;
    const w = { start: start + beat.words[n].start, end: start + beat.words[n + count - 1].end };
    n += count;
    return w;
  });
  assert.equal(n, beat.words.length, beat.say);
  const best = [{ cost: 0, rows: [] }];
  for (let j = 1; j <= tokens.length; j++) {
    let min = Infinity;
    for (let i = 0; i < j; i++) {
      const text = wrap(tokens.slice(i, j));
      if (!text) continue;
      const seconds = words[j - 1].end - words[i].start;
      const edge =
        j === tokens.length || /[.?!]["”']?$/.test(tokens[j - 1])
          ? 0
          : /[,;:]$/.test(tokens[j - 1])
            ? 1.5
            : 5;
      const cost =
        best[i].cost +
        3 +
        edge +
        ((seconds - 3.25) / 2.65) ** 2 +
        (seconds < 1 || seconds > 6 ? 9 : 0);
      if (cost < min) {
        min = cost;
        best[j] = {
          cost,
          rows: [
            ...best[i].rows,
            {
              start: Math.round(words[i].start * 1000),
              end: Math.round(words[j - 1].end * 1000) + 300,
              text,
            },
          ],
        };
      }
    }
  }
  return best.at(-1).rows;
}
for (const name of process.argv.slice(2)) {
  const slug = slugOf(name),
    dir = path.join(studio, 'films', slug);
  const own = path.join(dir, 'node_modules/vizmatic');
  const library =
    process.env.VIZMATIC || (existsSync(own) ? own : path.join(studio, 'node_modules/vizmatic'));
  const { clockOf } = await import(pathToFileURL(path.join(library, 'dist/stage.js')));
  const timing = JSON.parse(read(dir + '/timing.json')),
    script = JSON.parse(read(dir + '/script.json'));
  const movie = dir + '/dist/' + slug + '-' + edition + '.mp4',
    base = out + '/' + name;
  const raw = probe(movie),
    v = raw.streams[0];
  const repair = name === 'tokens' && Number(v.nb_frames) === 9013 && v.avg_frame_rate !== '30/1';
  const duration = Math.round((repair ? v.nb_frames / 30 : v.duration) * 1000);
  const fix = repair
    ? ['-bsf:v', 'setts=pts=PTS:dts=(N-2)*512:duration=512', '-video_track_timescale', '15360']
    : [];
  function times(file) {
    const opts = [
      '-v',
      'error',
      '-select_streams',
      'v:0',
      '-show_entries',
      'packet=pts,dts',
      '-of',
      'json',
      file,
    ];
    return JSON.parse(cmd('ffprobe', opts)).packets;
  }
  if (repair) assert.equal(v.time_base, '1/15360');
  const [title, question, poster] = titles[name];
  const posterAt = +(process.env.POSTER ?? poster),
    quality = edition === 'final' ? 'Master' : 'Draft';
  const fps = edition === 'final' ? 30 : 15,
    width = edition === 'final' ? 1920 : 768,
    height = (width * 9) / 16;
  assert.equal(v.width, width);
  assert.equal(v.height, height);
  assert.equal(v.r_frame_rate, fps + '/1');
  const notes = existsSync(dir + '/under.md')
    ? read(dir + '/under.md', 'utf8')
        .replace(/^#+ .*?\n/, '')
        .trim()
    : '';
  const gallery = 'stills/' + name;
  assert(posterAt >= 0 && posterAt * 1000 < duration && !Number.isNaN(posterAt));

  const clock = clockOf(timing),
    rows = [],
    chapters = [];
  for (const s of timing.scenes) {
    chapters.push({
      id: s.id,
      start: Math.round(clock.scene(s.id).opens * 1000),
      title: s.title
        .replace(/^Question (one|two|three): /, '')
        .replace(/^Step (one|two|three): /, '')
        .replace(/^./, (s) => s.toUpperCase()),
    });
    s.beats.forEach((beat, i) => rows.push(...cues(beat, clock.beat(s.id, i).start)));
  }
  assert.equal(
    rows.map((r) => r.text.replaceAll('\n', ' ')).join(' '),
    script.scenes
      .flatMap((s) => s.beats)
      .map((b) => b.say.trim())
      .join(' '),
  );
  const vtt = rows
    .map((row, i) => {
      const prev = rows[i - 1],
        next = rows[i + 1];
      row.end = Math.min(Math.max(row.end, row.start + 1100), next ? next.start : duration);
      assert(
        row.end > row.start && row.end <= duration && (!prev || row.start >= prev.end),
        row.text,
      );
      return (
        time(row.start) +
        ' --> ' +
        time(row.end) +
        '\n' +
        row.text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
      );
    })
    .join('\n\n');
  const metadata = chapters
    .map((c, i) => {
      c.end = chapters[i + 1]?.start ?? duration;
      return [
        '[CHAPTER]',
        'TIMEBASE=1/1000',
        'START=' + c.start,
        'END=' + c.end,
        'title=' + c.title,
      ].join('\n');
    })
    .join('\n');
  const galleryDir = path.join(out, gallery);
  mkdirSync(galleryDir, { recursive: true });
  write(base + '.vtt', 'WEBVTT\n\n' + vtt + '\n');
  const meta = base + '.ffmeta';
  write(meta, ';FFMETADATA1\ntitle=LeetLLM · ' + title + ' (' + quality + ')\n' + metadata + '\n');
  const tmp = base + '.part.mp4';
  try {
    cmd('ffmpeg', [
      '-v',
      'error',
      '-y',
      '-i',
      movie,
      '-i',
      base + '.vtt',
      '-i',
      meta,
      '-map',
      '0:v:0',
      '-map',
      '0:a:0',
      '-map',
      '1:s:0',
      '-map_metadata',
      '2',
      '-map_chapters',
      '2',
      '-c:v',
      'copy',
      '-c:a',
      'copy',
      '-c:s',
      'mov_text',
      '-metadata:s:s:0',
      'language=eng',
      '-metadata:s:s:0',
      'handler_name=English',
      '-disposition:s:0',
      '0',
      ...fix,
      '-movie_timescale',
      repair ? '48000' : '1000',
      '-movflags',
      '+faststart',
      tmp,
    ]);
  } finally {
    rmSync(meta, { force: true });
  }
  const p = probe(tmp);
  if (repair) {
    const original = times(movie),
      corrected = times(tmp);
    assert.equal(p.streams[0].avg_frame_rate, '30/1');
    assert.equal(corrected.length, original.length);
    assert(
      corrected.every(
        ({ pts, dts }, n) => pts === original[n].pts && dts === (n - 2) * 512 && pts >= dts,
      ),
    );
    console.log('Tokens has regular decode times and retains every original presentation time.');
  }
  assert.equal(p.streams[0].nb_frames, v.nb_frames);
  assert.equal(p.streams[2].codec_name, 'mov_text');
  assert.equal(p.chapters.length, chapters.length);
  for (const [i, c] of chapters.entries()) {
    assert(
      Math.abs(+p.chapters[i].start_time * 1000 - c.start) <= 1.1,
      'wrong chapter at ' + c.title,
    );
    assert(
      Math.abs(+p.chapters[i].end_time * 1000 - c.end) <= 1.1,
      'wrong chapter end at ' + c.title,
    );
  }
  const digest = (file) =>
    cmd('ffmpeg', [
      '-v',
      'error',
      '-i',
      file,
      '-map',
      '0:v:0',
      '-map',
      '0:a:0',
      '-c',
      'copy',
      '-f',
      'streamhash',
      '-hash',
      'sha256',
      '-',
    ]);
  assert.equal(digest(tmp), digest(movie));
  cmd('ffmpeg', [
    '-v',
    'error',
    '-y',
    '-ss',
    String(posterAt),
    '-i',
    tmp,
    '-frames:v',
    '1',
    '-q:v',
    '2',
    base + '.jpg',
  ]);
  for (const old of readdirSync(galleryDir)) {
    if (old.endsWith('.png')) unlinkSync(path.join(galleryDir, old));
  }
  for (const ch of chapters) {
    const t = ((ch.start + ch.end) / 2000).toFixed(3);
    const file = path.join(galleryDir, 'film_t' + t.padStart(7, '0') + '.png');
    cmd('ffmpeg', ['-v', 'error', '-y', '-ss', t, '-i', tmp, '-frames:v', '1', file]);
  }
  renameSync(tmp, base + '.mp4');
  write(
    base + '.json',
    JSON.stringify({
      width,
      height,
      fps,
      quality,
      gallery,
      notes,
      title,
      question,
      name,
      duration,
      frames: v.nb_frames,
      rows,
      chapters,
      script: hash(dir + '/script.json'),
      movie: hash(base + '.mp4'),
      source: hash(movie),
      timing: hash(dir + '/timing.json'),
    }),
  );
  console.log(
    title,
    (duration / 1000).toFixed(1) + 's',
    v.width + 'x' + v.height,
    rows.length + ' cues',
    chapters.length + ' chapters',
  );
}
