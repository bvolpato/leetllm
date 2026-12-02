// Throws of the die: a rigid body that falls on glass. node throws.ts writes throws.json.
// The word of a throw is known before. The start is searched, from seeds, until the body ends on the flat of the word.
import { readFileSync, writeFileSync } from 'node:fs'
import { frame } from '../lib/body.ts'
import { add, cross, dice as random, dot, mul, qaxis, qmul, qunit, sub, turn, unit, type Q, type V } from '../lib/math.ts'

const data = JSON.parse(readFileSync(new URL('./dice.json', import.meta.url), 'utf8')) as { words: string[]; n: V[]; rows: { t: number; h: number[]; ball: number }[]; fenced: { h: number[] } }
const G = 34

/** The corners of a body of planes. */
function corners(n: V[], h: number[]): V[] {
    const out: V[] = []
    for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) for (let k = j + 1; k < n.length; k++) {
        const c = cross(n[j]!, n[k]!), det = dot(n[i]!, c)
        if (Math.abs(det) < 1e-6) continue
        const p = mul(add(add(mul(c, h[i]!), mul(cross(n[k]!, n[i]!), h[j]!)), mul(cross(n[i]!, n[j]!), h[k]!)), 1 / det)
        if (n.every((m, q) => dot(m, p) <= h[q]! + 1e-6) && !out.some((o) => Math.hypot(...sub(o, p)) < 1e-4)) out.push(p)
    }
    return out
}
export interface Run { frames: number[][]; face: number; rest: number; hits: { t: number; v: number }[] }
/** Let a body go. 240 frames for each second: x, y, z and the turn. */
export function fall(points: V[], n: V[], start: { at: V; v: V; q: Q; w: V }, options: { bounce?: number; grip?: number; seconds?: number; inertia?: number } = {}): Run {
    const bounce = options.bounce ?? 0.34, grip = options.grip ?? 0.45, seconds = options.seconds ?? 5, I = options.inertia ?? 0.42, dt = 1 / 2400
    let { at, v, q, w } = start
    const frames: number[][] = [], hits: { t: number; v: number }[] = []
    let still = 0, rest = -1, lastHit = -1
    for (let s = 0; s < seconds * 2400; s++) {
        v = add(v, [0, 0, -G * dt])
        at = add(at, mul(v, dt))
        const l = Math.hypot(...w)
        if (l > 1e-9) q = qunit(qmul(qaxis(w, l * dt), q))
        const r = points.map((p) => turn(q, p)).filter((p) => p[2] + at[2] < 0.0005)
        if (r.length) {
            let deepest = 0
            for (const p of r) deepest = Math.min(deepest, p[2] + at[2])
            let blow = 0
            for (let it = 0; it < 12; it++) for (const p of r) {
                const u = add(v, cross(w, p))
                if (u[2] >= 0 && it > 0) continue
                const e = it === 0 && u[2] < -0.9 ? bounce : 0
                if (it === 0) blow = Math.max(blow, -u[2])
                const rn = cross(p, [0, 0, 1]), k = 1 + dot(rn, rn) / I, j = Math.max(0, -(1 + e) * u[2] / k)
                if (j <= 0) continue
                v = add(v, [0, 0, j]); w = add(w, mul(rn, j / I))
                // Friction, against the way that the point slides.
                const u2 = add(v, cross(w, p)), slide = Math.hypot(u2[0], u2[1])
                if (slide > 1e-6) {
                    const d: V = [-u2[0] / slide, -u2[1] / slide, 0], rt = cross(p, d), kt = 1 + dot(rt, rt) / I, jt = Math.min(grip * j, slide / kt)
                    v = add(v, mul(d, jt)); w = add(w, mul(rt, jt / I))
                }
            }
            if (blow > 1.2 && s / 2400 - lastHit > 0.05) { hits.push({ t: s / 2400, v: blow }); lastHit = s / 2400 }
            if (deepest < 0) at = add(at, [0, 0, -deepest * 0.5])
            // The glass takes a little of the turning.
            w = mul(w, 1 - 2.2 * dt); v = add(v, [-v[0] * 1.2 * dt, -v[1] * 1.2 * dt, 0])
        }
        if (s % 10 === 0) frames.push([...at, ...q])
        const quiet = r.length >= 3 && Math.hypot(...v) < 0.12 && Math.hypot(...w) < 0.2
        still = quiet ? still + 1 : 0
        if (still > 300 && rest < 0) { rest = s / 2400 - 300 / 2400; break }
    }
    let face = -1, low = -0.995
    n.forEach((m, i) => { const z = turn(q, m)[2]; if (z < low) { low = z; face = i } })
    return { frames, face: rest < 0 ? -1 : face, rest, hits }
}

