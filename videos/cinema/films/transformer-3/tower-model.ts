import trace from './trace.json'
import continuation from '../transformer-2/data/panes.json'
// The place of the film: an open tower of twelve slabs of graphite on a pale foundation, on an empty airfield after rain, in the evening.
// One unit is 0.4 m. x goes along the tokens, y goes away from us, z goes up. Column k is at x = (k - 2) * 2.
import { letters, numbers, picture, rect, shader, type CameraPose, type Node } from 'vizmatic/stage'
import { FITS, FROM_COMEDIAN, OUTLAW, RUNS, TOKENS, vector } from '../transformer-2/lib/data'
import { dust, flow, gather, sparks, swarm, type Run, type Spark, type Swarm } from '../transformer-2/lib/fx'

export const PITCH = 2.0, FLOOR = 2.3, SLAB1 = 2.8, PANE: [number, number] = [1.6, 1.2], BLOCK_Y = -3.2
export const colX = (k: number): number => (k - 2) * PITCH
export const slabZ = (l: number): number => SLAB1 + (l - 1) * FLOOR
export const paneZ = (l: number): number => (l === 0 ? 1.62 : slabZ(l) + 0.91)

/** The light of an hour: the line of the shadow of the Earth on the tower, the sun, and how far the night is. */
export interface Hour { line: number; sun: [number, number, number]; toSun: [number, number, number]; night: number; /** How much light the evening sky has, and how wet the ground is. */ sky?: number; wet?: number; /** How much of the sky is that of a frost morning. */ dawn?: number; /** The blue hour, and the glow that the sun leaves over the horizon. */ blue?: number; after?: number }
/** Letters that stand in the place, or a cell that is opened: a tile with its number. */
export interface Sign { /** How much larger it is. */ scale?: (t: number) => number; /** Where it is when it moves: x, y, z. */ at?: (t: number) => readonly [number, number, number]; /** A pane of glass with red letters, or red letters. */ glass?: boolean; text: string; x: number; z: number; size: number; tile?: { w: number; h: number; /** The number of a cell. 9 is an amber bar, 8 to 8.9 a board with a frame that is more and more lit. */ value: number | ((t: number) => number) }; amber?: boolean; y?: number; show?: (t: number) => number; /** How much of its letters is written, from the left. */ wipe?: (t: number) => number; /** How far it is turned over, 1 is upright. */ flip?: (t: number) => number; /** How much of it is drawn to the right, for a bar. */ grown?: (t: number) => number }
export interface Beam { from: number; to: number; value: number; warm?: boolean; /** The floor, how far it has come, and how strong it is. */ level?: number; head?: number; power?: number }
/** A panel: its light, how many of its rows are lit (from below), how far it is unfolded (or, on the ground, out of the ground), and how much of it is the next state. */
export type Panel = readonly [power: number, rows: number, open: number, next: number]
export interface WorldOptions {
    name: string
    camera: (t: number) => CameraPose
    hour: (t: number) => Hour
    /** How much light the vector of column k on level l gives. */
    power: (t: number, k: number, l: number) => number | Panel
    sparks?: readonly Spark[]
    /** Panels whose lights whirl and land as new numbers, and lights that become letters. */
    swarms?: readonly Swarm[]
    gathers?: readonly Parameters<typeof gather>[]
    /** The wave of the places (its x, its amount), the doors of the twelve floors (0 shut, 1 open) and how much of them is there, the blade (gap, its lower edge, its amount), the tray (z, amount), the fences, the grain of the learned numbers (a floor), the light of the giant. */
    gaps?: (t: number) => [number, number, number, number]
    fall?: (t: number) => number
    tried?: (t: number) => number
    /** The sentences that were tried, in two lines each (ours first), where ours is (x, y, z, size), and how strong its light and the last sun are. */
    sentences?: readonly string[]
    ours?: (t: number) => readonly [number, number, number, number]
    oursLit?: (t: number) => number
    triedSun?: (t: number) => number
    wave?: (t: number) => [number, number]
    /** How far the panels of the ground stand out of the tower (y), how much of each list of a place stands there, and its y. */
    front0?: (t: number) => number
    places?: (t: number) => readonly number[]
    placeY?: (t: number) => number
    /** Five vectors on their way: z, amount, y, and the level of their numbers. The white frame of the vector of Robin: z, amount, y. How many of the five frames of the ground are lit. */
    ride?: (t: number) => readonly [number, number, number, number]
    hero?: (t: number) => readonly [number, number, number]
    /** Only the vector of Robin is on its way, at this x. */
    rideX?: number
    frames?: (t: number) => number
    /** Light along the foundation, on the edges of the first slabs (how many, how much), and along the roof. */
    lines?: (t: number) => readonly [foot: number, floors: number, glow: number, roof: number]
    blockLit?: (t: number, k: number) => number
    markLit?: (t: number) => readonly [number, number]
    /** Empty marks behind the blocks, how much they are lit. */
    marks?: (t: number) => number
    /** The beams to Robin on all twelve floors (from column k on floor l): the number, how strong, how far it has come, how far it is broken. */
    web?: (t: number, k: number, l: number) => readonly [value: number, power: number, head: number, broken: number]
    /** A list of 768 numbers that is on its way: where it is, how large, which one (0 the list of the lamp, 1 laid over the vector, 2 what it adds), how bright, and its frame. */
    card?: (t: number) => readonly [x: number, y: number, z: number, size: number, of: number, power: number, frame: number]
    card2?: (t: number) => readonly [x: number, y: number, z: number, size: number, of: number, power: number, frame: number]
    /** The words of the panels on the edge of the slab under them, where a floor is large enough. The slab whose number is not there. */
    names?: (t: number) => number
    noMark?: (t: number) => number
    /** What comes from comedian: how amber its own panel is, how much of it has come to Robin, how dark the other cells of Robin are, and how much of the amber stays. */
    fromComedian?: (t: number) => readonly [source: number, came: number, dark: number, stays: number]
    /** The wall of the feed-forward network at Robin on a floor: how much of it is there, and its light. */
    nets?: (t: number, l: number) => readonly [show: number, light: number]
    /** Which run the cells of Robin are from: 0 the normal one, and then those of RUNS. */
    testRun?: (t: number) => number
    /** The wall of 3,072 lamps in the box of Robin on floor 1: how much of it is there, where the line of light is (0 to 1.3, for a second line 2 to 3.3), how strong the lamps that fit are. */
    lamps?: (t: number) => readonly [show: number, scan: number, lit: number]
    /** How many of the lamps of the runway are lit, 0 to 1. */
    runway?: (t: number) => number
    /** Threads of light: from, to, and how strong. */
    links?: (t: number) => readonly (readonly [readonly [number, number, number], readonly [number, number, number], number])[]
    /** The rail of light from the vector of Robin to its sign: z, how far, amount. Walls between the panels of floor 1. A shimmer over the panel of Robin: z, how far, amount. */
    rail?: (t: number) => readonly [number, number, number]
    walls?: (t: number) => number
    shimmer?: (t: number) => readonly [number, number, number]
    /** The arcs run over the slab, in front of the panels. */
    low?: boolean
    doors?: (t: number, l: number) => number
    doorsShow?: (t: number) => number
    blade?: (t: number) => [number, number, number]
    tray?: (t: number) => [number, number]
    fence?: (t: number) => [number, number]
    grain?: (t: number) => number
    giant?: (t: number) => number
    dead?: (t: number) => number
    width?: (t: number) => number
    cols?: number | ((t: number) => number)
    most?: number
    /** 1 for the text with outlaw. How high block 4 is lifted, and how many floor numbers light. */
    other?: (t: number) => number
    lifted?: (t: number) => number
    liftK?: number
    floors?: (t: number) => number
    /** The slabs that are there, the hand, the person, the beams of layer 1, the blocks. */
    hand?: (t: number) => [number, number, number, number]
    /** How far the person is sheared, so that it stands straight in a picture from below. */
    lean?: (t: number) => number
    person?: [number, number, number, number] | ((t: number) => [number, number, number, number])
    beams?: (t: number) => Beam[]
    blocks?: (t: number) => number
    signs?: Sign[]
    /** A sheet of paper on a stand, under a lamp: what is on it, and where it is (x, y, z of its middle, how much). */
    page?: { node: Node; at: (t: number) => [number, number, number, number] }
    /** The glass of Llama 3.1 405B behind the tower, at the same scale: where its middle is, how far behind, and how much of it is there. */
    llama?: (t: number) => [x: number, y: number, show: number]
    /** How high the last block still is, an amber bar over a block (x, y, how high, how much), and a plane of light (z, how much). */
    drop?: (t: number) => number
    amber?: (t: number) => [number, number, number, number]
    here?: (t: number) => [number, number]
    glow?: number
    exposure?: number
    samples?: number
}

