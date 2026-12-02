// What the picture does that has a sound, with its time. Run any step with DICE_EVENTS=<file> and the list is written,
// and score.py makes the sounds from it, so a sound cannot drift away from its picture.
export interface Sound { t: number; kind: string; power: number; note?: number }
const list: Sound[] = []
export function hear(kind: string, t: number, power = 1, note?: number): void { list.push({ t, kind, power, ...(note === undefined ? {} : { note }) }) }
export function writeSounds(): void {
    const host = globalThis as { process?: { env: Record<string, string | undefined>; getBuiltinModule?: (name: string) => { writeFileSync: (path: string, text: string) => void } } }, path = host.process?.env['DICE_EVENTS']
    if (!path) return
    const seen = new Set<string>(), all = list.filter((s) => { const k = `${s.kind} ${s.t.toFixed(4)} ${s.note ?? ''}`; return seen.has(k) ? false : (seen.add(k), true) }).sort((a, b) => a.t - b.t)
    host.process!.getBuiltinModule!('fs').writeFileSync(path, JSON.stringify(all.map((s) => ({ ...s, t: Number(s.t.toFixed(4)), power: Number(s.power.toFixed(3)) }))))
}
