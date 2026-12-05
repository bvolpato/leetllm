import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { library, slugOf } from '../cinema/tools/room/films.mjs';
import { exercises } from '../cinema/tools/room/exercises.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../..');
const STUDIO = path.join(REPO, 'videos/cinema');

function withTempDir(fn) {
  const dir = mkdtempSync(path.join(tmpdir(), 'leetllm-cinema-test-'));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function makeStubVizmatic(root) {
  const dist = path.join(root, 'dist');
  mkdirSync(dist, { recursive: true });
  writeFileSync(
    path.join(dist, 'stage.js'),
    `export function clockOf(timing) {
  const lead = timing.lead ?? 0.6;
  const gap = timing.gap ?? 0.4;
  let now = lead;
  let prevEnd = 0;
  const scenes = new Map();
  for (const [si, s] of timing.scenes.entries()) {
    if (s.start !== undefined) now = s.start;
    const start = now;
    const opens = si === 0 ? 0 : s.start === undefined ? start - gap : prevEnd;
    const beats = [];
    for (const b of s.beats) {
      const hold = b.hold ?? 0;
      beats.push({ start: now, end: now + b.duration, until: now + b.duration + hold });
      now += b.duration + hold;
    }
    scenes.set(s.id, { opens, start, end: now, beats });
    prevEnd = now;
    now += gap;
  }
  return {
    scene: (id) => scenes.get(id),
    beat: (id, index) => scenes.get(id).beats[index],
  };
}
`,
  );
  return root;
}

test('density.py computes words and numbers per minute from timing.json beats', () => {
  const out = execFileSync(
    'python3',
    [path.join(STUDIO, 'tools/density.py'), 'transformer-3'],
    { encoding: 'utf8' },
  );
  assert.match(out, /\b\d+ words a minute, \d+\.\d numbers a minute\b/);
  assert.match(out, /118 words a minute, 0\.0 numbers a minute/);
});

test('density.py also supports scene-level duration fields in timing.json', () => {
  withTempDir((tmp) => {
    const filmDir = path.join(tmp, 'films/sample');
    mkdirSync(filmDir, { recursive: true });
    writeFileSync(
      path.join(filmDir, 'script.json'),
      JSON.stringify({
        scenes: [{ id: 'hook', beats: [{ say: 'One two three four five six.', hold: 0.5 }] }],
      }),
    );
    writeFileSync(
      path.join(filmDir, 'timing.json'),
      JSON.stringify({ scenes: [{ id: 'hook', duration: 3 }] }),
    );
    const out = execFileSync('python3', [path.join(STUDIO, 'tools/density.py'), 'sample'], {
      encoding: 'utf8',
      env: { ...process.env, LEETLLM_CINEMA_STUDIO: tmp },
    });
    assert.match(out, /120 words a minute, 0\.0 numbers a minute/);
  });
});

test('one.py cleans dead-PID lock tickets, ignores stray files, and preserves exit codes', () => {
  withTempDir((tmp) => {
    const waitDir = path.join(tmp, 'farm/gpu.lock.wait');
    mkdirSync(waitDir, { recursive: true });
    writeFileSync(path.join(waitDir, '0000000000.000-99999999'), '');
    writeFileSync(path.join(waitDir, 'stray-note'), '');

    const out = execFileSync(
      'python3',
      [path.join(STUDIO, 'tools/one.py'), 'python3', '-c', 'print("ok")'],
      { encoding: 'utf8', env: { ...process.env, LEETLLM_CINEMA_CACHE: tmp } },
    );
    assert.equal(out.trim(), 'ok');
    assert.equal(existsSync(path.join(waitDir, '0000000000.000-99999999')), false);
    assert.equal(existsSync(path.join(waitDir, 'stray-note')), true);
  });
});

test('unpack.py expands .xz and .webp assets without overwriting existing files', () => {
  withTempDir((tmp) => {
    const filmDir = path.join(tmp, 'films/sample');
    mkdirSync(filmDir, { recursive: true });
    copyFileSync(
      path.join(STUDIO, 'films/transformer-2/data/breadth.json.xz'),
      path.join(filmDir, 'breadth.json.xz'),
    );
    copyFileSync(
      path.join(STUDIO, 'films/attention-2/plates/blue-near.webp'),
      path.join(filmDir, 'blue-near.webp'),
    );

    const out = execFileSync('uv', ['run', path.join(STUDIO, 'tools/unpack.py'), 'sample'], {
      encoding: 'utf8',
      env: { ...process.env, LEETLLM_CINEMA_STUDIO: tmp },
    });
    assert.match(out, /films\/sample\/breadth\.json/);
    assert.match(out, /films\/sample\/blue-near\.png/);
    assert.ok(JSON.parse(readFileSync(path.join(filmDir, 'breadth.json'), 'utf8')));
    const png = readFileSync(path.join(filmDir, 'blue-near.png'));
    assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);

    writeFileSync(path.join(filmDir, 'breadth.json'), '{"sentinel":true}\n');
    const second = execFileSync('uv', ['run', path.join(STUDIO, 'tools/unpack.py'), 'sample'], {
      encoding: 'utf8',
      env: { ...process.env, LEETLLM_CINEMA_STUDIO: tmp },
    });
    assert.equal(second.trim(), '');
    assert.equal(readFileSync(path.join(filmDir, 'breadth.json'), 'utf8'), '{"sentinel":true}\n');
  });
});

