#!/usr/bin/env node
// Start the folder of a film from its entry in catalog.json: node new.mjs <slug>
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(fileURLToPath(import.meta.url)), slug = process.argv[2]
const { films } = JSON.parse(readFileSync(join(root, 'catalog.json'), 'utf8')), film = films.find((f) => f.slug === slug)
if (!film) {
    console.error(`No film ${slug ?? ''} in catalog.json. Films: ${films.map((f) => f.slug).join(' ')}`)
    process.exit(1)
}
const dir = join(root, 'films', slug)
if (existsSync(dir)) {
    console.error(`${dir} is there already`)
    process.exit(1)
}
const write = (name, text) => writeFileSync(join(dir, name), text)
const json = (name, data) => write(name, JSON.stringify(data, null, 2) + '\n')
mkdirSync(join(dir, 'scenes'), { recursive: true })
mkdirSync(join(dir, 'lib'), { recursive: true })
json('package.json', { name: `film-${slug}`, private: true, type: 'module' })
json('tsconfig.json', { extends: '../../tsconfig.base.json', compilerOptions: { paths: { 'vizmatic/stage': ['../../node_modules/vizmatic/dist/stage'] } }, include: ['**/*.ts'] })
json('meta.json', { title: film.title, description: film.idea, category: film.group, order: film.n, lessons: film.lessons })
json('film.json', {
    entry: 'film.ts', output: slug, look: 'midnight', voice: { name: 'af_heart', speed: 1.1 },
    check: ['--motion', '--text-size', '44'],
    mix: { polish: true, loudness: -14, music: { wav: 'assets/score.wav', level: -9, carve: 11, duck: 1.5 }, effects: [] },
})
json('script.json', {
    timeline: { intro: 0, pause: 0.35, gap: 0.35, tail: 3.2 },
    pronounce: { LLM: 'L L M', GPU: 'G P U', GPUs: 'G P Us' },
    scenes: [{ id: 'hook', title: 'Hook', beats: [{ say: film.hook, hold: 0.6 }] }],
})
write('treatment.md', `# ${film.title}\n\n- Idea: ${film.idea}\n- Hook in the catalog: ${film.hook}\n- World in the catalog: ${film.world}\n- Lessons: ${film.lessons.join(', ')}\n`)
write('film.ts', `import { cinema } from '../../kit'
import { hook } from './scenes/hook'
import timing from './timing.json'

export default cinema({
    title: ${JSON.stringify(film.title)},
    description: ${JSON.stringify(film.idea)},
    timing,
    scenes: { hook },
})
`)
write('scenes/hook.ts', `import type { SceneFunction } from 'vizmatic/stage'
import { C, heart } from '../../../kit'

export const hook: SceneFunction = (s) => {
    s.add(heart(${JSON.stringify(film.title)}, 0, 0, 120, C.ink))
}
`)
write('sources.md', '# Sources\n\nOne entry for each fact with a name, a date or a number: the claim, the link, and the sentence that you read.\n')
console.log(`films/${slug}: write treatment.md first (see FORMAT.md and tools/briefs/writer.md)`)