const N20 = data.n.slice(0, 20), H20 = data.fenced.h, P20 = corners(N20, H20)
console.log('corners', P20.length, 'reach', Math.max(...P20.map((p) => Math.hypot(...p))).toFixed(2))
const lowest = (f: number[]) => { const q = [f[3], f[4], f[5], f[6]] as Q; let best = 0, z = 9; N20.forEach((n, i) => { const k = turn(q, n)[2]; if (k < z) { z = k; best = i } }); return best }
/** Look for a throw that ends on a flat and is good to look at: bounces, and then still. */
function search(face: number, seed: number, want: { high: number; from?: number; rest: [number, number]; hits: [number, number]; drift: number; spin?: number; reach?: number; /** Seen from below, it stays in this frame: pixels from the place where it lands, from a time on. */ frame?: [number, number, number] }, tries = 4000) {
    for (let k = 0; k < tries; k++) {
        const r = random(seed + k * 7919), s = (a: number, b: number) => a + (b - a) * r()
        const q = qunit([s(-1, 1), s(-1, 1), s(-1, 1), s(-1, 1)]), go = s(0, Math.PI * 2), side = s(0.4, 2.2)
        const run = fall(P20, N20, { at: [0, 0, want.high], v: [Math.cos(go) * side, Math.sin(go) * side, -s(0, 3)], q, w: want.spin ? mul(unit([s(-1, 1), s(-1, 1), s(-0.6, 0.6)]), s(want.spin * 0.85, want.spin)) : [s(-9, 9), s(-9, 9), s(-5, 5)] })
        if (run.face !== face) continue
        // It must not show its word too early: what is lowest at the first two blows is another flat.
        if (want.spin && run.hits.slice(0, 2).some((h) => lowest(run.frames[Math.max(0, Math.round(h.t * 240) - 3)]!) === face)) continue
        const last = run.frames[run.frames.length - 1]!, big = run.hits.filter((h) => h.v > 4).length
        if (want.frame) {
            const qe = [last[3], last[4], last[5], last[6]] as Q, up = turn(qe, frame(N20[face]!, [0, 1, 0])[1]), yaw = Math.PI / 2 - Math.atan2(up[1], up[0]), cy = Math.cos(yaw), sy = Math.sin(yaw)
            const [wide, high, since] = want.frame
            const out = run.frames.some((f, i) => {
                if (i < since * 240) return false
                const dx = f[0]! - last[0]!, dy = f[1]! - last[1]!, k = 3000 / (6 + f[2]!)
                return Math.abs((dx * cy - dy * sy) * k) > wide || Math.abs((dx * sy + dy * cy) * k) > high
            })
            if (out) continue
        }
        const hit = run.frames[Math.round(run.hits[0]!.t * 240)]!, far = Math.hypot(last[0]! - hit[0]!, last[1]! - hit[1]!)
        const from = Math.round(run.hits[0]!.t * 240), reach = Math.max(...run.frames.slice(from).map((f) => Math.hypot(last[0]! - f[0]!, last[1]! - f[1]!)))
        if (want.reach && reach > want.reach) continue
        if (run.rest < want.rest[0] || run.rest > want.rest[1] || big < want.hits[0] || big > want.hits[1] || far > want.drift) continue
        console.log('face', face, 'try', k, 'rest', run.rest.toFixed(2), 'hits', run.hits.map((h) => `${h.t.toFixed(2)}:${h.v.toFixed(1)}`).join(' '), 'drift', far.toFixed(2))
        return run
    }
    throw new Error(`no throw ends on ${face}`)
}
const pack = (run: Run) => ({ face: run.face, rest: Number(run.rest.toFixed(4)), hits: run.hits.map((h) => ({ t: Number(h.t.toFixed(4)), v: Number(h.v.toFixed(2)) })), frames: run.frames.map((f) => f.map((x) => Number(x.toFixed(5)))) })
const out: Record<string, ReturnType<typeof pack>> = {}
out['yes'] = pack(search(1, 11, { high: 11, rest: [1.5, 2.5], hits: [2, 5], drift: 9, spin: 13, frame: [430, 120, 0.46] }, 120000))
out['no'] = pack(search(0, 5, { high: 11, rest: [1.5, 2.6], hits: [2, 5], drift: 9, spin: 13, frame: [430, 130, 0.46] }, 120000))
out['if'] = pack(search(2, 23, { high: 9, rest: [1.2, 2.6], hits: [2, 4], drift: 1.2 }))
out['last'] = pack(search(1, 301, { high: 9, rest: [1.2, 2.2], hits: [2, 3], drift: 0.6 }))

// How often does a throw end on each flat, when it is thrown as here? This is not the count that shapes the die: with
// bounces, large flats win more. It is written down so that nobody has to guess.
const count = new Array<number>(20).fill(0)
let ended = 0
for (let k = 0; k < 400; k++) {
    const r = random(90000 + k * 104729), s = (a: number, b: number) => a + (b - a) * r(), q = qunit([s(-1, 1), s(-1, 1), s(-1, 1), s(-1, 1)])
    const run = fall(P20, N20, { at: [0, 0, 5], v: [s(-2, 2), s(-2, 2), 0], q, w: [s(-9, 9), s(-9, 9), s(-5, 5)] }, { seconds: 4 })
    if (run.face >= 0) { count[run.face]!++; ended++ }
}
console.log('bouncing throws', ended, count.map((c) => (c / ended).toFixed(2)).join(' '))
writeFileSync(new URL('./throws.json', import.meta.url), JSON.stringify({ g: G, rate: 240, throws: out, bouncing: { throws: ended, share: count.map((c) => Number((c / ended).toFixed(4))) } }))
export { unit }