/** The sky of an evening and of a night, and what stands far away on the airfield. */
export const SKY = /* glsl */ `
// ── The sky ─────────────────────────────────────────────────────────────────
// Opposite of the sun: the shadow of the Earth over the horizon, and over it the rose band.
vec3 duskSky(vec3 d, float cloudy) {
    float e = d.z, away = dot(normalize(d.xy + 1e-5), -normalize(toSun.xy)), west = smoothstep(0.35, -0.9, away);
    vec3 shadow_ = vec3(0.135, 0.175, 0.285), belt = vec3(0.56, 0.345, 0.375), mid = vec3(0.335, 0.375, 0.545), top = vec3(0.070, 0.125, 0.300);
    vec3 c = mix(shadow_, belt, smoothstep(0.015, 0.125, e));
    c = mix(c, mid, smoothstep(0.10, 0.30, e)); c = mix(c, top, smoothstep(0.22, 0.95, e));
    vec3 w = mix(vec3(2.6, 1.15, 0.38), vec3(1.15, 0.74, 0.46), smoothstep(0.0, 0.16, e)); w = mix(w, vec3(0.42, 0.46, 0.56), smoothstep(0.12, 0.42, e)); w = mix(w, top, smoothstep(0.35, 1.0, e));
    c = mix(c, w, west);
    if (blue > 0.001) { vec3 b = mix(vec3(0.050, 0.075, 0.135), vec3(0.135, 0.195, 0.33), smoothstep(0.01, 0.10, e)); b = mix(b, vec3(0.080, 0.125, 0.245), smoothstep(0.08, 0.30, e)); b = mix(b, vec3(0.022, 0.042, 0.105), smoothstep(0.22, 0.95, e)); c = mix(c, b + west * vec3(0.10, 0.10, 0.11) * exp(-e * 9.0), blue); }
    if (dawn > 0.001) { float east = smoothstep(0.15, 1.0, dot(normalize(d.xy + 1e-5), normalize(toSun.xy))); vec3 m = mix(vec3(0.74, 0.60, 0.52), vec3(0.52, 0.58, 0.68), smoothstep(0.0, 0.18, e)); m = mix(m, vec3(0.15, 0.27, 0.50), smoothstep(0.12, 0.75, e)); m = mix(m, mix(vec3(3.4, 1.9, 0.85), m, smoothstep(0.0, 0.40, e)), east); float sd_ = max(0.0, dot(d, toSun)); m += vec3(2.2, 1.3, 0.6) * (pow(sd_, 40.0) + 8.0 * pow(sd_, 1500.0)); c = mix(c, m, dawn); }
    c *= skyLight;
    if (cloudy > 0.0 && e > 0.01) {
        vec2 q = d.xy / (e + 0.09);
        float f = tileFbm(vec3(q * vec2(0.16, 0.55) + 3.0, 0.4), 6), g = smoothstep(0.02, 0.42, f + 0.10) * smoothstep(0.02, 0.10, e) * smoothstep(0.75, 0.25, e);
        c = mix(c, skyLight * mix(mix(vec3(0.60, 0.33, 0.33), vec3(0.78, 0.50, 0.42), smoothstep(0.1, 0.5, e)), vec3(0.75, 0.72, 0.70), dawn), 0.42 * g * cloudy);
    }
    return c;
}
float deck(vec3 d) { float e = max(d.z, 0.0); vec2 q = d.xy / (e + 0.16); return smoothstep(0.30, 0.62, e + 0.35 * tileFbm(vec3(q * 0.42, 1.7), 6)); }
vec3 nightSky(vec3 d) {
    float e = d.z, az = atan(d.x, d.y);
    vec3 c = mix(vec3(0.026, 0.042, 0.088), vec3(0.0060, 0.0105, 0.0260), smoothstep(0.0, 0.42, e));
    c += vec3(0.060, 0.040, 0.030) * exp(-e * 26.0) * (0.6 + 0.4 * sin(az * 3.0 + 1.0));
    float f = deck(d);
    c += stars(d, 0.35) * (1.0 - 0.75 * f) * smoothstep(0.04, 0.22, e) * 0.75;
    vec2 q = d.xy / (max(e, 0.0) + 0.16);
    float lump = tileFbm(vec3(q * 0.9, 3.1), 7);
    // Light of the front on the clouds over it.
    float over_ = exp(-dot(d.xy - vec2(0.0, 0.35), d.xy - vec2(0.0, 0.35)) * 2.6);
    return mix(c, vec3(0.020, 0.024, 0.036) * (1.0 + 1.9 * lump) + front_ * vec3(0.040, 0.030, 0.040) * over_ * (1.0 + 1.7 * lump), f);
}
vec3 afterGlow(vec3 d) { float e = max(d.z, 0.0), w = smoothstep(-0.15, 1.0, dot(normalize(d.xy + 1e-5), normalize(toSun.xy))); return after * w * (vec3(1.45, 0.62, 0.16) * exp(-e * 17.0) + vec3(0.17, 0.085, 0.11) * exp(-e * 5.5)); }
vec3 skyOf(vec3 d) { vec3 e = normalize(vec3(d.xy, abs(d.z) + 0.001)); return mix(duskSky(e, 1.0), nightSky(e), night) + afterGlow(e); }
/** What a rough thing has from the sky around a direction. */
vec3 skySoft(vec3 d) { vec3 e = normalize(vec3(d.xy, abs(d.z) * 0.9 + 0.12)); return mix(mix(duskSky(e, 0.0), mix(vec3(0.24, 0.27, 0.40), vec3(0.42, 0.45, 0.50), dawn) * skyLight, 0.35), vec3(0.011, 0.015, 0.027), night) + afterGlow(e) * 0.5; }

/** What stands far away: a line of trees, a hangar, some lights. */
vec3 far_(Ray r, vec3 c) {
    vec3 d = r.direction; float az = atan(d.x, d.y), e = d.z / length(d.xy);
    float trees = 0.014 + 0.010 * valueNoise(vec2(az * 26.0, 0.5)) + 0.006 * valueNoise(vec2(az * 90.0, 1.5)) + 0.004 * valueNoise(vec2(az * 240.0, 2.5));
    float m = smoothstep(trees + 0.0012, trees - 0.0012, e);
    vec3 dark_ = mix(vec3(0.030, 0.038, 0.060) * skyLight, vec3(0.0035, 0.0040, 0.0060), night);
    c = mix(c, mix(dark_, c, 0.35 * (1.0 - night)), m);
    for (int i = 0; i < 9; i++) { float a = -1.1 + float(i) * 0.27 + 0.06 * sin(float(i) * 7.3), h_ = 0.004 + 0.002 * sin(float(i) * 3.1); vec2 q = vec2(az - a, e - h_); float l = exp(-dot(q, q) * 1.6e6); c += l * (i % 4 == 1 ? vec3(1.6, 0.25, 0.12) : vec3(1.5, 1.15, 0.7)) * mix(0.8, 1.6, night); }
    return c;
}
`
const GLSL = /* glsl */ `
const float PX = 2.0, FL = 2.3, S1 = 2.8, BY = -3.2;
const float HW = 0.80, HH = 0.60;
const vec2 HALF_ = vec2(0.80, 0.60);
float colOf(float x) { return clamp(floor(x / PX + 2.5), 0.0, ceil(cols - 0.001) - 1.0); }
float colAt(float k) { return (k - 2.0) * PX; }
float slabOf(float z) { return clamp(floor((z - S1) / FL + 0.5), 0.0, 11.0); }
float levelOf(float z) { return z < 2.7 ? 0.0 : clamp(floor((z - S1) / FL), 0.0, 11.0) + 1.0; }
float paneMid(float l) { return l < 0.5 ? 1.62 : S1 + (l - 1.0) * FL + 0.91; }
float right_() { return colAt(cols - 1.0) + 1.45; }
float towerBox(vec3 p) { float a = -5.35, b = right_(); return sdBox(p - vec3(0.5 * (a + b), 0.15, 14.95), vec3(0.5 * (b - a), 1.35, 14.95)); }
// A hand in a work glove, with its fingers on the edge of a block. One unit is half a meter.
const vec3 WA = vec3(0.10, 0.20, 0.19), ARM = vec3(0.9001, 0.0857, 0.4272);
vec2 handM(vec3 p) {
    vec3 q = (p - hand.xyz) / 1.28;
    float far_ = length(q - vec3(0.0, 0.0, 0.08)), arm = sdCapsule(q, WA, WA + ARM * 7.0, 0.27);
    if (far_ > 0.75 && arm > 0.3) return vec2(min(far_ - 0.6, arm - 0.1) * 1.28, 6.0);
    // The back of the hand, four fingers that go over the edge and down, and the thumb.
    float d = sdEllipsoid(turnZ(q - vec3(-0.01, 0.075, 0.115), 0.25), vec3(0.135, 0.15, 0.072));
    for (int j = 0; j < 4; j++) {
        float u = float(j), x = -0.115 + u * 0.073, l = j == 0 ? 0.88 : j == 3 ? 0.82 : 1.0;
        vec3 a = vec3(x, -0.01 + 0.012 * u, 0.130), b = vec3(x - 0.008, -0.130 * l - 0.015, 0.085), c = vec3(x - 0.010, -0.150 * l - 0.02, -0.02 * l), e = vec3(x - 0.010, -0.128 * l - 0.02, -0.125 * l);
        float fg = smin(sdCapsule(q, a, b, 0.037), smin(sdCapsule(q, b, c, 0.035), sdCapsule(q, c, e, 0.032), 0.012), 0.012);
        d = smin(d, fg, 0.014);
        d = min(d, 1e3);
    }
    float thumb = smin(sdCapsule(q, vec3(-0.07, 0.09, 0.09), vec3(-0.170, 0.00, 0.040), 0.043), sdCapsule(q, vec3(-0.170, 0.00, 0.040), vec3(-0.190, -0.105, 0.030), 0.037), 0.015);
    d = smin(d, thumb, 0.025);
    float al = dot(q - WA, ARM); vec3 ax = q - WA - ARM * al; float rr = length(ax), an = atan(ax.z, ax.y);
    d = smin(d, sdCapsule(q, vec3(0.02, 0.12, 0.13), WA + ARM * 0.06, 0.092), 0.06);
    d += 0.0016 * noise(q * 22.0) + 0.0006 * noise(q * 110.0);
    // A wrinkle at each knuckle.
    d += 0.003 * sin(q.y * 95.0) * smoothstep(0.03, 0.0, abs(q.y + 0.05)) * step(0.0, 0.2 - q.x);
    float cuff = max(rr - 0.112 - 0.006 * sin(an * 34.0) - 0.004 * sin(al * 30.0), max(0.055 - al, al - 0.26)) * 0.8;
    float fold = 0.008 * sin(al * 13.0 + 3.0 * noise(q * 3.0) + 1.5 * sin(an)) + 0.014 * noise(q * vec3(4.0, 9.0, 9.0));
    float sleeve = max(rr - (0.140 + 0.065 * smoothstep(0.18, 1.6, al)) - fold * smoothstep(0.24, 0.5, al), 0.21 - al) * 0.75;
    vec2 m = vec2(d, 6.0);
    if (cuff < m.x) m = vec2(cuff, 8.0);
    if (sleeve < m.x) m = vec2(sleeve, 9.0);
    return vec2(m.x * 1.28, m.y);
}
float handD(vec3 p) { return handM(p).x; }
int nameOf(float k) { return k > 0.5 && k < 4.5 && gaps[int(k) - 1] < 0.5 ? int(plainAt + 0.5) + int(k) : int(k) + 15 * int(other + 0.5); }
float upOf(float k) { return fall + ( k > blocks - 1.5 ? drop : abs(k - liftK) < 0.1 ? lifted : 0.0); }
float coat(vec3 p) {
    vec3 q = (p - person.xyz) / person.w; q.x += lean * q.z;
    float b = sdBox(q - vec3(0.0, 0.0, 0.9), vec3(0.45, 0.35, 0.95));
    if (b > 0.3) return (b + 0.05) * person.w;
    float z = q.z, w = mix(0.235, 0.165, smoothstep(0.25, 1.35, z)) + 0.02 * sin(atan(q.y, q.x) * 7.0) * smoothstep(1.0, 0.3, z);
    float body_ = max(length(q.xy * vec2(1.0, 1.28)) - w, max(z - 1.46, 0.24 - z));
    body_ = smin(body_, sdEllipsoid(q - vec3(0.0, 0.0, 1.36), vec3(0.225, 0.13, 0.12)), 0.08);
    float arms = min(sdCapsule(q, vec3(0.21, 0.0, 1.34), vec3(0.245, 0.05, 0.86), 0.06), sdCapsule(q, vec3(-0.21, 0.0, 1.34), vec3(-0.245, 0.05, 0.86), 0.06));
    float head_ = smin(sdEllipsoid(q - vec3(0.0, 0.0, 1.635), vec3(0.088, 0.104, 0.122)), sdCapsule(q, vec3(0.0, 0.0, 1.45), vec3(0.0, 0.0, 1.55), 0.055), 0.03);
    float legs = min(sdCapsule(q, vec3(0.085, 0.0, 0.05), vec3(0.085, 0.0, 0.5), 0.062), sdCapsule(q, vec3(-0.085, 0.05, 0.05), vec3(-0.085, 0.0, 0.5), 0.062));
    return min(min(smin(body_, arms, 0.04), head_), legs) * person.w * 0.85;
}
// The blocks of the text: porcelain, with raised letters.
vec2 blocksD(vec3 p) {
    if (blocks < 0.5) return vec2(1e3, 4.0);
    float a_ = colAt(0.0) - 1.1, b_ = colAt(blocks - 1.0) + 1.1, box_ = sdBox(p - vec3(0.5 * (a_ + b_), BY, 0.46 + fall + 0.5 * max(drop, lifted)), vec3(0.5 * (b_ - a_), 0.36, 0.46 + 0.5 * max(drop, lifted)));
    if (box_ > 0.35) return vec2(box_ - 0.05, 4.0);
    // The block of this place, and its neighbor on the side that is nearer.
    float k0 = floor(p.x / PX + 2.5), side_ = p.x - colAt(k0) > 0.0 ? 1.0 : -1.0; vec2 best = vec2(1e3, 4.0);
    for (int e = 0; e < 2; e++) {
        float k = clamp(k0 + float(e) * side_, 0.0, blocks - 1.0);
        vec3 q = p - vec3(colAt(k), BY, 0.45 + upOf(k));
        float w2 = min(0.98, 0.5 * nameSize(int(k) + 15 * int(other + 0.5)).x + 0.13), L_ = k > 0.5 && k < 4.5 ? mix(1.01, w2, gaps[int(k) - 1]) : w2, R_ = k < 3.5 ? mix(1.01, w2, gaps[int(k)]) : w2, body_ = sdRoundBox(q - vec3(0.5 * (R_ - L_), 0.0, 0.0), vec3(0.5 * (L_ + R_), 0.32, 0.45), 0.06), face = -q.y - 0.32;
        if (body_ < best.x) best = vec2(body_, 4.0);
        if (face > -0.1 && face < 0.12 && abs(q.x) < w2) { float w = name(nameOf(k), vec2(q.x, q.z + 0.01)), letter = max(smax(w, face - 0.024, 0.012), -0.05 - face); if (letter < best.x) best = vec2(letter, 5.0); }
        else if (abs(q.x) < w2 && abs(q.z) < 0.3) best.x = min(best.x, max(0.03, body_ - 0.03));
    }
    return best;
}
vec2 map(vec3 p) {
    vec2 d = blocksD(p);
    if (hand.w > 0.5) { vec2 h = handM(p); if (h.x < d.x) d = h; }
    if (person.w > 0.01) { float c = coat(p); if (c < d.x) d = vec2(c, 7.0); }
    if (amber.w > 0.01) { float b = sdRoundBox(p - vec3(amber.xy, 0.9 + 0.5 * amber.z * amber.w), vec3(0.42, 0.2, max(0.02, 0.5 * amber.z * amber.w)), 0.02); d = nearer(d, vec2(b, 10.0)); }
    if (front0 < -0.01) {
        float k_ = colOf(p.x), sk = (1.0 - panelOf(k_, 0.0).b) * 2.4; vec3 q_ = vec3(p.x - colAt(k_), p.y - front0, p.z - 1.62 + sk);
        float fr = max(sdRoundBox(q_ - vec3(0.0, 0.07, 0.0), vec3(HW + 0.045, 0.085, HH + 0.045), 0.012), -sdBox(q_, vec3(HW, 1.0, HH)));
        d = nearer(d, vec2(fr, 2.0)); d = nearer(d, vec2(sdBox(q_ - vec3(0.0, 0.03, 0.0), vec3(HW, 0.015, HH)), 3.0));
    }
    float box_ = towerBox(p);
    if (lamps.x > 0.01) d = nearer(d, vec2(sdBox(p - vec3(3.02, -0.95, mix(5.9, 3.93, lamps.x)), vec3(0.03, 1.55, 0.95)), 13.0));
    { float margin_ = 0.2 + 0.3 * step(0.01, doorsShow + blade.z) + 0.35 * netsOn; if (box_ > margin_ + 0.5) return nearer(d, vec2(box_ - margin_, 1.0)); }
    float a = -5.35, b = right_(), l = slabOf(p.z), mid = 0.5 * (a + b);
    float slab = sdRoundBox(p - vec3(mid, 0.15, S1 + l * FL), vec3(0.5 * (b - a), 1.25, 0.18), 0.03);
    d = nearer(d, vec2(slab, 1.0));
    float k = colOf(p.x), x = p.x - colAt(k);
    float post = sdBox(vec3(abs(x) - 0.905, p.y - 0.06, p.z - 14.9), vec3(0.035, 0.06, 14.9));
    post = min(post, sdBox(vec3(abs(x) - 0.905, p.y - 1.16, p.z - 14.9), vec3(0.035, 0.05, 14.9)));
    // A new column comes out of the side of the tower.
    float out_ = p.x - b + 0.36; post = max(post, out_);
    d = nearer(d, vec2(post, 2.0));
    float lv = levelOf(p.z);
    vec4 pn = panelOf(k, lv); float open = lv < 0.5 ? 1.0 : max(0.03, pn.b), sink = lv < 0.5 ? (1.0 - pn.b) * 2.4 : 0.0;
    vec3 q = vec3(x, p.y, p.z - paneMid(lv) + sink);
    vec2 HALF_ = vec2(HW, HH) * vec2(open, 1.0);
    float frame = sdRoundBox(q - vec3(0.0, 0.07, 0.0), vec3(HALF_.x + 0.045, 0.085, HALF_.y + 0.045), 0.012);
    float glass_ = sdBox(q - vec3(0.0, 0.03, 0.0), vec3(HALF_.x, 0.015, HALF_.y));
    frame = max(frame, -sdBox(q, vec3(HALF_.x, 1.0, HALF_.y)));
    if (lv > 0.5 || front0 > -0.01) { d = nearer(d, vec2(max(frame, out_), 2.0)); d = nearer(d, vec2(max(glass_, out_), 3.0)); }
    if (walls > 0.01 && lv > 0.5 && lv < 1.5) { float wx = abs(abs(p.x) - 1.0 - 2.0 * step(2.0, abs(p.x))), top_ = S1 + FL - 0.2, low_ = mix(top_, S1 + 0.18, walls); if (abs(p.x) < 3.6) d = nearer(d, vec2(sdBox(vec3(wx, p.y + 0.15, p.z - 0.5 * (top_ + low_)), vec3(0.03, 0.75, max(0.01, 0.5 * (top_ - low_)))), 11.0)); }
    if (netsOn > 0.5) { float l1 = clamp(floor((p.z - S1) / FL), 0.0, 11.0), s_ = netShow[int(l1)]; if (s_ > 0.01) d = nearer(d, vec2(sdBox(p - vec3(3.02, 0.25 - s_, S1 + l1 * FL + 0.93), vec3(0.028, s_, 0.74)), 14.0)); }
    // The doors between comedian and Robin, one on each floor, and the blade.
    if (doorsShow > 0.01) { float l1 = clamp(floor((p.z - S1) / FL), 0.0, 11.0), o = doors[int(l1)]; float dr = sdRoundBox(p - vec3(colAt(3.0) + 1.0, -0.62 + 2.0 * o, S1 + l1 * FL + 1.05), vec3(0.07, 0.95, 0.82), 0.02); d = nearer(d, vec2(dr, 11.0)); }
    if (blade.z > 0.01) { float zt = 31.5, bl = sdBox(p - vec3(blade.x, -0.1, 0.5 * (zt + blade.y)), vec3(0.045, 1.5, max(0.05, 0.5 * (zt - blade.y)))); d = nearer(d, vec2(bl, 12.0)); }
    return d;
}
float shadowMap(vec3 p) {
    float box_ = towerBox(p), o = min(hand.w > 0.5 ? handD(p) : 1e3, blocksD(p).x);
    if (person.w > 0.01) o = min(o, coat(p));
    if (box_ > 0.6) return min(o, box_ - 0.2);
    float a = -5.35, b = right_(), l = slabOf(p.z), k = colOf(p.x), x = p.x - colAt(k), lv = levelOf(p.z);
    float slab = sdBox(p - vec3(0.5 * (a + b), 0.15, S1 + l * FL), vec3(0.5 * (b - a), 1.25, 0.18));
    float post = sdBox(vec3(abs(x) - 0.905, p.y - 0.06, p.z - 14.9), vec3(0.035, 0.06, 14.9)), pane_ = sdBox(vec3(x, p.y - 0.05, p.z - paneMid(lv) + (lv < 0.5 ? (1.0 - panelOf(k, lv).b) * 2.4 : 0.0)), vec3(HALF_.x * (lv < 0.5 ? 1.0 : max(0.03, panelOf(k, lv).b)), 0.06, HALF_.y));
    return min(o, min(slab, min(post, pane_)));
}

// ── The vectors ─────────────────────────────────────────────────────────────
vec4 panelOf(float k, float l) { return texelFetch(power, ivec2(int(k), int(l)), 0); }
float rawV(float k, float l, vec2 c) { return texelFetch(panes, ivec2(int(k) * 32 + int(c.x), int(l) * 24 + int(c.y)), 0).r; }
/** The number of a cell. On the ground: the list of the token, and then with the place. On floor 1: after attention, and then after the feed-forward step. */
float cellV(float k, float l, vec2 c) {
    float v = rawV(k, testRun > 0.5 && abs(k - 4.0) < 0.1 ? extra + 3.0 + 13.0 * (testRun - 1.0) + l : l + (k > 2.5 ? 13.0 * floor(other + 0.5) : 0.0), c);
    if (l > 1.5 && l < 2.5 && panelOf(k, l).a < 0.5) v = rawV(k, 1.0, c);
    if (k < 4.5 && l < 1.5) { float next = panelOf(k, l).a; if (l > 0.5 && next < 0.0) v = mix(rawV(k, 0.0, c), rawV(k, extra + 2.0, c), next + 1.0); else if (next < 0.999) v = mix(rawV(k, extra + (l < 0.5 ? 0.0 : 2.0), c), v, l < 0.5 && front0 < -0.01 ? step((c.y * 32.0 + c.x + 0.5) / 768.0, next) : next); }
    return v;
}
float powerOf(float k, float l) { return panelOf(k, l).r; }
vec3 cellColor(float v) { float a = abs(v); vec3 warm = mix(vec3(0.85, 0.20, 0.018), vec3(1.5, 0.80, 0.34), smoothstep(0.55, 1.0, a)), cool = mix(vec3(0.030, 0.17, 0.88), vec3(0.38, 0.72, 1.55), smoothstep(0.55, 1.0, a)); return (v > 0.0 ? warm : cool) * (0.006 + 2.1 * pow(a, 1.9)); }
/** How much of a cell of Robin is what came from comedian, on this level. */
float amberAt(float k, float l, vec2 c) { return amberC.y < 0.01 || abs(k - 4.0) > 0.1 || l < 0.5 || l > 12.5 ? 0.0 : rawV(4.0, comRow + l, c) * step(hash(c + 3.0), amberC.y); }
vec3 cellOf(float v, float k, float l, vec2 c) {
    float z_=.5+.5*tanh(clamp(v*3.,-8.,8.));vec3 c_ = vec3(.008,.018,.04)+z_*z_*mix(vec3(.03,.5,.9),vec3(1.1,.79,.47),z_*z_); float am = amberAt(k, l, c), a = abs(v);
    if (amberC.x > 0.01 && abs(k - 3.0) < 0.1 && l > 0.5 && l < 1.5) c_ = mix(c_, vec3(1.55, 0.80, 0.075) * (0.04 + 2.0 * pow(a, 1.6)), amberC.x);
    if (abs(k - 4.0) < 0.1 && l > 0.5 && l < 12.5) { c_ *= mix(1.0, 0.16, amberC.z * (1.0 - step(0.02, am))); c_ = mix(c_, vec3(1.75, 0.95, 0.085) * (0.30 + 1.0 * am), step(0.02, am) * max(amberC.z, amberC.w * (0.35 + 0.65 * am))); }
    return c_;
}
/** The light of the cells at a place of a panel, in cells. */
vec3 cellsUV(vec2 u, float k, float l, float wide, vec4 pn) {
    float pw = pn.r, open = pn.b; vec2 c = floor(u), f = fract(u) - 0.5;
    if (c.x < 0.0 || c.y < 0.0 || c.x > 31.0 || c.y > 23.0) return vec3(0.0);
    float w = wide * 20.0, row = (24.0 - u.y) / 24.0, lit_ = smoothstep(0.0, 0.05, pn.g - row), front = exp(-abs(pn.g - row) * 34.0) * step(0.001, pn.g) * step(pn.g, 0.999);
    vec3 flash = vec3(1.5, 1.2, 0.9) * front + vec3(2.4, 2.3, 2.1) * (1.0 - smoothstep(0.05, 0.8, open)) * (l > 0.5 ? 1.0 : 0.0);
    pw *= lit_;
    if (w > 0.6) { float lod = clamp(log2(max(1.0, w * 1.7)), 0.0, 3.0), m0 = exp2(floor(lod)), m1 = min(8.0, m0 * 2.0); vec2 c0 = floor(u / m0) * m0 + floor(m0 * 0.5), c1 = floor(u / m1) * m1 + floor(m1 * 0.5), f0 = abs(fract(u / m0) - 0.5), f1 = abs(fract(u / m1) - 0.5); float v0 = cellV(k, l, clamp(c0, vec2(0.0), vec2(31.0, 23.0))), v1 = cellV(k, l, clamp(c1, vec2(0.0), vec2(31.0, 23.0))), s0 = clamp(w / m0, 0.05, 0.4), s1 = clamp(w / m1, 0.05, 0.4);
        vec3 a0 = cellOf(sign(v0) * max(abs(v0), 0.34), k, l, c0) * smoothstep(0.42 + s0 * 0.5, 0.42 - s0, max(f0.x, f0.y)), a1 = cellOf(sign(v1) * max(abs(v1), 0.34), k, l, c1) * smoothstep(0.42 + s1 * 0.5, 0.42 - s1, max(f1.x, f1.y));
        return mix(a0, a1, smoothstep(0.1, 0.9, fract(lod))) * 1.25 * pw + flash * (0.25 + 0.75 * pn.r); }
    float v = cellV(k, l, c), r = sdRoundBox(f, vec2(0.40), 0.12), soft = clamp(wide * 24.0, 0.02, 0.5), in_ = smoothstep(soft, -soft, r), dome = 1.0 - 0.45 * dot(f, f) * 4.0;
    vec3 out_ = cellOf(v, k, l, c) * (in_ * dome + 0.03) * pw + flash * (0.3 + 0.7 * pn.r) * (0.4 + 0.6 * in_);
    if (l < 1.5 && shimmer.z > 0.01 && abs(k - 4.0) < 0.1 && abs(paneMid(l) - shimmer.x) < 0.2) out_ += vec3(1.2, 0.56, 0.09) * shimmer.z * in_ * (0.35 + 0.65 * hash(c + 31.0)) * sin(3.1416 * clamp(shimmer.y, 0.0, 1.0));
    if (l < 0.5 && pn.a > 0.001 && pn.a < 0.999) { float at = (c.y * 32.0 + c.x) / 768.0; out_ += vec3(1.0, 0.8, 0.5) * in_ * exp(-abs(at - pn.a) * 60.0) * 1.5; }
    return out_;
}
/** The light of the cells at a place of the glass. */
vec3 cellsAt(vec3 p, vec3 rd, float k, float l, float wide) {
    vec4 pn = panelOf(k, l); float pw = pn.r, open = l < 0.5 ? 1.0 : max(0.03, pn.b), sink = l < 0.5 ? (1.0 - pn.b) * 2.4 : 0.0;
    // The cells are a little behind the glass.
    vec3 q = p + rd * (0.035 / max(0.25, abs(rd.y)));
    vec2 u = vec2((q.x - colAt(k)) / (2.0 * HALF_.x * open) + 0.5, 0.5 - (q.z + sink - paneMid(l)) / (2.0 * HALF_.y)) * vec2(32.0, 24.0);
    return cellsUV(u, k, l, wide, vec4(pn.r, pn.g, open, pn.a)) + vec3(0.0016, 0.002, 0.003);
}
// The light of the vectors on what is near to them.
vec3 paneGlow(vec3 p, vec3 n) {
    vec3 sum = vec3(0.0);
    float lv = levelOf(p.z), k0 = colOf(p.x);
    for (int i = -1; i <= 1; i++) for (int j = -2; j <= 2; j++) {
        float l = lv + float(i), k = k0 + float(j);
        if (l < 0.0 || l > 12.0 || k < 0.0 || k >= cols) continue;
        vec4 pq = panelOf(k, l); float pw = pq.r * pq.g;
        if (pw < 0.01) continue;
        vec3 to = vec3(colAt(k), -0.12 + (l < 0.5 ? front0 : 0.0), paneMid(l)) - p; float d2 = dot(to, to); vec3 dir = to / sqrt(d2);
        sum += pw * max(0.0, dot(n, dir) * 0.75 + 0.25) * max(0.0, 0.35 + 0.65 * dir.y) * mix(vec3(0.30, 0.17, 0.11), vec3(0.12, 0.17, 0.34), 0.5 + 0.35 * sin(k * 2.1 + l * 1.3)) * (abs(k - 3.0) < 0.1 && l < 1.5 ? mix(vec3(1.0), vec3(3.0, 1.5, 0.25), amberC.x) : vec3(1.0)) / (0.5 + d2);
    }
    return sum * glow;
}
// ── Beams ───────────────────────────────────────────────────────────────────
vec2 segRay(Ray r, vec3 a, vec3 b) { vec3 u = b - a, w = r.origin - a; float uu = dot(u, u), ur = dot(u, r.direction), uw = dot(u, w), rw = dot(r.direction, w), den = uu - ur * ur, s = clamp((uw - ur * rw) / max(den, 1e-5), 0.0, 1.0), t = max(0.0, dot(a + u * s - r.origin, r.direction)); return vec2(length(r.origin + r.direction * t - a - u * s), t); }
vec3 beamA(int i, out vec3 B, out vec3 C) {
    vec4 b = beams[i]; float lv = floor(b.w * 0.5), z0 = paneMid(lv) + mix(HALF_.y + 0.05, -0.50, low), own = step(abs(b.x - b.y), 0.1), n = floor((b.x - colAt(0.0)) / PX + 0.5), x1 = b.y - 0.62 + 0.145 * n, h = own > 0.5 ? 0.26 : 0.12 + 0.055 * abs(b.y - b.x);
    vec3 A = vec3(own > 0.5 ? b.x + 0.14 : b.x, -0.16, z0); C = vec3(own > 0.5 ? b.x + 0.56 : x1, -0.16, z0); B = 0.5 * (A + C) + vec3(0.0, -0.05, 2.0 * h);
    A.y -= 0.55 * low; B.y -= 0.55 * low; C.y -= 0.55 * low;
    return A;
}
vec3 beamLight(Ray r, float far) {
    vec3 sum = vec3(0.0);
    for (int i = 0; i < beamsCount; i++) {
        vec4 b = beams[i]; float head = beamH[i].x, pw = beamH[i].y;
        if (b.z <= 0.0 || head < 0.01 || pw < 0.01) continue;
        vec3 B, C, A = beamA(i, B, C), last = A; float best = 1e3, at = 0.0, u_ = 0.0;
        { vec2 sd0 = segRay(r, mix(A, B, 0.5), mix(B, C, 0.5)); if (sd0.x > 0.95 + 0.5 * abs(C.x - A.x) * 0.2 || sd0.y > far + 2.5) continue; }
        int N = beamsCount > 8 && b.w > 3.5 ? 6 : 12;
        for (int s = 1; s <= N; s++) {
            float u = float(s) / float(N) * head; vec3 q = mix(mix(A, B, u), mix(B, C, u), u);
            q += 0.022 * sin(3.1416 * min(1.0, u)) * vec3(0.0, sin(floor(time * 30.0) * 2.1 + float(s) * 2.3 + float(i)), sin(floor(time * 30.0) * 3.7 + float(s) * 3.1 + float(i) * 1.7) + sin(floor(time * 15.0) * 1.3 + float(s) * 5.3));
            vec2 d = segRay(r, last, q); if (d.x < best) { best = d.x; at = d.y; u_ = u; } last = q;
        }
        float dh = segRay(r, last, last + vec3(0.001, 0.0, 0.0)).x;
        if (at > far + 0.4) continue;
        float w = 0.012 + 0.30 * b.z; vec3 tint = mod(b.w, 2.0) > 0.5 ? vec3(1.0, 0.56, 0.16) : vec3(0.80, 0.90, 1.0);
        float run = 0.62 + 1.1 * exp(-22.0 * abs(fract(u_ * 2.0 - time * 1.5 + float(i) * 0.17) - 0.5));
        sum += pw * (mix(tint, vec3(1.0), 0.45) * 2.0 * run * exp(-best * best / (w * w * 0.16)) + tint * (0.55 * run * smoothstep(w, w * 0.5, best) + 0.20 * exp(-best * best / (w * w * 3.0 + 0.004)) + 0.030 * exp(-best / 0.26)));
        sum += pw * (tint + 0.6) * step(head, 0.995) * 0.9 * exp(-dh * dh * 60.0);
    }
    return sum;
}
/** The light of the beams on what is near to them. */
vec3 beamGlow(vec3 p, vec3 n) {
    vec3 sum = vec3(0.0);
    for (int i = 0; i < min(beamsCount, 12); i++) {
        vec4 b = beams[i]; float pw = beamH[i].y * beamH[i].x; if (b.z <= 0.0 || pw < 0.02) continue;
        vec3 B, C, A = beamA(i, B, C), m = 0.25 * A + 0.5 * B + 0.25 * C, tint = mod(b.w, 2.0) > 0.5 ? vec3(1.0, 0.52, 0.14) : vec3(0.75, 0.86, 1.0);
        for (int e = 0; e < 2; e++) { vec3 to = (e == 0 ? m : C) - p; float d2 = dot(to, to); sum += pw * (0.15 + b.z * 2.2) * tint * max(0.0, 0.3 + 0.7 * dot(n, to / sqrt(d2))) / (0.35 + d2 * 1.2) * 0.5; }
    }
    return sum;
}
// ── The beams to Robin on all floors, in closed form: each one is an arc in the plane before the panels ─
vec3 webLight(Ray r, float far, bool cutter) {
    if (webOn < 0.5 || abs(r.direction.y) < 1e-3) return vec3(0.0);
    float tt = (-0.16 - r.origin.y) / r.direction.y; vec3 p = r.origin + r.direction * tt; if (tt < 0.0 || tt > far + 0.25 && !cutter || p.x < -4.6 || p.x > 5.1 || p.z < 4.0) return vec3(0.0);
    float lv = levelOf(p.z), z0 = paneMid(lv) + HH + 0.05; if (p.z < z0 - 0.9) { lv -= 1.0; z0 -= FL; } if (lv < 0.5) return vec3(0.0);
    vec3 sum = vec3(0.0); float fw = footprint(tt);
    for (int k = 0; k < 5; k++) {
        // Only a beam that is cut is stopped by the blade: the other ones go through it.
        vec4 b = texelFetch(web, ivec2(k, int(lv) - 1), 0); if (b.y < 0.01 || b.z < 0.01 || b.w > 0.01 && tt > far + 0.25) continue;
        float a = colAt(float(k)), own = step(3.5, float(k)), x0 = a + 0.14 * own, x1 = mix(colAt(4.0) - 0.62 + 0.145 * float(k), a + 0.56, own), h = mix(0.12 + 0.055 * (colAt(4.0) - a), 0.26, own);
        float u = (p.x - x0) / (x1 - x0), uc = clamp(u, 0.0, b.z), zc = z0 + 4.0 * h * uc * (1.0 - uc) + 0.012 * sin(uc * 23.0 + floor(time * 30.0) * 2.1 + lv) * sin(3.1416 * uc), sl = 4.0 * h * (1.0 - 2.0 * uc) / (x1 - x0);
        float d = length(vec2((u - uc) * (x1 - x0), (p.z - zc) / sqrt(1.0 + sl * sl))), w = 0.012 + 0.30 * b.x, pw = b.y;
        // A broken beam: a gap where the blade is, and its ends glow.
        float ends = 0.0; if (b.w > 0.01) { float ub = (a + 1.0 - x0) / (x1 - x0), gap_ = 0.11 / (x1 - x0); pw *= mix(1.0, (uc < ub ? 0.95 : 0.03) * smoothstep(gap_ * 0.3, gap_, abs(uc - ub)), b.w); float u1 = ub - gap_, u2 = ub + gap_; vec2 e1 = vec2(p.x - mix(x0, x1, u1), p.z - z0 - 4.0 * h * u1 * (1.0 - u1)), e2 = vec2(p.x - mix(x0, x1, u2), p.z - z0 - 4.0 * h * u2 * (1.0 - u2)); float r1 = 0.07 + 0.9 * fw; ends = b.w * min(1.0, b.y) * (1.5 * exp(-dot(e1, e1) / (r1 * r1)) + 0.35 * exp(-dot(e2, e2) / (r1 * r1)) + 0.45 * exp(-length(e1) * 3.5)); }
        vec3 tint = k == 3 ? vec3(1.0, 0.56, 0.16) : vec3(0.80, 0.90, 1.0); float w2 = max(w, 0.7 * fw), thin = w / w2, run = 0.62 + 1.1 * exp(-22.0 * abs(fract(u * 2.0 - time * 1.5 + lv * 0.17) - 0.5));
        sum += pw * thin * (mix(tint, vec3(1.0), k == 3 ? 0.15 : 0.40) * 1.7 * run * exp(-d * d / (w2 * w2 * 0.20)) + tint * (0.55 * run * smoothstep(w2, w2 * 0.5, d) + 0.16 * exp(-d * d / (w2 * w2 * 3.0 + 0.004)) + 0.030 * exp(-d / 0.22)));
        sum += (k == 3 ? vec3(1.6, 0.62, 0.14) : vec3(1.0, 1.1, 1.3)) * ends * 1.4;
    }
    return sum;
}
/** The light of these beams on what is near to them. */
vec3 webGlow(vec3 p, vec3 n) {
    if (webOn < 0.5) return vec3(0.0);
    float lv = clamp(levelOf(p.z + 0.3), 1.0, 12.0), z0 = paneMid(lv) + HH + 0.2; vec3 sum = vec3(0.0);
    for (int k = 0; k < 5; k++) { vec4 b = texelFetch(web, ivec2(k, int(lv) - 1), 0); float pw = b.y * b.z * (1.0 - 0.7 * b.w); if (pw < 0.02) continue; vec3 to = vec3(0.5 * (colAt(float(k)) + colAt(4.0)), -0.16, z0) - p; float d2 = dot(to, to); sum += pw * (0.12 + 1.6 * b.x) * (k == 3 ? vec3(1.0, 0.52, 0.14) : vec3(0.75, 0.86, 1.0)) * max(0.0, 0.3 + 0.7 * dot(n, to / sqrt(d2 + 1e-4))) / (0.5 + d2 * 1.2); }
    return sum;
}
/** The light of the walls on what is near to them. */
vec3 netGlow(vec3 p, vec3 n) { if (netsOn < 0.5) return vec3(0.0); float l1 = clamp(floor((p.z - S1) / FL), 0.0, 11.0), a_ = netLit[int(l1)] * netShow[int(l1)]; if (a_ < 0.01) return vec3(0.0); vec3 to = vec3(3.02, clamp(p.y, -1.4, 0.2), S1 + l1 * FL + 0.93) - p; float d2 = dot(to, to); return vec3(1.0, 0.93, 0.80) * a_ * 0.30 * max(0.0, 0.25 + 0.75 * dot(n, to / sqrt(d2 + 1e-4))) / (0.30 + d2); }
/** The light of the wall of lamps in the box of Robin. */
vec3 lampGlowAt(vec3 p, vec3 n) { if (lamps.z < 0.01 || p.x < 2.9 || p.x > 5.6 || p.z < 2.6 || p.z > 5.2 || p.y < -3.4) return vec3(0.0); vec3 to = vec3(3.02, clamp(p.y, -2.2, 0.3), 3.93) - p; float d2 = dot(to, to); return vec3(1.0, 0.93, 0.80) * lamps.z * 0.42 * max(0.0, 0.25 + 0.75 * dot(n, to / sqrt(d2 + 1e-4))) / (0.35 + d2); }
// ── Surfaces ────────────────────────────────────────────────────────────────
float sunOn(vec3 p) { return smoothstep(line - 1.1, line + 1.1, p.z + 0.35 * tile(vec3(p.xy * 0.2, 1.0)).x); }
Surface skinOf(inout Hit h, Ray r) {
    float wide = footprint(h.t);
    if (h.id > 3.5 && h.id < 5.5 && h.p.y < BY - 0.31) { float kb = clamp(floor(h.p.x / PX + 2.5), 0.0, blocks - 1.0), w = name(nameOf(kb), vec2(h.p.x - colAt(kb), h.p.z - 0.44 - upOf(kb))); h.id = w < 0.004 + 0.3 * wide ? 5.0 : 4.0; }
    if (h.id < 1.5) {
        vec4 a = tile(h.p * vec3(1.2, 1.2, 1.2), wide * 1.2), b = tile(h.p * vec3(7.0, 2.0, 9.0), wide * 9.0);
        float streak = smoothstep(0.15, 0.5, tile(vec3(h.p.x * 2.3, 0.3, h.p.z * 0.22), wide * 2.3).x) * step(abs(h.n.z), 0.5);
        h.n = normalize(h.n + 0.05 * vec3(b.y, b.w, b.x) * fine(h.t, 0.12));
        if (h.n.y < -0.6 && lines.z > 0.01) { float l = slabOf(h.p.z), z_ = h.p.z - S1 - l * FL, on = lines.z * smoothstep(0.0, 0.7, lines.y - l); if (on > 0.01) { float e = smoothstep(0.035 + wide, 0.015, abs(z_ + 0.12)); if (e > 0.3) return Surface(vec3(0.1), 0.5, 0.0, vec3(1.35, 1.02, 0.60) * on * e); } }
        if (h.n.y < -0.6 && namesOn > 0.01 && h.p.x>3.0 && wide < 0.030) { float l = slabOf(h.p.z), k = colOf(h.p.x), d = name(int(k) + 15 * int(other + 0.5), vec2(h.p.x - colAt(k), h.p.z - S1 - l * FL + 0.005) * 1.32) / 1.32, on = namesOn * smoothstep(0.030, 0.024, wide) * smoothstep(0.02, 0.3, panelOf(k, l + 1.0).r) * smoothstep(wide, -wide, d); if (on > 0.02) { float sn = sunOn(h.p); return Surface(mix(vec3(0.80, 0.016, 0.030), vec3(0.10, 0.0, 0.002), sn), 0.4, 0.0, vec3(0.86,0.29,0.19) * on); } }
        if (h.n.y < -0.6) { float l = slabOf(h.p.z); if (abs(l - noMark) > 0.1) for (int e = 0; e < 2; e++) { float at = e == 0 ? -4.95 : right_() - 0.42; float d = mark(int(l), vec2(h.p.x - at, h.p.z - S1 - l * FL) * 1.55); if (d < 0.0) return Surface(vec3(0.75, 0.74, 0.70), 0.5, 0.0, vec3(0.16, 0.155, 0.145) + vec3(1.0, 0.62, 0.16) * smoothstep(-0.6, 0.1, floors - l - 1.0) * smoothstep(3.2, 1.0, floors - l)); } }
        if (h.n.y < -0.6 && namesOn > 0.99) return Surface(vec3(.012,.009,.008),.95,0.,vec3(0.));
        if (h.n.y < -0.6 && grain > 0.0) { float l = slabOf(h.p.z), on = smoothstep(0.0, 1.0, grain - l) * (0.35 + 0.65 * smoothstep(3.0, 0.5, grain - l)); vec2 g = vec2(h.p.x * 9.0, (h.p.z - S1 - l * FL) * 22.0); float hh_ = hash(floor(g) + 17.0 * l); if (hh_ > 0.80 && abs(h.p.z - S1 - l * FL) < 0.14) return Surface(vec3(0.05), 0.5, 0.0, vec3(1.0, 0.66, 0.22) * on * (hh_ - 0.75) * 4.0 * smoothstep(0.45, 0.2, max(abs(fract(g.x) - 0.5), abs(fract(g.y) - 0.5)))); }
        return surface(vec3(0.052, 0.056, 0.064) * (1.0 + 0.55 * a.x + 0.25 * b.x) * (1.0 - 0.25 * streak), 0.34 + 0.22 * a.y + 0.1 * streak, 0.0);
    }
    if (h.id < 2.5) { vec4 b = tile(h.p * 5.0, wide * 5.0); return surface(vec3(0.028, 0.030, 0.034) * (1.0 + 0.5 * b.x), 0.38 + 0.15 * b.y, 0.55); }
    if (h.id < 3.5) return surface(vec3(0.010, 0.012, 0.016), 0.06);
    if (h.id < 4.5) { vec4 b = tile(h.p * 3.0, wide * 3.0); h.n = normalize(h.n + 0.012 * vec3(b.y, b.w, b.x));
        return surface(vec3(0.80, 0.79, 0.765) * (1.0 + 0.04 * b.x), 0.13 + 0.05 * b.y); }
    if (h.id < 5.5) return Surface(vec3(0.80, 0.016, 0.030), 0.28, 0.0, vec3(0.085, 0.0017, 0.0030) * (1.0 - 0.35 * night));
    if (h.id < 6.5) {
        vec3 q = (h.p - hand.xyz) / 1.28; float worn = tile(q * 5.0).x, crease = smoothstep(0.0, 0.03, abs(tile(q * 14.0).y));
        h.n = bumped(h.n, h.p, 60.0, 0.07);
        float knit = sin(q.x * 120.0 + 2.0 * sin(q.y * 90.0)) * sin(q.y * 120.0 + q.z * 110.0); h.n = normalize(h.n + 0.16 * vec3(cos(q.x * 120.0), cos(q.y * 120.0), cos(q.z * 110.0)) * fine(h.t, 0.04));
        return surface(vec3(0.050, 0.062, 0.085) * (1.0 + 0.45 * knit + 0.3 * worn), 0.95);
    }
    if (h.id > 12.5) return surface(vec3(0.012, 0.013, 0.016) * (h.id > 13.5 ? 0.5 : 1.0), 0.3, 0.2);
    if (h.id > 10.5) { vec4 b = tile(h.p * 4.0, wide * 4.0); return surface(h.id < 11.5 ? vec3(0.020, 0.021, 0.025) : vec3(0.004, 0.004, 0.006), h.id < 11.5 ? 0.35 + 0.2 * b.x : 0.2, 0.3); }
    if (h.id > 9.5 && h.id < 10.5) return Surface(vec3(0.3, 0.12, 0.01), 0.4, 0.0, vec3(1.25, 0.56, 0.06));
    if (h.id > 7.5 && h.id < 8.5) return surface(vec3(0.075, 0.072, 0.070), 0.9);
    if (h.id > 8.5 && h.id < 9.5) { vec3 q = h.p * 1.0; float weave = noise(q * vec3(90.0, 90.0, 120.0)); h.n = bumped(h.n, h.p, 70.0, 0.06); return surface(vec3(0.030, 0.044, 0.070) * (1.0 + 0.5 * weave), 0.85); }
    h.n = bumped(h.n, h.p, 30.0, 0.05);
    return surface(vec3(0.016, 0.017, 0.020), 0.8);
}
vec3 lit(Hit h, Ray r, bool full) {
    vec3 p = h.p, n0 = h.n;
    Surface s = skinOf(h, r);
    float occ = full ? occlusion(p, n0, 0.7) : 0.75, sun_ = namesOn > .99 && h.id < 1.5 && h.n.y < -.6 ? 0. : sunOn(p);
    vec3 up = skySoft(vec3(0.0, 0.0, 1.0)), side_ = skySoft(normalize(vec3(h.n.xy + 1e-4, 0.12))), below = mix(vec3(0.085, 0.085, 0.10), vec3(0.005), night);
    vec3 c = around(s, h, r, up * 0.9, side_ * 0.85, below * 0.8) * occ;
    if (sun_ > 0.01 && dot(h.n, toSun) > 0.0) { Surface gs = s; if (h.id < 2.5) { gs.color *= 2.6; gs.rough = 0.62; gs.metal = 0.0; }
        c += shade(gs, h, r, toSun, sun) * sun_ * (full ? shadow(p + n0 * 0.03, toSun, 14.0, 0.012, 30) : 0.8); }
    c += s.color * (paneGlow(p + n0 * 0.02, h.n) * 1.6 + beamGlow(p + n0 * 0.02, h.n) * 2.2 + webGlow(p + n0 * 0.02, h.n) * 1.6 + lampGlowAt(p + n0 * 0.02, h.n) * 2.5 + netGlow(p + n0 * 0.02, h.n) * 2.5) + s.glow * (h.id < 1.5 || h.id > 9.5 && h.id < 10.5 ? 1.0 : step(4.5, h.id) * step(h.id, 5.5));
    // Graphite mirrors what gives light.
    vec3 m = reflect(r.direction, h.n); float f = fresnel(max(0.0, dot(h.n, -r.direction)), 0.05);
    if (h.id < 2.5) c += f * (2.4 * paneGlow(p + m * 0.7, m) * 0.35 + beamGlow(p + m * 0.6, m) * 0.9);
    if (h.id > 2.5 && h.id < 3.5) {
        float k = colOf(p.x), l = levelOf(p.z);
        c = cellsAt(p, r.direction, k, l, footprint(h.t)) * glow * 1.5;
        float fg = fresnel(max(0.0, dot(n0, -r.direction)), 0.045);
        c += fg * mix(skySoft(m) * 1.1, skySoft(m), 0.5) * (0.4 + 0.6 * occ);
        if (sun_ > 0.01) c += sun * sun_ * 0.9 * pow(max(0.0, dot(m, toSun)), 220.0);
    }
    if (h.id > 13.5) {
        // The same wall on another floor: all its lamps alike, because no lamp is claimed there.
        float l1 = clamp(floor((p.z - S1) / FL), 0.0, 11.0), lit_ = netLit[int(l1)], fw = footprint(length(vec3(3.02, -0.75, S1 + l1 * FL + 0.93) - r.origin)) * 34.0; vec2 q_ = vec2(0.25 - p.y, S1 + l1 * FL + 1.67 - p.z), e_ = min(q_, vec2(2.0 * netShow[int(l1)], 1.48) - q_); float lod_ = clamp(ceil(log2(max(1.0, fw * 5.0))), 0.0, 3.0), m_ = exp2(lod_); vec2 gf = fract(q_ / vec2(2.0, 1.48) * vec2(48.0, 64.0) / m_) - 0.5; fw /= m_;
        float edge_ = smoothstep(0.034 + 0.7 * footprint(h.t), 0.018, min(e_.x, e_.y)), dot_ = smoothstep(0.40 + min(fw, 0.3), 0.24 - min(fw, 0.3) * 0.3, length(gf * vec2(1.25, 0.95)));
        c = c * (0.25 + 0.75 * min(1.0, lit_)); c += abs(n0.x) > 0.5 ? vec3(1.0, 0.94, 0.82) * (dot_ * lit_ * 0.62 + edge_ * (0.03 + 0.34 * min(1.0, lit_))) : vec3(1.0, 0.94, 0.82) * (0.02 + 0.22 * min(1.0, lit_));
    }
    else if (h.id > 12.5 && n0.x > 0.5) {
        // 64 rows of 48 lamps. A line of light runs over them, and the ones that fit stay lit.
        vec2 g = vec2((0.56 - p.y) / 3.02 * 48.0, (3.93 + 0.92 - p.z) / 1.84 * 64.0), gc = floor(g), gf = fract(g) - 0.5;
        if (gc.x >= 0.0 && gc.y >= 0.0 && gc.x < 48.0 && gc.y < 64.0) {
            float fw = footprint(h.t) * 34.0, ft = texelFetch(fit, ivec2(gc), 0).r, r_ = length(gf * vec2(1.25, 0.95)), dot_ = smoothstep(0.40 + fw, 0.28, r_), at = (gc.x + 0.5 + 0.35 * sin(gc.y * 1.7)) / 48.0, ly = lamps.y > 2.0 ? lamps.y - 2.0 : lamps.y, run = exp(-abs(at - ly) * 26.0) * step(0.001, ly) * step(ly, 1.3), seen_ = max(step(2.0, lamps.y), smoothstep(0.0, 0.02, ly - at));
            float lit_ = step(0.0, ft) * lamps.z * smoothstep(0.0, 1.0, lamps.z * 1.8 - 0.8 * fract(sin(dot(gc, vec2(12.9, 78.2))) * 437.5)) * (0.45 + 0.75 * sqrt(max(0.0, ft)));
            c += vec3(1.0, 0.94, 0.82) * dot_ * lamps.x * (0.030 + 0.05 * seen_ + run * 1.5 + lit_ * 1.5) + vec3(1.0, 0.94, 0.82) * exp(-r_ * r_ * 4.0) * lit_ * 0.22;
        }
    }
    if (h.id > 10.5 && h.id < 11.5) { float l1 = clamp(floor((p.z - S1) / FL), 0.0, 11.0), o = doors[int(l1)]; vec2 u = vec2(p.y + 0.62 - 2.0 * o, p.z - S1 - l1 * FL - 1.05); float e = max(abs(u.x) - 0.95, abs(u.y) - 0.82), rib = smoothstep(0.10, 0.03, abs(fract(u.y * 4.0) - 0.5)); c = c * 0.45 + doorsShow * (1.0 - 0.8 * o) * (vec3(0.30, 0.38, 0.52) * (0.55 * smoothstep(-0.05, -0.02, e) + 0.035 + 0.05 * rib)); vec2 hot_ = vec2(p.y + 0.16, p.z - paneMid(l1 + 1.0) - 0.83); c += vec3(1.6, 0.62, 0.14) * doorsShow * (1.0 - o) * step(n0.x, -0.5) * (0.55 * exp(-dot(hot_, hot_) * 26.0) + 0.10 * exp(-length(hot_) * 3.0)); }
    if (h.id > 11.5 && h.id < 12.5) c += blade.z * (vec3(2.6, 1.15, 0.30) * exp(-(p.z - blade.y) * 1.6) + vec3(0.85, 0.30, 0.08) * (n0.y < -0.5 ? 1.0 : 0.10) * max(0.15, blade.z - 0.6));
    if (h.id > 6.5 && h.id < 7.5) { vec3 to = normalize(vec3(0.0, -0.2, 9.0) - p); c += front_ * vec3(0.30, 0.26, 0.34) * pow(1.0 - max(0.0, dot(n0, -r.direction)), 2.0) * max(0.0, dot(n0, to) + 0.35) * 0.6 * glow; }
    if (h.id > 3.5 && h.id < 5.5) { float kb = clamp(floor(p.x / PX + 2.5), 0.0, 15.0); c += s.color * blockLit[int(kb)] * vec3(0.72, 0.54, 0.30) * (0.35 + 0.65 * max(0.0, -h.n.y)) + (h.id > 4.5 ? vec3(0.16, 0.004, 0.006) * blockLit[int(kb)] : vec3(0.0)); }
    if (h.id > 3.5 && h.id < 4.5) c += s.color * face_ * max(0.0, -h.n.y) * vec3(0.30, 0.27, 0.25);
    if (h.id > 3.5 && h.id < 5.5) { float th = h.id < 4.5 ? 0.10 : 0.0; c += s.color * th * side_ ; c += f * skySoft(m) * (0.5 + 0.5 * occ); }
    return c;
}
// ── Signs, and the glass of the large model ─────────────────────────────────
Hit signHit(Ray r) {
    Hit best; best.found = false; best.t = 1e9;
    for (int i = 0; i < signACount; i++) {
        if (signA[i].w < 0.0) break;
        if (signY[i].y < 0.99 && random(i, 5) > signY[i].y) continue;
        vec3 at = vec3(signA[i].x, signY[i].x, signA[i].y), q = vec3(signB[i].x, 0.07, signB[i].y);
        bool tile_ = abs(signA[i].w - 1.0) < 0.1, glass_ = abs(signA[i].w - 3.0) < 0.1;
        Hit h;
        if (tile_) { h = hitBox(r, at - q, at + q); h.id = 20.0 + float(i); if (h.found && h.t < best.t) best = h; }
        else {
            float t = (at.y - r.origin.y) / r.direction.y; vec3 p = r.origin + r.direction * t;
            if (t > 0.0 && t < best.t && abs(p.x - at.x) < q.x + 0.3 && abs(p.z - at.z) < q.z + 0.3 && (signY[i].w > 0.999 || p.x - at.x < q.x * (2.0 * signY[i].w - 1.0)) && (glass_ && abs(sdRoundBox(p.xz - at.xz, vec2(q.x * 0.86 + 0.16, signB[i].w * 1.15), 0.07)) < 0.016 || say(int(signA[i].z), (p.xz - at.xz) / vec2(1.0, max(0.04, signY[i].z)) / signB[i].w) * signB[i].w < 0.0)) { best.found = true; best.t = t; best.p = p; best.n = vec3(0.0, -1.0, 0.0); best.id = 20.0 + float(i); }
        }
        if (tile_ && signB[i].z < 5.0 && signA[i].y < 1.0) for (int e = -1; e <= 1; e += 2) { vec3 f = vec3(at.x + float(e) * (q.x - 0.1), at.y + 0.1, -0.1); h = hitBox(r, f - vec3(0.025, 0.02, 0.0), vec3(f.x + 0.025, f.y + 0.02, at.z - q.z)); h.id = 19.0; if (h.found && h.t < best.t) best = h; }
    }
    if (ride.y > 0.01) for (int k = rideX > -90.0 ? 4 : 0; k < 5; k++) { vec3 o = vec3(rideX > -90.0 ? rideX : colAt(float(k)), ride.z, ride.x), e = vec3(HW + 0.045, 0.04, HH + 0.045); Hit h = hitBox(r, o - e, o + e); h.id = 180.0 + float(k); if (h.found && h.t < best.t) best = h; }
    for (int i = 0; i < 2; i++) { vec4 q_ = i == 0 ? card : card2; if (q_.w > 0.004) { vec3 e = vec3((HW + 0.05) * q_.w, 0.03, (HH + 0.05) * q_.w); Hit h = hitBox(r, q_.xyz - e, q_.xyz + e); h.id = 190.0 + float(i); if (h.found && h.t < best.t) best = h; } }
    return best;
}
vec3 signLight(Hit h, Ray r) {
    if (h.id > 189.5) { vec4 cd = h.id > 190.5 ? card2 : card; vec3 co = h.id > 190.5 ? cardOf2 : cardOf; vec2 q = h.p.xz - cd.xz, u = vec2(q.x / (2.0 * HW * cd.w) + 0.5, 0.5 - q.y / (2.0 * HH * cd.w)) * vec2(32.0, 24.0); float wd = footprint(h.t), ed = max(abs(q.x) - HW * cd.w, abs(q.y) - HH * cd.w); vec3 c = vec3(0.004); if (h.n.y < -0.5 && u.x > 0.0 && u.y > 0.0 && u.x < 32.0 && u.y < 24.0) c = cellsUV(u, 4.0, co.x, wd / max(0.02, cd.w), vec4(co.y, 1.0, 1.0, 1.0)) * glow * 1.6 + vec3(0.002); return c + vec3(1.0, 0.94, 0.82) * co.z * step(0.0, ed) * 1.1; }
    if (h.id > 179.5) { float k = h.id - 180.0; vec2 u = vec2((h.p.x - (rideX > -90.0 ? rideX : colAt(k))) / (2.0 * HW) + 0.5, 0.5 - (h.p.z - ride.x) / (2.0 * HH)) * vec2(32.0, 24.0); if (h.n.y < -0.5 && u.x > 0.0 && u.y > 0.0 && u.x < 32.0 && u.y < 24.0) return cellsUV(u, k, ride.w, footprint(h.t), vec4(ride.y * (k > 3.5 ? 1.1 : 0.75), 1.0, 1.0, 1.0)) * glow * 1.5 + vec3(0.002); h.id = 2.0; return lit(h, r, false); }
    if (h.id < 19.5) { h.id = 2.0; return lit(h, r, false); }
    int i = int(h.id - 19.5); vec3 p = h.p; float wide = footprint(h.t);
    if (abs(signA[i].w - 3.0) < 0.1) return say(int(signA[i].z), (p.xz - signA[i].xy) / signB[i].w) < 0.0 ? mix(vec3(1.25, 0.20, 0.17), vec3(0.55, 0.02, 0.03), dawn) : vec3(0.75, 0.90, 1.10) * 0.8;
    if (abs(signA[i].w - 1.0) > 0.1) return signA[i].w > 1.5 ? vec3(1.25, 0.66, 0.11) * (1.0 + 0.3 * dawn) : vec3(1.02, 0.98, 0.92) * (1.0 + 0.5 * dawn);
    float v = signB[i].z; vec2 q = p.xz - signA[i].xy;
    if (v > 5.5 && v < 7.5) { float e = abs(q.y) / signB[i].y; return (v < 6.5 ? mix(vec3(1.10, 0.30, 0.03), vec3(1.7, 0.95, 0.42), exp(-e * e * 3.0)) : mix(vec3(0.05, 0.22, 1.05), vec3(0.50, 0.85, 1.75), exp(-e * e * 3.0))) * (h.n.y < -0.5 ? 1.0 : 0.55) * (v < 5.9 ? 0.34 : 1.0); }
    if (v > 7.5 && v < 8.95) { float e = sdRoundBox(q, signB[i].xy - 0.02, 0.08), on = v - 8.0; if (h.n.y > -0.5 || e > 0.0) { h.id = 2.0; return lit(h, r, false); } return vec3(0.012, 0.013, 0.017) + vec3(1.2, 0.74, 0.24) * (0.10 + on) * smoothstep(0.05 + wide, 0.02, abs(e + 0.07)) + vec3(0.03, 0.02, 0.008) * on + fresnel(max(0.0, dot(h.n, -r.direction)), 0.04) * skySoft(reflect(r.direction, h.n)) * 0.5; }
    if (v > 5.0) return vec3(1.25, 0.56, 0.06) * (h.n.y < -0.5 ? 0.9 : 0.45) * (1.0 - clamp(v - 9.0, 0.0, 0.95));
    if (h.n.y > -0.5) { h.id = 2.0; return lit(h, r, false); }
    float edge = sdRoundBox(q, signB[i].xy - 0.05, 0.06), inside = smoothstep(wide, -wide, edge);
    vec3 cell = (v > 0.0 ? vec3(0.50, 0.115, 0.012) : vec3(0.022, 0.09, 0.36)) * (0.05 + 0.75 * abs(v)) * (1.0 - 0.25 * dot(q, q) / dot(signB[i].xy, signB[i].xy)) + vec3(0.012);
    float d = say(int(signA[i].z), q / signB[i].w) * signB[i].w;
    vec3 m = reflect(r.direction, h.n); float f = fresnel(max(0.0, dot(h.n, -r.direction)), 0.04);
    vec3 c = mix(vec3(0.02), cell * 1.15, inside);
    c = mix(c, vec3(1.08, 1.05, 1.0), smoothstep(wide, -wide, d));
    return c + f * skySoft(m) * 0.7;
}
// ── The 330 sentences: small blocks that stand on the wet ground ────────────
const vec2 TP = vec2(0.88, 0.80); const vec3 TB = vec3(0.35, 0.085, 0.50);
Hit triedHit(Ray r, out vec2 cell) {
    Hit best; best.found = false; best.t = 1e9; cell = vec2(-1.0);
    if (oursAt.w > 0.01) { vec3 q = vec3(TB.xy, 0.5 * TB.z) * oursAt.w; Hit h = hitBox(r, oursAt.xyz - q, oursAt.xyz + q); if (h.found) { best = h; cell = vec2(18.0, 6.0); } }
    if (tried < 0.01) return best;
    vec3 lo = vec3(-13.2, -17.6, 0.0), hi = vec3(13.2, -8.8, TB.z), inv = 1.0 / (r.direction + vec3(1e-6)), a = (lo - r.origin) * inv, b = (hi - r.origin) * inv, n_ = min(a, b), x_ = max(a, b);
    float t = max(0.0, max(n_.x, max(n_.y, n_.z))) + 1e-3, e = min(x_.x, min(x_.y, x_.z));
    for (int i = 0; i < 46; i++) {
        if (t > e || t > best.t) break;
        vec2 p = r.origin.xy + r.direction.xy * t, g = floor((p - lo.xy) / TP), c = lo.xy + (g + 0.5) * TP; float up = smoothstep(0.0, 1.0, tried * 3.0 - (g.x * 0.04 + (10.0 - g.y) * 0.08)) * TB.z;
        if (up > 0.01 && g.x >= 0.0 && g.x < 30.0 && g.y >= 0.0 && g.y < 11.0 && !(abs(g.x - 18.0) < 0.1 && abs(g.y - 6.0) < 0.1)) { Hit h = hitBox(r, vec3(c - TB.xy, 0.0), vec3(c + TB.xy, up)); if (h.found && h.t < best.t) { best = h; cell = g; } }
        vec2 nx = (lo.xy + (g + step(0.0, r.direction.xy)) * TP - r.origin.xy) * inv.xy; t = max(t, min(nx.x, nx.y)) + 1e-3;
    }
    return best;
}
vec3 triedLight(Hit h, Ray r, vec2 cell) {
    bool ours_ = abs(cell.x - 18.0) < 0.1 && abs(cell.y - 6.0) < 0.1; float sc = ours_ ? oursAt.w : 1.0, wide = footprint(h.t); vec3 m0 = ours_ ? oursAt.xyz - vec3(0.0, 0.0, 0.5 * TB.z * sc) : vec3(vec2(-13.2, -17.6) + (cell + 0.5) * TP, 0.0);
    vec3 q = (h.p - m0) / sc; float rnd_ = hash(cell), ink = 0.0;
    if (h.n.y < -0.5) { int k = ours_ ? 0 : 2 + 2 * int(mod(cell.x + cell.y * 30.0, float(SENTS))); float d = min(sent(k, vec2(q.x, q.z - 0.315)), sent(k + 1, vec2(q.x, q.z - 0.19))) * sc; ink = smoothstep(wide, -wide, d); }
    vec3 n = h.n, m = reflect(r.direction, n); float edge = max(abs(q.x) - TB.x, max(abs(q.y) - TB.y, abs(q.z - 0.5 * TB.z) - 0.5 * TB.z)), f = fresnel(max(0.0, dot(n, -r.direction)), 0.045);
    vec3 albedo = mix(vec3(0.80, 0.79, 0.765) * (0.92 + 0.10 * rnd_), vec3(0.80, 0.016, 0.030), ink), amb = skySoft(n + vec3(0.0, -0.25, 0.15)) * (0.55 + 0.45 * smoothstep(0.0, 0.35, q.z));
    vec3 sunny = sun * max(0.0, dot(n, normalize(vec3(-0.83, -0.35, 0.12)))) * 0.20 * triedSun * smoothstep(0.02, 0.4, q.z);
    vec3 c = albedo * (amb * 0.80 + sunny + max(0.0, -n.y) * vec3(0.20, 0.18, 0.165) * (ours_ ? 2.4 : 1.0)) + f * skySoft(m) * 0.8 + vec3(0.05, 0.001, 0.002) * ink;
    return ours_ ? c + albedo * vec3(0.34, 0.30, 0.24) * oursLit * (0.35 + 0.65 * max(0.0, -n.y)) : c;
}
Hit pageHit(Ray r) { Hit h; h.found = false; if (sheetAt.w < 0.02 || sheetAt.w < 0.99 && random(2, 11) > sheetAt.w) return h; return hitBox(r, sheetAt.xyz - vec3(1.55, 0.03, 2.05), sheetAt.xyz + vec3(1.55, 0.03, 2.05)); }
vec3 pageLight(Hit h, Ray r) { vec2 q = h.p.xz - sheetAt.xz; vec4 ink = h.n.y < -0.5 ? page(q) : vec4(0.0); vec3 c = vec3(0.74, 0.69, 0.58) * (1.0 - ink.a) + ink.rgb; float lamp = exp(-dot(q - vec2(0.0, 0.9), q - vec2(0.0, 0.9)) * 0.16); return c * (vec3(1.15, 0.86, 0.52) * lamp * 1.05 + vec3(0.03, 0.035, 0.05)); }
// The giant at the same scale: open floors with slabs that stick out, posts, and panels that stand free. It is closed form: the slabs that
// the ray can meet, and the plane of the panels and posts.
const float GP = 12.27;
Hit llamaHit(Ray r) {
    Hit best; best.found = false; best.t = 1e9; if (llama.z < 0.01 || llama.z < 0.99 && random(3, 9) > llama.z) return best;
    float x0 = llama.x - 20.6, x1 = llama.x + 20.6, y0 = llama.y - 1.5, y1 = llama.y + 6.5; vec3 inv = 1.0 / (r.direction + vec3(1e-6)), a = (vec3(x0, y0, 0.0) - r.origin) * inv, b = (vec3(x1, y1, 1558.0) - r.origin) * inv, n_ = min(a, b), x_ = max(a, b); float t0 = max(0.0, max(n_.x, max(n_.y, n_.z))), t1 = min(x_.x, min(x_.y, x_.z));
    if (t1 < t0) return best;
    float k0 = floor((r.origin.z + r.direction.z * t0) / GP + 0.5), s_ = r.direction.z > 0.0 ? 1.0 : -1.0;
    for (int i = 0; i < 4; i++) { float k = k0 + s_ * float(i); if (k < 0.0) continue; float z = k * GP; if ((z - r.origin.z) * s_ > (r.direction.z * s_) * t1 + 0.6) break; Hit h = hitBox(r, vec3(x0, y0, z - 0.34), vec3(x1, y1, z + 0.34)); if (h.found && h.t < best.t) { best = h; best.id = 30.0; break; } }
    for (int e = 0; e < 2; e++) {
        float yp = e == 0 ? llama.y : llama.y + 5.6, tt = (yp - r.origin.y) * inv.y; if (tt < 0.02 || tt > best.t || tt > t1 + 0.01) continue;
        vec3 p = r.origin + r.direction * tt; if (p.x < x0 || p.x > x1 || p.z < 0.0) continue;
        vec2 q = vec2(p.x - llama.x + 20.0, p.z), c = floor(q / vec2(8.0, GP)), u = q - (c + 0.5) * vec2(8.0, GP); bool post = abs(abs(u.x) - 4.0) < 0.16 || abs(u.x - 3.75) < 0.05 || abs(u.x + 3.75) < 0.05;
        bool pane = e == 0 && abs(u.x) < 3.32 && abs(u.y + 2.0) < 3.32;
        if (pane || post) { best.found = true; best.t = tt; best.p = p; best.n = vec3(0.0, -1.0, 0.0); best.id = pane ? 31.0 : 32.0; break; }
    }
    return best;
}
vec3 llamaLight(Hit h, Ray r, bool full) {
    vec3 p = h.p, n = h.n; float wide = footprint(h.t); vec2 q = vec2(p.x - llama.x + 20.0, p.z), c = floor(q / vec2(8.0, GP)), u = q - (c + 0.5) * vec2(8.0, GP), v = u + vec2(0.0, 2.0);
    float k = floor(p.z / GP + (h.id < 30.5 ? 0.5 : 0.0)), at = GP * (k + 0.5), on = smoothstep(-9.0, 9.0, giant - at), now = 0.35 * exp(-abs(giant - at) * 0.055) * smoothstep(0.5, 6.0, giant);
    vec3 tint = vec3(1.0, 0.74, 0.40), col; float shine = (0.05 + 0.75 * on + 1.2 * now);
    if (h.id > 31.5) col = vec3(0.010, 0.011, 0.013) + tint * 0.022 * shine;
    else if (h.id > 30.5) {
        // Each square is a vector: 128 by 128 numbers, as far apart as in our panels. Nobody ran it: its lights are neutral, and all alike.
        float pane_ = max(abs(v.x), abs(v.y)) - 3.2, inside = smoothstep(wide, -wide, pane_), lod = max(0.0, log2(max(1.0, wide / 0.05 * 3.0))), m0 = exp2(floor(lod)), m1 = m0 * 2.0; vec2 f0 = abs(fract((v + 3.2) / 0.05 / m0) - 0.5), f1 = abs(fract((v + 3.2) / 0.05 / m1) - 0.5); float cell = mix(smoothstep(0.46, 0.28, max(f0.x, f0.y)), smoothstep(0.46, 0.28, max(f1.x, f1.y)), smoothstep(0.15, 0.85, fract(lod)));
        col = mix(vec3(0.014, 0.015, 0.018) + tint * 0.034 * shine, vec3(0.003) + tint * cell * (0.050 + 0.52 * on + 0.9 * now), inside);
    } else {
        // A slab: its edge has its number, and its lower side takes the light of the panels.
        float inw = p.y - llama.y; col = vec3(0.012, 0.013, 0.016) * (skySoft(n) * 1.5 + 0.25);
        if (n.z < -0.5 || n.z > 0.5) col += tint * 0.22 * shine * exp(-abs(inw) * 0.45) * (n.z < -0.5 ? 1.0 : 0.6);
        else { col += tint * (0.012 + 0.11 * on + 0.24 * now); if (k > 0.5 && k < 24.5 && n.y < -0.5) { float d = mark(int(k) - 1, vec2(p.x - llama.x + 19.6, p.z - k * GP) / 1.35) * 1.35; col = mix(col, vec3(0.55, 0.56, 0.58), smoothstep(wide, -wide, d)); } }
    }
    vec3 m = reflect(r.direction, n); float fr = fresnel(max(0.0, dot(n, -r.direction)), 0.05); col += fr * skyOf(m) * 0.30;
    // Its top is in the clouds, and they take its light.
    float lump = tileFbm(vec3(p.xz * 0.02, 0.3), 5), cl = smoothstep(150.0, 235.0, p.z + 30.0 * lump);
    return mix(col, skyOf(r.direction) + tint * 0.24 * smoothstep(-30.0, 20.0, giant - p.z) * exp(-max(0.0, p.z - 170.0) * 0.016) * (0.6 + 0.6 * lump), cl);
}
// ── The ground ──────────────────────────────────────────────────────────────
float puddle(vec2 q) { return smoothstep(-0.02, 0.16, tile(vec3(q * 0.16, 0.7)).x + 0.55 * tile(vec3(q * 0.055, 2.0)).x + 0.04); }
Hit groundHit(Ray r, out float kind) {
    Hit a = hitBox(r, vec3(-60.0, -5.2, -0.5), vec3(900.0, 3.0, 0.0)); kind = 1.0;
    Hit b = ground(r, -0.16);
    if (!a.found || b.found && b.t < a.t) { kind = 2.0; return b; }
    return a;
}
vec3 groundLight(Hit h, Ray r, float kind) {
    float wide = footprint(h.t); vec2 q = h.p.xy;
    float wet = smoothstep(-0.02, 0.16, tile(vec3(q * 0.16, 0.7)).x + 0.55 * tile(vec3(q * 0.055, 2.0)).x + 0.04 + wetAll), damp = 0.55;
    vec4 a = tile(vec3(q * 0.9, 0.3), wide * 0.9), b = tile(vec3(q * 5.0, 1.3), wide * 5.0), g = tile(vec3(q * 22.0, 0.1), wide * 22.0);
    vec3 color; float rough;
    if (kind < 1.5) {
        color = vec3(0.285, 0.28, 0.27) * (1.0 + 0.22 * a.x + 0.20 * b.x + 0.14 * g.x);
        // The joints of the slabs of concrete, and the marks with their numbers.
        float joint = abs(repeat(q.x + 0.5 * PX, PX)) , j = smoothstep(0.020 + wide, 0.008, joint) * step(abs(h.n.z - 1.0), 0.1);
        color *= 1.0 - 0.6 * j;
        float kn = floor(q.x / PX + 2.5);
        if (kn >= 0.0 && kn < 24.0 && q.y < -3.6 && q.y > -5.1 && h.n.z > 0.5) { float d = mark(int(kn), vec2(q.x - colAt(kn), q.y + 4.28)); color = mix(color, vec3(0.045, 0.047, 0.052), 0.88 * smoothstep(wide, -wide, d) * (0.80 + 0.5 * b.x)); }
        if (kn >= 24.0 && q.y < -4.1 && q.y > -4.6 && h.n.z > 0.5) color = mix(color, vec3(0.05), 0.8 * smoothstep(0.05 + wide, 0.03, abs(q.x - colAt(kn))));
        if (h.n.z < 0.5) color *= 0.55;
        rough = 0.55;
        wet *= step(0.5, h.n.z) * 0.9;
    } else {
        float grass = smoothstep(46.0, 54.0, q.y + 6.0 * a.x);
        color = mix(vec3(0.058, 0.059, 0.062) * (1.0 + 0.35 * a.x + 0.5 * b.x + 0.4 * g.x), vec3(0.075, 0.072, 0.036) * (1.0 + 0.6 * a.x + 0.6 * b.x), grass);
        // A line of the runway.
        float dash = smoothstep(0.20 + wide, 0.14, abs(q.y - 15.0)) * step(0.5, fract(q.x / 9.0)); color = mix(color, vec3(0.42), 0.7 * dash * (1.0 - grass));
        rough = 0.6; wet *= (1.0 - grass);
    }
    // The place under a small block is dark.
    if (tried > 0.01 && kind > 0.5 && q.x > -13.2 && q.x < 13.2 && q.y > -17.6 && q.y < -8.8) { vec2 f_ = (fract((q - vec2(-13.2, -17.6)) / TP) - 0.5) * TP; float d_ = max(abs(f_.x) - TB.x, abs(f_.y) - TB.y); color *= 1.0 - 0.75 * tried * exp(-max(0.0, d_) * 9.0); }
    vec3 tell = vec3(0.0);
    vec3 n = h.n;
    n = normalize(n + (0.10 * vec3(b.y, b.w, 0.0) + 0.05 * vec3(g.y, g.w, 0.0)) * (1.0 - 0.93 * wet) * fine(h.t, 0.2));
    if (h.n.z > 0.5) n = normalize(n + 0.006 * wet * vec3(tile(vec3(q * 2.6, time * 0.2)).yw, 0.0));
    // Frost in the morning.
    wet *= 1.0 - 0.55 * dawn; color = mix(color, vec3(0.46, 0.48, 0.51) * (1.0 + 0.25 * g.x + 0.2 * b.x), 0.62 * dawn);
    color *= mix(1.0 - 0.32 * damp * (1.0 - dawn), 0.42, wet);
    Surface s = surface(color, mix(rough * 0.9, 0.05, wet));
    h.n = n;
    float occ = occlusion(h.p, vec3(0.0, 0.0, 1.0), 1.6);
    vec3 c = around(s, h, r, skySoft(vec3(0.0, 0.0, 1.0)), skySoft(normalize(vec3(-r.direction.xy, 0.15))), vec3(0.02)) * occ;
    if (line < 0.5) c += shade(s, h, r, toSun, sun) * shadow(h.p + vec3(0.0, 0.0, 0.02), toSun, 40.0, 0.012, 60);
    c += s.color * (paneGlow(h.p, normalize(vec3(0.0, 0.35, 0.94))) * 0.9 + beamGlow(h.p, vec3(0.0, 0.35, 0.94)) * 1.2);
    c += tell;
    if (marksOn > 0.01 && kind < 1.5) { float km = floor(q.x / PX + 2.5); if (km > blocks - 0.5 && km < 15.0 && km > 4.5) { vec2 e = q - vec2(colAt(km), BY); c += vec3(1.0, 0.80, 0.48) * marksOn * (0.10 * exp(-dot(e, e) * 1.5) + 0.75 * smoothstep(0.05, 0.02, abs(max(abs(e.x) - 0.3, abs(e.y)) - 0.36))); } }
    if (markLit.y > 0.01) { vec2 e = q - vec2(colAt(markLit.x), -3.9); c += vec3(1.0, 0.80, 0.48) * markLit.y * (0.55 * exp(-dot(e, e) * 0.9) + 0.5 * smoothstep(0.06, 0.02, abs(max(abs(e.x), abs(e.y)) - 0.85))); }
    // The wave of the places runs along the marks.
    if (wave.y > 0.01) c += vec3(1.0, 0.72, 0.36) * wave.y * (0.9 * exp(-abs(q.x - wave.x) * 1.6) + 0.25 * exp(-max(0.0, wave.x - q.x) * 0.25) * step(q.x, wave.x)) * exp(-abs(q.y + 4.3) * 0.55) * (0.35 + wet);
    // Light of the whole front on the ground before it.
    float front = front_ * exp(-max(0.0, -q.y - 1.0) * 0.075) * smoothstep(right_() + 9.0, right_() - 4.0, q.x) * smoothstep(-14.0, -3.0, q.x) * step(q.y, 0.0);
    c += s.color * vec3(0.50, 0.46, 0.60) * front * 0.5 * glow;
    for (int i = 0; i < min(signACount, 24); i++) { if (signA[i].w < 0.0) break; vec3 to = vec3(signA[i].x, signY[i].x, signA[i].y) - h.p; c += s.color * (signA[i].w > 1.5 ? vec3(1.2, 0.65, 0.15) : signA[i].w > 0.5 ? vec3(0.35, 0.22, 0.16) : vec3(0.40, 0.37, 0.33)) * signB[i].x * 0.5 * signY[i].y * max(0.0, to.z) / pow(dot(to, to) + 0.3, 1.2); }
    float cosv = max(0.0, dot(n, -r.direction)), f = 0.03 * mix(0.5, 1.0, wet) + mix(0.26, 0.95, wet) * pow(1.0 - cosv, mix(6.0, 5.0, wet));
    if (f > 0.012) {
        vec3 m = glossy(r.direction, n, mix(0.30, 0.03, wet), 3); m.z = max(m.z, 0.01); m = normalize(m);
        Ray rr = Ray(h.p + vec3(0.0, 0.0, 0.03), m);
        vec3 c2 = skyOf(m); Hit k = march(rr, 60.0, 64);
        Hit y = llamaHit(rr), w = signHit(rr); vec2 tc; Hit td = triedHit(rr, tc);
        if (td.found && (!k.found || td.t < k.t)) c2 = triedLight(td, rr, tc);
        else if (k.found) c2 = lit(k, rr, false);
        else if (y.found) c2 = llamaLight(y, rr, false);
        else c2 = far_(rr, c2);
        Hit pg = pageHit(rr);
        if (w.found && (!k.found || w.t < k.t)) c2 = signLight(w, rr);
        else if (pg.found && (!k.found || pg.t < k.t)) c2 = pageLight(pg, rr);
        c += f * c2;
    }
    return c;
}
/** A thin white frame around a panel. */
vec3 outline(Ray r, float t, vec3 o, float amount) { float tt = (o.y - r.origin.y) / r.direction.y; if (tt < 0.0 || tt > t + 0.12) return vec3(0.0); vec3 p = r.origin + r.direction * tt; float d = abs(sdRoundBox(p.xz - o.xz, vec2(HW, HH) + 0.08, 0.03)), w = 0.009 + 0.8 * footprint(tt); return vec3(1.0, 0.97, 0.92) * amount * (1.2 * smoothstep(w * 1.7, w * 0.6, d) + 0.06 * exp(-d * 18.0)); }
vec3 light(Ray r) {
    float kind; Hit g = groundHit(r, kind), h = march(r, g.found ? min(g.t, 400.0) : 400.0, 150);
    vec3 c; float t;
    Hit y = llamaHit(r), w = signHit(r); Surface sf = surface(vec3(0.02), 0.8); vec2 tc; Hit td = triedHit(r, tc); float tn = min(h.found ? h.t : 1e9, g.found ? g.t : 1e9);
    Hit pg = pageHit(r);
    if (pg.found && pg.t < tn && (!w.found || pg.t < w.t)) { c = pageLight(pg, r); t = pg.t; seen(pg, sf); }
    else if (w.found && w.t < tn) { c = signLight(w, r); t = w.t; seen(w, sf); }
    else if (td.found && td.t < tn) { c = triedLight(td, r, tc); t = td.t; seen(td, sf); }
    else if (y.found && y.t < tn) { c = llamaLight(y, r, true); t = y.t; seen(y, sf); }
    else if (h.found && (!g.found || h.t < g.t)) { c = lit(h, r, true); t = h.t; seen(h, sf); }
    else if (g.found && g.t < 900.0) { c = groundLight(g, r, kind); t = g.t; seen(g, sf); }
    else { c = far_(r, skyOf(r.direction)); t = 1e4; Hit none; none.found = false; none.t = 1e4; none.p = r.origin + r.direction * 1e4; seen(none, sf); }
    c += beamLight(r, t) * 1.0 + webLight(r, t, h.found && h.id > 10.5 && h.id < 12.5 && abs(h.t - t) < 0.01);
    { float tt = (placeY - r.origin.y) / r.direction.y; vec3 p = r.origin + r.direction * tt; float k = clamp(floor(p.x / PX + 2.5), 0.0, 4.0); if (tt > 0.0 && tt < t + 0.03 && places[int(k)] > 0.01) { vec2 u = vec2((p.x - colAt(k)) / (2.0 * HW) + 0.5, 0.5 - (p.z - 1.62) / (2.0 * HH)) * vec2(32.0, 24.0), q = floor(u), f = fract(u) - 0.5; if (q.x >= 0.0 && q.y >= 0.0 && q.x < 32.0 && q.y < 24.0 && (q.y * 32.0 + q.x) / 768.0 > panelOf(k, 0.0).a) { float soft = clamp(footprint(tt) * 24.0, 0.02, 0.5); c += cellColor(clamp(rawV(k, extra + 1.0, q) * 1.8, -1.0, 1.0)) * smoothstep(soft, -soft, sdRoundBox(f, vec2(0.34), 0.1)) * places[int(k)] * 1.5 + vec3(0.035, 0.028, 0.018) * places[int(k)]; } float e = abs(sdRoundBox(vec2(p.x - colAt(k), p.z - 1.62), vec2(HW, HH) + 0.03, 0.02)); c += vec3(1.0, 0.80, 0.48) * places[int(k)] * (0.5 * smoothstep(0.03, 0.01, e) + 0.06 * exp(-e * 9.0)); } }
    // The wave of the places is a soft cloud of light: its sum along the ray.
    if (wave.y > 0.01) { float dx = abs(r.direction.x) < 0.02 ? 0.02 : r.direction.x, W_ = 1.1, e0 = (r.origin.x - wave.x) / W_, e1 = e0 + dx * min(t, 220.0) / W_, I = W_ * 0.886 / abs(dx) * abs(tanh(1.2 * e1) - tanh(1.2 * e0)); vec3 p = r.origin + r.direction * clamp((wave.x - r.origin.x) / dx, 0.0, t); c += vec3(1.0, 0.86, 0.62) * wave.y * min(I, 6.0) * (0.17 * exp(-max(0.0, p.z) * 0.40) + 0.42 * exp(-max(0.0, p.z) * 3.2)) * exp(-abs(p.y + 3.8) * 0.085); }
    for (int i = 0; i < signACount; i++) { if (signA[i].w < 0.0) break; if (abs(signA[i].w - 3.0) > 0.1) continue; float tt = (signY[i].x - r.origin.y) / r.direction.y; vec3 p = r.origin + r.direction * tt; if (tt > 0.0 && tt < t - 0.01 && sdRoundBox(p.xz - signA[i].xy, vec2(signB[i].x * 0.86 + 0.16, signB[i].w * 1.15), 0.07) < 0.0) c *= 1.0 - 0.62 * signY[i].y; }
    for (int i = 0; i < min(signACount, 24); i++) { if (signA[i].w < 0.0) break; float v = signB[i].z; if (abs(signA[i].w - 1.0) > 0.1 || v < 5.5 || v > 7.5) continue; vec3 m = vec3(signA[i].x, signY[i].x, signA[i].y), e = vec3(max(0.0, signB[i].x - 0.05), 0.0, 0.0); vec2 sd = segRay(r, m - e, m + e); if (sd.y < t + 0.4) c += (v < 6.5 ? vec3(1.0, 0.36, 0.06) : vec3(0.10, 0.34, 1.0)) * signY[i].y * (v < 5.9 ? 0.25 : 1.0) * (0.16 * exp(-sd.x * 3.2) + 0.25 * exp(-sd.x * sd.x * 30.0)); }
    for (int i = 0; i < 4; i++) if (linkA[i].w > 0.01) { vec2 sd = segRay(r, linkA[i].xyz, linkB[i]); if (sd.y < t + 0.15) { float w_ = 0.010 + 0.6 * footprint(sd.y); c += vec3(1.0, 0.62, 0.24) * linkA[i].w * (1.1 * smoothstep(w_ * 1.8, w_ * 0.5, sd.x) + 0.10 * exp(-sd.x * 12.0)); } }
    if (hero.y > 0.01) c += outline(r, t, vec3(rideX > -90.0 ? rideX : colAt(4.0), hero.z - 0.055, hero.x), hero.y);
    for (int i = 0; i < 5; i++) if (frames > float(i) + 0.01) c += outline(r, t, vec3(colAt(float(i)), front0 - 0.055, 1.62), min(1.0, frames - float(i)) * 0.8);
    if (rail.z > 0.01) { vec3 a = vec3(colAt(4.0) + 0.86, -0.12, rail.x), b = vec3(6.55, -0.85, rail.x + 0.3); vec2 sd = segRay(r, a, mix(a, b, rail.y)); if (sd.y < t + 0.2) c += vec3(1.0, 0.58, 0.16) * rail.z * (1.3 * smoothstep(0.045, 0.015, sd.x) + 0.16 * exp(-sd.x * 5.0)); vec2 hd = segRay(r, mix(a, b, rail.y), mix(a, b, rail.y) + vec3(0.001, 0.0, 0.0)); if (hd.y < t + 0.2 && rail.y < 0.99) c += vec3(1.5, 1.0, 0.5) * rail.z * exp(-hd.x * hd.x * 30.0); }
    if (lines.x > 0.01) { vec2 sd = segRay(r, vec3(-6.2, -5.22, 0.02), vec3(8.4, -5.22, 0.02)); if (sd.y < t + 0.3) c += vec3(1.0, 0.76, 0.42) * lines.x * (1.2 * smoothstep(0.05 + 0.6 * footprint(sd.y), 0.015, sd.x) + 0.12 * exp(-sd.x * 1.6)); }
    if (lines.w > 0.01) { vec2 sd = segRay(r, vec3(-5.3, -1.1, 30.4), vec3(right_(), -1.1, 30.4)); if (sd.y < t + 0.3) c += vec3(1.0, 0.76, 0.42) * lines.w * (1.4 * smoothstep(0.10 + 0.6 * footprint(sd.y), 0.03, sd.x) + 0.25 * exp(-sd.x * 0.9)); }
    // The step that is skipped: a dark fold beside the vector, which keeps its light.
    if (dead > 0.0) { float tt = (-0.45 - r.origin.y) / r.direction.y; vec3 p = r.origin + r.direction * tt; float l = levelOf(p.z), o = smoothstep(0.0, 1.0, dead - l + 1.0); if (tt > 0.0 && tt < t && l > 0.5 && o > 0.01) { vec2 u = vec2(p.x - 5.17, p.z - paneMid(l)); float w_ = 0.006 + 0.7 * footprint(tt), d_ = sdBox(u, vec2(0.17, 0.62)); c = mix(c, c * 0.10, o * smoothstep(w_, -w_, d_)); c += vec3(0.62, 0.66, 0.74) * o * (0.9 * smoothstep(0.018 + w_, 0.008, abs(d_)) ); } }
    if (blade.z > 0.01) { vec2 sd = segRay(r, vec3(blade.x, -1.62, max(0.2, blade.y)), vec3(blade.x, 1.4, max(0.2, blade.y))), sf_ = segRay(r, vec3(blade.x, -1.62, max(0.2, blade.y)), vec3(blade.x, -1.62, 31.6)); float hot = blade.z * smoothstep(-0.6, 0.6, blade.y) ; if (sd.y < t + 0.5) c += vec3(1.0, 0.55, 0.20) * hot * (1.6 * smoothstep(0.10, 0.03, sd.x) + 0.55 * exp(-sd.x * 2.2)); if (sf_.y < t + 0.3) c += vec3(1.0, 0.42, 0.14) * blade.z * (0.5 * smoothstep(0.05, 0.02, sf_.x) + 0.05 * exp(-sf_.x * 5.0)); }
    if (tray.y > 0.01) { vec3 o = vec3(right_() + 0.72, -0.4, tray.x); Hit th = hitBox(r, o - vec3(0.62, 0.5, 0.05), o + vec3(0.62, 0.5, 0.05)); if (th.found && th.t < t) { vec2 g = (th.p.xy - o.xy) * 9.0; float gr = smoothstep(0.42, 0.34, max(abs(fract(g.x) - 0.5), abs(fract(g.y) - 0.5))); c = mix(c, vec3(1.15, 0.58, 0.10) * (0.25 + 0.75 * gr), tray.y); } vec2 sd = segRay(r, o, o); c += vec3(1.0, 0.55, 0.15) * tray.y * 0.25 * exp(-sd.x * 1.4) * step(sd.y, t + 1.0); }
    if (fence.x > 0.01) for (int i = 0; i < 6; i++) { float fx = colAt(float(i)) - 1.0, tt = (fx - r.origin.x) / r.direction.x; if (abs(r.direction.x) < 1e-4) continue; for (int e = 0; e < 2; e++) { vec2 sd = segRay(r, vec3(fx, e == 0 ? -0.55 : 0.4, 0.0), vec3(fx, e == 0 ? -0.55 : 0.4, 2.5 * (i == 4 ? 1.0 - fence.y : 1.0))); if (sd.y < t + 0.1) c += vec3(1.0, 0.88, 0.62) * fence.x * (i >= 4 ? 1.0 : 0.6) * (0.9 * smoothstep(0.035, 0.015, sd.x) + 0.10 * exp(-sd.x * 9.0)); } }
    if (here.y > 0.01) { float th = (here.x - r.origin.z) / r.direction.z; vec3 q = r.origin + r.direction * th; if (th > 0.0 && th < t && q.x > -5.6 && q.x < right_() + 0.4 && abs(q.y - 0.1) < 1.6) { float e = min(min(q.x + 5.6, right_() + 0.4 - q.x), 1.6 - abs(q.y - 0.1)); c += vec3(1.0, 0.86, 0.62) * here.y * (0.05 + 0.8 * exp(-e * 14.0)); } }
    // A thin evening air over the field.
    vec3 air = mix(skyLight * mix(vec3(0.165, 0.20, 0.30), vec3(0.40, 0.31, 0.36), smoothstep(0.0, 0.12, r.direction.z)), vec3(0.018, 0.019, 0.027), night);
    // The light of the panels in the damp air, and a low mist over the field.
    { vec2 sd = segRay(r, vec3(0.5 * (right_() - 5.35), 0.6, 1.0), vec3(0.5 * (right_() - 5.35), 0.6, 30.0)); c += front_ * glow * vec3(0.060, 0.062, 0.095) * (0.15 + 0.45 * night) * exp(-max(0.0, sd.x - 2.0) * 0.16) * smoothstep(-6.0, 6.0, t - sd.y);
      float z0 = r.origin.z, dz = abs(r.direction.z) < 1e-3 ? 1e-3 : r.direction.z, T_ = min(t, 400.0), z1 = max(0.0, z0 + dz * T_), tau = 0.020 * abs((exp(-z0 / 1.3) - exp(-z1 / 1.3)) * 1.3 / dz), lumps = 0.55 + 0.9 * tile(vec3((r.origin.xy + r.direction.xy * min(t, 60.0)) * 0.035 + vec2(time * 0.012, 0.0), 2.0)).x;
      c = mix(c, air * 1.35 + front_ * vec3(0.05, 0.042, 0.065) * exp(-max(0.0, sd.x - 3.0) * 0.07) * (0.2 + 0.8 * night), (1.0 - exp(-tau * max(0.0, lumps))) * (1.0 - 0.7 * dawn)); }
    if (t < 1e3) c = mix(c, air, fog(r, t, 0.0045, 0.06) * mix(0.85 - 0.5 * dawn, 0.45, night));
    return c;
}
`

