import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { output, studio } from './films.mjs';

const source = join(output, 'transformer-lesson');
const clip = join(output, 'transformer-layer');
const { chapters, fps, rows } = JSON.parse(readFileSync(source + '.json'));
const { scenes } = JSON.parse(readFileSync(join(studio, 'films/transformer-3/script.json')));
const frame = (id) => Math.ceil((chapters.find((c) => c.id === id).start * fps) / 1000);
const first = frame('attention');
// Leave the cut to the roof out of the excerpt.
const last = frame('read') - Math.round(0.1 * fps);
const startMs = Math.round((first * 1000) / fps);
const endMs = Math.round((last * 1000) / fps);
const lines = rows.filter((r) => r.start >= startMs && r.end <= endMs);
const spoken = scenes
  .filter((s) => ['attention', 'feed', 'repeat'].includes(s.id))
  .flatMap((s) => s.beats.map((b) => b.say.trim()));
assert.equal(lines.map((c) => c.text.replaceAll('\n', ' ')).join(' '), spoken.join(' '));

const stamp = (ms) => new Date(ms - startMs).toISOString().slice(11, 23);
const escapeVtt = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const captions = lines.map(
  (r) => stamp(r.start) + ' --> ' + stamp(r.end) + '\n' + escapeVtt(r.text),
);
writeFileSync(clip + '.vtt', 'WEBVTT\n\n' + captions.join('\n\n') + '\n');
const seconds = (last - first) / fps;
const tmp = clip + '.part.mp4';
execFileSync('ffmpeg', [
  '-nostdin',
  '-v',
  'error',
  '-y',
  '-ss',
  String(first / fps),
  '-i',
  source + '.mp4',
  '-i',
  clip + '.vtt',
  '-t',
  String(seconds),
  '-map',
  '0:v:0',
  '-map',
  '0:a:0',
  '-map',
  '1:s:0',
  '-map_metadata',
  '-1',
  '-map_chapters',
  '-1',
  '-metadata',
  'title=Inside a transformer layer',
  '-metadata:s:s:0',
  'language=eng',
  '-c:v',
  'libx264',
  '-preset',
  'veryfast',
  '-crf',
  '16',
  '-threads',
  '4',
  '-c:a',
  'aac',
  '-b:a',
  '384k',
  '-af',
  'afade=t=in:d=0.17,afade=t=out:st=' + (seconds - 0.48) + ':d=0.48',
  '-c:s',
  'mov_text',
  '-disposition:s:0',
  '0',
  '-movflags',
  '+faststart',
  tmp,
]);
const {
  streams: [video, audio, subs],
} = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', tmp]));
assert.equal(+video.nb_frames, last - first);
assert(Math.abs(+audio.duration - seconds) < 0.025);
assert.equal(subs.codec_name, 'mov_text');
renameSync(tmp, clip + '.mp4');
