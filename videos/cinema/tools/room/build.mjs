import { exercises } from './exercises.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { library as names, studio, output as dir } from './films.mjs';
const data = [];
for (const name of Object.keys(names)) {
  const source = path.join(dir, name + '.json');
  if (!fs.existsSync(source)) continue;
  const f = JSON.parse(fs.readFileSync(source, 'utf8'));
  if (name === 'diffusion' && f.script?.startsWith('f5282909')) {
    f.detail = [
      228,
      'After rounding, the first 50-step output and the seven-step cat have the same eight final numbers. Both started with the first draw from random seed 1. The seven-step run rounded that starting draw. Neither output matched the target picture.',
    ];
  }
  if (name === 'dice' && f.script?.startsWith('787837f3')) {
    f.detail = [
      154,
      'Both rows use the same second draw. In the top row, the first token was “I” and the draw picks “am.” In the bottom row, the first token was “Yes” and the draw picks a comma. Changing the first token changed the probabilities for the next one.',
    ];
  }
  if (name === 'reasoning' && f.script?.startsWith('92b2f836')) {
    f.detail = [
      29,
      'Qwen’s optional thinking mode was off. We asked it to “Add one number at a time.” The intermediate sums were part of its visible answer. We chose this example because the edited digit affected the result. It cannot tell us how often that happens.',
    ];
  }
  if (name === 'moe' && f.script?.startsWith('e8c0970a')) {
    f.detail = [
      206,
      'Compare the two groups in Granite’s first layer. Gold marks the eight experts selected for “bank.” Blue marks the eight for “the.” No number appears in both groups. Other pairs of tokens can share experts.',
    ];
  }
  if (name === 'interpretability' && f.script?.startsWith('52806c95')) {
    f.detail = [
      44,
      'The sentence on screen continues with “Gate Bridge.” At “Golden,” Gemma can use only the words up through “Golden.” The strength of 532 comes from one feature at that word, before we changed anything.',
    ];
  }
  if (name === 'backprop' && f.script?.startsWith('00253628')) {
    f.detail = [
      186,
      'The backward pass starts at +1 because a one-unit change in the loss itself counts as one unit. At the middle slider, the slope is −3. Suppose two weights move that slider at rates of +2 and −1. Along this path, the first gets (−3) × (+2) = −6. The second gets (−3) × (−1) = +3. Each weight also gets any contributions from its other paths.',
    ];
  }
  if (name === 'reward-hacking' && f.script?.startsWith('3364bacf')) {
    f.detail = [
      123,
      'The judge usually chooses route B. The two numbers you saw belong to the judge. The lights in the box stand for a model learning from these choices. In practice, the model gives a route its own score. A high score for lighting the lamp near shore makes the boat more likely to do that again.',
    ];
  }
  if (name === 'quantization' && f.script?.startsWith('ed381a50')) {
    f.detail = [
      208,
      'Both example rulers have 16 marks. The wider ruler runs from −8 to 7 in steps of 1. The finer one runs from −0.8 to 0.7 in steps of 0.1. The same weight, 0.36, rounds to 0 on the wide ruler and to 0.4 on the fine one. Only the wide ruler can represent −8.',
    ];
  }
  if (name === 'transformer' && f.script?.startsWith('6d86516d')) {
    f.detail = [
      230,
      'The film compares restoring the link in one layer with restoring it in six. We also tested every other combination. With two layers, the choice of layers matters. With five, Williams already comes first in every combination.',
    ];
    const file = path.join(studio, 'films/transformer-2/data/subsets.json');
    f.subsets = JSON.parse(fs.readFileSync(file))
      .reverse()
      .map((v, k) => {
        const w = v.best[' Williams'] || 0,
          h = v.best[' Hood'] || 0;
        if (w + h !== v.sets || v.cutLayers !== 12 - k)
          throw Error('Check the layer data for ' + k);
        return [w, h];
      });
  }
  if (name === 'prompt-injection' && f.script?.startsWith('4d3cd815')) {
    f.detail = [
      207,
      'You can see the harbor through the empty frame. Nothing in the report says a postcard went to print. The gold tower you saw earlier was the designer’s proposal. To say what was printed, we would need some new evidence, such as a copy of the finished card.',
    ];
  }
  if (name === 'descent') {
    const jump = f.rows.find((r) => r.text.startsWith('Jump 13'));
    if (jump) {
      const data = path.join(studio, 'films/descent-2/data');
      const runs = JSON.parse(fs.readFileSync(path.join(data, 'walks.json')));
      const [, duration, actual] = fs
        .readFileSync(path.join(data, 'faithful.csv'), 'utf8')
        .split('\n')[3]
        .split(',')
        .map(Number);
      if (duration !== 3.333 || actual !== 74) throw Error('Check the geyser measurements');
      const predict = ([a, b]) => a * duration + b;
      const small = runs['plain 0.05'].map(predict),
        large = runs['plain 0.2'].map(predict);
      f.steps = small.slice(0, 15).map((v, i) => [v, large[i]]);
      const first = (n) => small.findIndex((x) => Math.round(x) === n);
      f.detail = [
        Math.round(jump.start / 1000 + 1),
        'At a learning rate of 0.05, the predictions at steps 14 and 600 were ' +
          small[14].toFixed(2) +
          ' and ' +
          small[600].toFixed(2) +
          ' minutes. The predictions first rounded to 78 and 75 minutes at steps ' +
          first(78) +
          ' and ' +
          first(75) +
          '.',
      ];
    }
  }
  if (name === 'hallucination') {
    const file = path.join(studio, 'films/hallucination-2/data/people.json');
    const { people } = JSON.parse(fs.readFileSync(file));
    const groups = [
      ['200+', 200, Infinity],
      ['140–199', 140, 200],
      ['100–139', 100, 140],
      ['Under 100', 0, 100],
      ['All', 0, Infinity],
    ];
    f.birthdays = groups.map(([label, low, high]) => {
      const rows = people.filter((p) => p.links >= low && p.links < high);
      const count = (key) =>
        ['right', 'wrong', 'I do not know'].map(
          (status) => rows.filter((p) => p[key].is === status).length,
        );
      return { label, total: rows.length, before: count('as it is'), after: count('sentence') };
    });
    f.detail = [
      138,
      'The two middle groups contain 49 people. Gemma later declined to give 49 dates. Those are different groups of people. Only 13 people belong to both.',
    ];
  }
  f.width ??= 768;
  f.height ??= 432;
  f.fps ??= 15;
  f.quality ??= 'Draft';
  const subdir = path.join(dir, f.gallery ?? 'stills/' + name);
  f.stills = fs.existsSync(subdir)
    ? fs
        .readdirSync(subdir)
        .filter((s) => s.endsWith('.png'))
        .sort()
    : [];
  const exercise = exercises[name];
  const chapter = exercise && f.chapters.find((c) => c.id === exercise[0]);
  if (chapter)
    f.practice = {
      chapter: chapter.start,
      question: exercise[1],
      answers: exercise[2],
      correct: exercise[3],
      explanation: exercise[4],
    };
  data.push(f);
}
if (!data.length) throw Error('Export at least one film before building the player.');
const preview = path.join(dir, 'preview.json');
if (fs.existsSync(preview)) {
  const reel = JSON.parse(fs.readFileSync(preview, 'utf8'));
  if (reel.chapters.every((c) => data.some((f) => f.name === c.id))) data.unshift(reel);
}
for (const f of data) {
  for (const ext of ['.mp4', '.jpg', '.vtt']) fs.accessSync(path.join(dir, f.name + ext));
}
const html = fs.readFileSync(new URL('./room.html', import.meta.url), 'utf8');
const tmp = dir + '/index.html.' + process.pid;
fs.writeFileSync(
  tmp,
  html.replace('FILM_DATA_HERE', () => JSON.stringify(data).replaceAll('<', '\\u003c')),
);
fs.renameSync(tmp, dir + '/index.html');
console.log(data.map((f) => [f.name, f.quality, f.rows.length, f.stills.length]));