test('room export, build, and excerpt replace stale stills and emit valid player assets', () => {
  withTempDir((tmp) => {
    const fakeStudio = path.join(tmp, 'studio');
    const filmDir = path.join(fakeStudio, 'films/transformer-3');
    const distDir = path.join(filmDir, 'dist');
    const showDir = path.join(tmp, 'show');
    const stubVizmatic = makeStubVizmatic(path.join(tmp, 'vizmatic'));
    mkdirSync(distDir, { recursive: true });

    const timing = JSON.parse(readFileSync(path.join(STUDIO, 'films/transformer-3/timing.json'), 'utf8'));
    let totalSec = timing.lead ?? 0.6;
    for (const s of timing.scenes) {
      for (const b of s.beats) totalSec += b.duration + (b.hold ?? 0);
      totalSec += timing.gap ?? 0.4;
    }
    totalSec += timing.tail ?? 0;

    copyFileSync(
      path.join(STUDIO, 'films/transformer-3/timing.json'),
      path.join(filmDir, 'timing.json'),
    );
    copyFileSync(
      path.join(STUDIO, 'films/transformer-3/script.json'),
      path.join(filmDir, 'script.json'),
    );
    copyFileSync(
      path.join(STUDIO, 'films/transformer-3/under.md'),
      path.join(filmDir, 'under.md'),
    );

    const draftMp4 = path.join(distDir, 'transformer-3-draft.mp4');
    execFileSync('ffmpeg', [
      '-nostdin',
      '-v',
      'error',
      '-y',
      '-f',
      'lavfi',
      '-i',
      `color=c=#101716:s=768x432:r=15:d=${totalSec.toFixed(3)}`,
      '-f',
      'lavfi',
      '-i',
      `anullsrc=r=48000:cl=stereo:d=${totalSec.toFixed(3)}`,
      '-shortest',
      '-c:v',
      'libx264',
      '-preset',
      'ultrafast',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      draftMp4,
    ]);

    const stillsDir = path.join(showDir, 'stills/transformer-lesson');
    mkdirSync(stillsDir, { recursive: true });
    writeFileSync(path.join(stillsDir, 'film_t999.999.png'), 'stale');

    const env = {
      ...process.env,
      LEETLLM_CINEMA_STUDIO: fakeStudio,
      SHOW: showDir,
      EDITION: 'draft',
      POSTER: '1',
      VIZMATIC: stubVizmatic,
    };

    execFileSync('node', [path.join(STUDIO, 'tools/room/export.mjs'), 'transformer-lesson'], {
      env,
      encoding: 'utf8',
    });

    const stills = readdirSync(stillsDir).filter((f) => f.endsWith('.png'));
    assert.equal(stills.includes('film_t999.999.png'), false, 'stale stills must be cleaned on export');
    assert.equal(stills.length, timing.scenes.length);
    assert.equal(existsSync(path.join(showDir, 'transformer-lesson.ffmeta')), false);

    execFileSync('node', [path.join(STUDIO, 'tools/room/build.mjs')], { env, encoding: 'utf8' });
    const html = readFileSync(path.join(showDir, 'index.html'), 'utf8');
    assert.equal(html.includes('FILM_DATA_HERE'), false);
    assert.match(html, /film\.height\+'p stills'/);
    assert.match(html, /"name":"transformer-lesson"/);

    execFileSync('node', [path.join(STUDIO, 'tools/room/excerpt.mjs')], { env, encoding: 'utf8' });
    assert.equal(existsSync(path.join(showDir, 'transformer-layer.mp4')), true);
    const vtt = readFileSync(path.join(showDir, 'transformer-layer.vtt'), 'utf8');
    assert.ok(vtt.startsWith('WEBVTT\n\n'));
  });
});