/** The way of a beam, as the GLSL has it. */
function arc(b: Beam, low: boolean): Run {
    const a = colX(b.from), e = colX(b.to), own = b.from === b.to, z = paneZ(b.level ?? 1) + (low ? -0.5 : 0.65), y = low ? -0.71 : -0.16, h = own ? 0.26 : 0.12 + 0.055 * Math.abs(e - a), A = [own ? a + 0.14 : a, y, z] as const, C = [own ? a + 0.56 : e - 0.62 + 0.145 * b.from, y, z] as const
    return { curve: [A, [(A[0] + C[0]) / 2, y - 0.05, z + 2 * h], C], value: b.value, warm: b.warm ?? false, head: b.head ?? 1, power: b.power ?? 1 }
}
/** The most beams at one time. */
const BEAMS = 16
export function world(o: WorldOptions): Node {
    const cols = o.most ?? (typeof o.cols === 'number' ? o.cols : 5), both = o.other ? [['main', TOKENS], ['outlaw', OUTLAW]] as const : [['main', TOKENS]] as const, words = both.flatMap(([, list]) => list.slice(0, 15))
    const rows = 13 * both.length + 3 + (o.testRun ? 13 * RUNS.length : 0), lists = rows + (o.card ? 3 : 0), high = lists + (o.fromComedian ? 12 : 0), cells = Float32Array.from({ length: cols * 32 * high * 24 }, () => 0)
    ;(['token', 'place', 'middle'] as const).forEach((set, n) => { for (let k = 0; k < Math.min(5, cols); k++) vector(set, k).forEach((v, i) => { cells[((13 * both.length + n) * 24 + Math.floor(i / 32)) * cols * 32 + k * 32 + (i % 32)] = v }) })
    if (o.testRun) RUNS.forEach((set, n) => { for (let l = 0; l < 13; l++) vector(set, 4, l).forEach((v, i) => { cells[((13 * both.length + 3 + 13 * n + l) * 24 + Math.floor(i / 32)) * cols * 32 + 4 * 32 + (i % 32)] = v }) })
    if (o.card) (['lampList', 'lampMeets', 'lampAdds'] as const).forEach((set, n) => vector(set, 4).forEach((v, i) => { cells[((rows + n) * 24 + Math.floor(i / 32)) * cols * 32 + 4 * 32 + (i % 32)] = v }))
    if (o.fromComedian) FROM_COMEDIAN.forEach((row, l) => row.forEach((v, i) => { cells[((lists + l) * 24 + Math.floor(i / 32)) * cols * 32 + 4 * 32 + (i % 32)] = v }))
    both.forEach(([set], n) => { for (let k = 0; k < cols; k++) for (let l = 0; l < 13; l++) (k<5?trace[set==='main'?'comedian':'outlaw'].panels[2*l][k]:continuation.vectors[l][k]).forEach((v, i) => { cells[((n * 13 + l) * 24 + Math.floor(i / 32)) * cols * 32 + k * 32 + (i % 32)] = v }) })
    const panel = (t: number, k: number, l: number): Panel => { const p = o.power(t, k, l); return typeof p === 'number' ? [p, 1, 1, 1] : p }
    const live = (t: number): number[] => signs.flatMap((q, i) => ((q.show?.(t) ?? 1) > 0.02 ? [i] : []))
    const signs = o.signs ?? [], hour = o.hour, unit = (v: readonly number[]): [number, number, number] => { const n = Math.hypot(...v); return [v[0]! / n, v[1]! / n, v[2]! / n] }
    const lamps: [number, number, number][] = []
    for (let i = 0; i < 40; i++) for (const x of [-34, 46]) lamps.push([x, 8 + i * 13, 0.35])
    for (let i = 0; i < 26; i++) lamps.push([-160 + i * 15, 30, 0.35])
    const near: [number, number, number][] = []
    for (let i = 0; i < 46; i++) for (const y of [10.5, 19.5]) near.push([-70 + i * 4.2, y, 0.25])
    return shader({
        points: { ...(o.sparks ? { sparks: sparks(o.sparks) } : {}), ...(o.beams ? { flow: flow((t) => o.beams!(t).filter((b) => b.from !== b.to).map((b) => arc(b, o.low ?? false))) } : {}), ...(o.swarms ? { swarm: swarm(o.swarms) } : {}), ...Object.fromEntries((o.gathers ?? []).map((q, i) => [`gather${i}`, gather(...q)])), dust: dust((t) => (o.camera(t).eye as [number, number, number]), (t) => (o.camera(t).target as [number, number, number])), runway: { at: o.runway ? [...lamps, ...near] : lamps, color: o.runway ? (t: number) => Float32Array.from({ length: (lamps.length + near.length) * 3 }, (_, q) => { const i = Math.floor(q / 3), p = i < lamps.length ? lamps[i]! : near[i - lamps.length]!, on = Math.max(0, Math.min(1, (o.runway!(t) * 1.15 - (i < lamps.length ? (p[1] - 8) / 560 : (p[0] + 70) / 190)) * 12)), c = i < 80 ? [0.11, 0.33, 1.0] : [1.0, 0.70, 0.35]; return c[q % 3]! * (i < lamps.length ? 0.45 : 0) + c[q % 3]! * on * (i < 80 ? 2.6 : 1.7) }) : lamps.map((_, i) => (i < 80 ? '#5f9bff' : '#ffd9a0')), strength: 2.2, size: 0.09, reach: 2.5 } },
        name: o.name, camera: o.camera as never, samples: { film: o.samples ?? 24, most: Math.round((o.samples ?? 24) * 1.6) }, mostLight: 6, exposure: o.exposure ?? 1, glare: 0.06, vignette: 0.22, grain: 0.03, shutter: 1 / 220,
        uniforms: {
            cols: (t: number) => (typeof o.cols === 'function' ? o.cols(t) : cols), other: (t: number) => o.other?.(t) ?? 0, lifted: (t: number) => o.lifted?.(t) ?? 0, floors: (t: number) => o.floors?.(t) ?? -9, line: (t: number) => hour(t).line, toSun: (t: number) => unit(hour(t).toSun), sun: (t: number) => hour(t).sun, night: (t: number) => hour(t).night, glow: o.glow ?? 1, lampGlow: 0, skyLight: (t: number) => hour(t).sky ?? 1, wetAll: (t: number) => hour(t).wet ?? 0, llama: (t: number) => o.llama?.(t) ?? [0, 0, 0],
            signA: (t: number) => { const on = live(t); return Array.from({ length: Math.max(1, signs.length) }, (_, n) => { const i = on[n]; if (i === undefined) return [0, 0, 0, -1]; const q = signs[i]!; return [(q.at?.(t)[0] ?? q.x) - (q.tile && q.grown ? q.tile.w / 2 * (1 - q.grown(t)) : 0), q.at?.(t)[2] ?? q.z, i, q.tile ? 1 : q.glass ? 3 : q.amber ? 2 : 0] }) },
            signB: (t: number) => { const on = live(t); return Array.from({ length: Math.max(1, signs.length) }, (_, n) => { const i = on[n]; if (i === undefined) return [0, 0, 0, 1]; const q = signs[i]!; const z = q.scale?.(t) ?? 1; return [(q.tile ? q.tile.w / 2 * Math.max(0.01, q.grown?.(t) ?? 1) : q.size * q.text.length * 0.50) * z, (q.tile ? q.tile.h / 2 : q.size / 2 * 1.4) * z, typeof q.tile?.value === 'function' ? q.tile.value(t) : q.tile?.value ?? 0, q.size * z] }) },
            signY: (t: number) => { const on = live(t); return Array.from({ length: Math.max(1, signs.length) }, (_, n) => { const i = on[n]; if (i === undefined) return [0, 0, 1, 1]; const q = signs[i]!; return [q.at?.(t)[1] ?? q.y ?? -1.5, q.show?.(t) ?? 1, q.flip?.(t) ?? 1, q.wipe?.(t) ?? 1] }) },
            dawn: (t: number) => hour(t).dawn ?? 0, blue: (t: number) => hour(t).blue ?? 0, after: (t: number) => hour(t).after ?? 0, face_: (t: number) => (hour(t) as { face?: number }).face ?? 0.5, extra: 13 * both.length, plainAt: words.length, gaps: (t: number) => o.gaps?.(t) ?? [1, 1, 1, 1], fall: (t: number) => o.fall?.(t) ?? 0, linkA: (t: number) => { const all = o.links?.(t) ?? []; return Array.from({ length: 4 }, (_, i) => (all[i] ? [...all[i]![0], all[i]![2]] : [0, 0, -99, 0])) }, linkB: (t: number) => { const all = o.links?.(t) ?? []; return Array.from({ length: 4 }, (_, i) => (all[i] ? [...all[i]![1]] : [0, 0, -99])) }, SENTS: Math.max(1, ((o.sentences?.length ?? 4) - 2) / 2), webOn: o.web ? 1 : 0, card: (t: number) => { const q = o.card?.(t); return q ? [q[0], q[1], q[2], q[3]] : [0, 0, 0, 0] }, cardOf: (t: number) => { const q = o.card?.(t); return q ? [rows + Math.round(q[4]), q[5], q[6]] : [0, 0, 0] }, card2: (t: number) => { const q = o.card2?.(t); return q ? [q[0], q[1], q[2], q[3]] : [0, 0, 0, 0] }, cardOf2: (t: number) => { const q = o.card2?.(t); return q ? [rows + Math.round(q[4]), q[5], q[6]] : [0, 0, 0] }, namesOn: (t: number) => o.names?.(t) ?? 0, noMark: (t: number) => o.noMark?.(t) ?? -9, amberC: (t: number) => o.fromComedian?.(t) ?? [0, 0, 0, 0], comRow: lists - 1, netsOn: o.nets ? 1 : 0, netShow: (t: number) => Float32Array.from({ length: 12 }, (_, l) => o.nets?.(t, l + 1)[0] ?? 0), netLit: (t: number) => Float32Array.from({ length: 12 }, (_, l) => o.nets?.(t, l + 1)[1] ?? 0), testRun: (t: number) => o.testRun?.(t) ?? 0, lamps: (t: number) => o.lamps?.(t) ?? [0, 0, 0], low: o.low ? 1 : 0, lean: (t: number) => o.lean?.(t) ?? 0, front0: (t: number) => o.front0?.(t) ?? 0, places: (t: number) => Float32Array.from({ length: 5 }, (_, k) => o.places?.(t)[k] ?? 0), placeY: (t: number) => o.placeY?.(t) ?? -2.55, ride: (t: number) => o.ride?.(t) ?? [0, 0, 0, 0], hero: (t: number) => o.hero?.(t) ?? [0, 0, 0], rideX: o.rideX ?? -99, frames: (t: number) => o.frames?.(t) ?? 0, lines: (t: number) => o.lines?.(t) ?? [0, 0, 0, 0], blockLit: (t: number) => Float32Array.from({ length: 16 }, (_, k) => o.blockLit?.(t, k) ?? 0), markLit: (t: number) => o.markLit?.(t) ?? [0, 0], liftK: o.liftK ?? 3, marksOn: (t: number) => o.marks?.(t) ?? 0, rail: (t: number) => o.rail?.(t) ?? [0, 0, 0], walls: (t: number) => o.walls?.(t) ?? 0, shimmer: (t: number) => o.shimmer?.(t) ?? [0, 0, 0], tried: (t: number) => o.tried?.(t) ?? 0, oursAt: (t: number) => o.ours?.(t) ?? [0, 0, 0, 0], oursLit: (t: number) => o.oursLit?.(t) ?? 0, triedSun: (t: number) => o.triedSun?.(t) ?? 0, wave: (t: number) => o.wave?.(t) ?? [0, 0], doors: (t: number) => Float32Array.from({ length: 12 }, (_, l) => o.doors?.(t, l + 1) ?? 0), doorsShow: (t: number) => o.doorsShow?.(t) ?? 0, blade: (t: number) => o.blade?.(t) ?? [0, 0, 0], tray: (t: number) => o.tray?.(t) ?? [0, 0], fence: (t: number) => o.fence?.(t) ?? [0, 0], grain: (t: number) => o.grain?.(t) ?? 0, giant: (t: number) => o.giant?.(t) ?? 0, dead: (t: number) => o.dead?.(t) ?? 0,
            drop: (t: number) => o.drop?.(t) ?? 0, sheetAt: (t: number) => o.page?.at(t) ?? [0, 0, 0, 0], amber: (t: number) => o.amber?.(t) ?? [0, 0, 0, 0], here: (t: number) => o.here?.(t) ?? [0, 0],
            hand: (t: number) => o.hand?.(t) ?? [0, 0, 0, 0], person: (t: number) => (typeof o.person === 'function' ? o.person(t) : o.person) ?? [0, 0, 0, 0], blocks: (t: number) => o.blocks?.(t) ?? cols,
            front_: (t: number) => { let s = 0; for (let k = 0; k < cols; k++) for (let l = 0; l < 13; l++) s += panel(t, k, l)[0] * panel(t, k, l)[1]; return s / (cols * 13) },
            beams: (t: number) => { const all = o.beams?.(t) ?? []; return Array.from({ length: BEAMS }, (_, i) => { const b = all[i]; return b ? [colX(b.from), colX(b.to), b.value, (b.warm ? 1 : 0) + 2 * (b.level ?? 1)] : [0, 0, -1, 0] }) },
            beamH: (t: number) => { const all = o.beams?.(t) ?? []; return Array.from({ length: BEAMS }, (_, i) => [all[i]?.head ?? 0, all[i]?.power ?? 0, 0]) },
        } as never,
        textures: {
            fit: numbers(Float32Array.from(FITS), { size: [48, 64], smooth: false }),
            web: (t: number) => numbers(Float32Array.from({ length: 5 * 12 * 4 }, (_, i) => { const n = Math.floor(i / 4), w = o.web?.(t, n % 5, Math.floor(n / 5) + 1); return w ? w[i % 4]! : 0 }), { size: [5, 12], channels: 4, smooth: false }),
            panes: numbers(cells, { size: [cols * 32, high * 24], smooth: false }),
            power: (t: number) => numbers(Float32Array.from({ length: cols * 13 * 4 }, (_, i) => { const n = Math.floor(i / 4), p = panel(t, n % cols, Math.floor(n / cols)); return p[i % 4]! }), { size: [cols, 13], channels: 4, smooth: false }),
            name: letters([...words.map((w) => w.text), ...TOKENS.slice(0, 5).map((w) => w.text)], { font: 'sans', weight: 700, size: 0.272, detail: 4096 }),
            sent: letters([...(o.sentences ?? ['-', '-'])], { font: 'sans', weight: 700, size: 0.050, detail: 2048 }),
            say: letters(signs.length ? signs.map((q) => q.text) : ['-'], { font: 'sans', weight: 700, size: 1, detail: 4096 }),
            page: picture(o.page?.node ?? rect(10, 10, { fill: '#ffffff', stroke: null }), { width: 3.1, texels: 1024 }),
            mark: letters(Array.from({ length: 24 }, (_, i) => String(i + 1)), { font: 'sans', weight: 700, size: 0.40 }),
        } as never,
        glsl: SKY + 'vec4 panelOf(float k, float l); vec3 outline(Ray r, float t, vec3 o, float amount); vec3 cellsUV(vec2 u, float k, float l, float wide, vec4 pn); vec3 lit(Hit h, Ray r, bool full); Hit llamaHit(Ray r); vec3 llamaLight(Hit h, Ray r, bool full); Hit signHit(Ray r); vec3 signLight(Hit h, Ray r); Hit pageHit(Ray r); vec3 pageLight(Hit h, Ray r);\nvec3 turnZ(vec3 p, float a) { return vec3(turn(p.xy, a), p.z); }\n' + GLSL,
    })
}
