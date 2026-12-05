// Nothing in the film may flash: a thing lives for four frames of 30 a second or more, and what goes does not come back at once.
import type { State } from './state'

const LEAST = 4
/** Look at the states of a picture, one for each frame, in their order. `found` says what lives too short, or is gone too short. */
export function flashes(): { look: (n: number, s: State) => void; found: () => string[] } {
    const born = new Map<string, number>(), gone = new Map<string, number>(), bad: string[] = []
    let last = new Set<string>(), first = NaN
    const at = (n: number) => `${Math.floor(n / 1800)}:${((n / 30) % 60).toFixed(2)}`
    return {
        look: (n, s) => {
            if (Number.isNaN(first)) first = n
            const ids = new Set([...s.things, ...s.over].filter((x) => x.a > 0.15).map((x) => x.id))
            for (const id of ids) if (!last.has(id)) { const g = gone.get(id); if (g !== undefined && n - g < LEAST) bad.push(`${id} is gone for ${n - g} frames at ${at(g)}`); born.set(id, n) }
            for (const id of last) if (!ids.has(id)) { const b = born.get(id)!; if (b > first && n - b < LEAST) bad.push(`${id} lives for ${n - b} frames at ${at(b)}`); gone.set(id, n) }
            last = ids
        },
        found: () => bad,
    }
}