test('cinema metadata, exercises, room hashes, and lesson slugs stay synchronized', () => {
  const buildSrc = readFileSync(path.join(STUDIO, 'tools/room/build.mjs'), 'utf8');
  for (const m of buildSrc.matchAll(/name === '([^']+)' && f\.script\?\.startsWith\('([^']+)'\)/g)) {
    const [, name, prefix] = m;
    const scriptPath = path.join(STUDIO, 'films', slugOf(name), 'script.json');
    const digest = createHash('sha256').update(readFileSync(scriptPath)).digest('hex');
    assert.ok(digest.startsWith(prefix), `build.mjs hash prefix mismatch for ${name}: ${prefix} vs ${digest}`);
  }

  for (const name of Object.keys(library)) {
    const slug = slugOf(name);
    const timing = JSON.parse(readFileSync(path.join(STUDIO, 'films', slug, 'timing.json'), 'utf8'));
    const ex = exercises[name];
    assert.ok(ex, `missing practice exercise for ${name}`);
    assert.ok(
      timing.scenes.some((s) => s.id === ex[0]),
      `exercise chapter ${ex[0]} missing from ${slug}/timing.json`,
    );
    assert.ok(Number.isInteger(ex[3]) && ex[3] >= 0 && ex[3] < ex[2].length);
  }

  const contentDir = path.join(REPO, 'web/src/content');
  const validSlugs = new Set();
  for (const section of readdirSync(contentDir, { withFileTypes: true })) {
    if (!section.isDirectory()) continue;
    for (const item of readdirSync(path.join(contentDir, section.name), { withFileTypes: true })) {
      if (item.isDirectory()) validSlugs.add(item.name);
    }
  }
  const catalog = JSON.parse(readFileSync(path.join(STUDIO, 'catalog.json'), 'utf8'));
  for (const film of catalog.films) {
    for (const slug of film.lessons) {
      assert.ok(validSlugs.has(slug), `catalog.json references unknown lesson slug ${slug}`);
    }
  }
});

test('render.py validates --range and re-runs failed pre-checks on retry', () => {
  withTempDir((tmp) => {
    const fakeStudio = path.join(tmp, 'studio');
    const filmDir = path.join(fakeStudio, 'films/sample');
    const kitDir = path.join(fakeStudio, 'kit');
    const cacheDir = path.join(tmp, 'cache');
    const stubVizmatic = path.join(tmp, 'vizmatic');
    mkdirSync(filmDir, { recursive: true });
    mkdirSync(kitDir, { recursive: true });
    mkdirSync(path.join(stubVizmatic, 'dist'), { recursive: true });

    writeFileSync(path.join(filmDir, 'film.ts'), 'export default {}\n');
    writeFileSync(path.join(kitDir, 'index.ts'), 'export {}\n');
    // 70 seconds of silent stereo 16-bit WAV so pre-check (>60s) triggers.
    execFileSync('ffmpeg', [
      '-nostdin',
      '-v',
      'error',
      '-y',
      '-f',
      'lavfi',
      '-i',
      'anullsrc=r=8000:cl=mono:d=70',
      '-c:a',
      'pcm_s16le',
      path.join(filmDir, 'narration.wav'),
    ]);
    // Stub CLI creates an empty pre directory and exits without producing 16 stills.
    writeFileSync(
      path.join(stubVizmatic, 'dist/cli.js'),
      `import { mkdirSync } from 'node:fs';
const outIdx = process.argv.indexOf('--out');
if (outIdx >= 0) mkdirSync(process.argv[outIdx + 1], { recursive: true });
`,
    );

    const env = {
      ...process.env,
      LEETLLM_CINEMA_STUDIO: fakeStudio,
      LEETLLM_CINEMA_CACHE: cacheDir,
      VIZMATIC: stubVizmatic,
    };

    assert.throws(
      () =>
        execFileSync('uv', ['run', path.join(STUDIO, 'tools/render.py'), 'sample', '--draft', '--range', '10:5'], {
          env,
          stdio: 'pipe',
        }),
      (err) => /invalid range 10:5/.test(String(err.stderr)),
    );

    for (const attempt of [1, 2]) {
      assert.throws(
        () =>
          execFileSync('uv', ['run', path.join(STUDIO, 'tools/render.py'), 'sample', '--draft'], {
            env,
            stdio: 'pipe',
          }),
        (err) => /the film does not change, or a moment cannot be drawn/.test(String(err.stderr)),
        `attempt ${attempt} must fail the pre-check`,
      );
    }
  });
});
