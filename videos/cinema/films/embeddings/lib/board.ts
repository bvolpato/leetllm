// A town board that somebody made by hand: three planks with white paint that peels, a name put on with a brush, iron
// straps with bolts and rust, and two tarred posts with weed and shells where the sea works on them.
// Where it stands: BAT is the place on the water, BROT its sides (the columns: along, through, up).

/** Half of its width, half of its height, the height of its middle over the water, where the posts are, and how far they go down. */
export const SIZE = { w: 1.30, h: 0.33, z: 1.04, post: 1.03, r: 0.132, down: 2.0 }
const f = (v: number) => v.toFixed(4)

/** A post, on its own. */
export const POST = `
const float BW = ${f(SIZE.w)}, BH = ${f(SIZE.h)}, BZ = ${f(SIZE.z)}, BP = ${f(SIZE.post)}, BR = ${f(SIZE.r)}, BD = ${f(SIZE.down)};
// A post that was a tree. q is from its axis, z from the water.
float postOf(vec3 q, float seed) {
    float r = length(q.xy);
    if (r > 0.30) return r - 0.20;
    float at = atan(q.y, q.x), z = q.z;
    float big = BR + 0.006 * sin(at * 2.0 + seed) + 0.007 * noise(vec2(z * 1.3, seed)) - 0.004 * z;
    float d = r - big + 0.005 * noise(vec3(q.xy * 26.0, z * 2.4));
    // Checks: the sun split it along the grain.
    for (int j = 0; j < 3; j++) {
        float a = seed * 2.4 + float(j) * 2.1 + 0.20 * noise(vec2(z * 1.6, float(j) + seed)), w = mod(at - a + 3.1416, 6.2832) - 3.1416;
        d = max(d, -max(abs(w) * r - 0.0055 * smoothstep(0.25, 1.1, z + 0.3 * float(j)), 0.060 - r));
    }
    // Shells and weed sit where it is wet and dry in turn.
    float low = smoothstep(0.42, 0.10, z + 0.12 * noise(vec3(q.xy * 14.0, seed)));
    if (low > 0.0) { vec3 k = voronoi(vec3(q.xy * 58.0, z * 52.0)); d -= low * (0.0085 * smoothstep(0.50, 0.12, k.x) * step(0.35, k.z) * smoothstep(-0.10, 0.15, noise(vec3(q.xy * 9.0, z * 5.0 + seed))) + 0.014 * noise(vec3(q.xy * 11.0, z * 7.0)) + 0.006 * noise(vec3(q.xy * 60.0, z * 20.0))); }
    d = smax(d, z - (BZ + BH + 0.13 + 0.03 * seed) + 0.30 * q.x + 0.008 * noise(q.xy * 40.0), 0.012);
    return max(d, -z - BD);
}
`
/** The board itself. `nameAt` comes from the scene: it is the distance to the letters of the name on this board. */
export const BOARD = `${POST}
float nameAt(vec2 w);
float plankOf(vec3 q, out float row) {
    row = clamp(floor((q.z + BH) / 0.22), 0.0, 2.0);
    float box = sdBox(q, vec3(BW + 0.03, 0.04, BH + 0.01));
    if (box > 0.08) return box;
    float h = hash(row + 3.0), h2 = hash(row + 11.0);
    vec3 o = q - vec3(0.012 * (h - 0.5), 0.006 * (h2 - 0.5) + 0.006 * sin(q.x * 1.4 + row * 2.3), -BH + 0.22 * (row + 0.5) + 0.002 * sin(q.x * 2.0 + row));
    float ends = BW - 0.010 * h + 0.010 * noise(vec2(q.z * 36.0, row * 5.0 + sign(q.x)));
    float d = sdRoundBox(o, vec3(ends, 0.020, 0.1072), 0.005);
    // One corner is broken off.
    vec2 k = vec2(q.x - BW, q.z + BH);
    return smax(d, -(dot(k, normalize(vec2(-0.75, 0.62))) + 0.072 + 0.012 * noise(vec2(q.x * 40.0, q.z * 40.0))) , 0.006);
}
float boardShape(vec3 q, out float id) {
    id = 0.0;
    float far = sdBox(q - vec3(0.0, 0.06, 0.1), vec3(BW + 0.05, 0.25, BZ + BD + 0.3));
    if (far > 0.4) return far;
    float row, d = plankOf(q - vec3(0.0, 0.0, BZ), row);
    float side = sign(q.x);
    vec3 a = vec3(q.x - side * BP, q.y - 0.020 - BR, q.z);
    a.x += side * 0.022 * (q.z - BZ);
    float post = postOf(a, 1.0 + 0.5 * side + 0.5) * 0.8;
    if (post < d) { d = post; id = 1.0; }
    vec3 s = vec3(q.x - side * BP, q.y + 0.0235, q.z - BZ);
    float iron = sdRoundBox(s, vec3(0.031, 0.0045, BH + 0.018), 0.003) ;
    float bz = s.z - 0.22 * clamp(floor(s.z / 0.22 + 0.5), -1.0, 1.0);
    iron = min(iron, sdEllipsoid(vec3(s.x, s.y + 0.004, bz), vec3(0.0175, 0.012, 0.0175)));
    if (iron < d) { d = iron; id = 2.0; }
    return d;
}
// How much the paint wants to come off here. Paint goes in flakes: each one has its own mind.
float peelOf(vec2 q, float row) {
    float zc = -BH + 0.22 * (row + 0.5), dz = 0.108 - abs(q.y - zc), dx = BW - abs(q.x);
    float p = 0.80 * fbm(vec3(q * vec2(1.5, 3.4) + 2.0, row * 3.7), 4) + 0.26 * fbm(vec3(q * vec2(6.0, 13.0), row * 2.3 + 4.0), 4) + 0.05 * noise(vec3(q.x * 3.0, q.y * 62.0, row));
    vec2 w = q + 0.012 * vec2(noise(q * 17.0), noise(q * 17.0 + 5.0));
    p += 0.27 * (voronoi(vec2(w.x * 11.0, w.y * 25.0) + row * 7.0).z - 0.5) + 0.03 * (voronoi(vec2(w.x * 37.0, w.y * 80.0)).z - 0.5);
    p += 0.22 * exp(-dz / 0.012) + 0.40 * exp(-dx / 0.045) + 0.14 * smoothstep(0.55, 1.25, abs(q.x + 0.12)) + 0.12 * smoothstep(0.15, -0.30, q.y) * smoothstep(0.2, 1.2, q.x + 0.4);
    // The middle of the name was painted over one time, so it holds.
    return p - 0.085 * smoothstep(0.95, 0.75, abs(q.x)) * smoothstep(0.27, 0.15, abs(q.y)) - 0.012;
}
// nameAt: the distance to the letters of the name, from the scene. shavedTo: how far a plane has gone along it.
float shavedTo();
// The look of a place: its color, how rough it is. q is in the board, above is the height over the water.
vec3 boardSkin(vec3 q, float id, float above, inout vec3 n, out float rough) {
    vec3 c;
    float wet = smoothstep(0.75, 0.05, above + 0.20 * noise(vec3(q.x * 5.0, q.y * 5.0, q.z * 2.0)));
    if (id < 0.5) {
        float row = clamp(floor((q.z - BZ + BH) / 0.22), 0.0, 2.0);
        vec2 at = vec2(q.x, q.z - BZ);
        float wood = fbm(vec3(q.x * 0.9 + row * 5.0, q.z * 19.0 + 0.6 * noise(vec2(q.x * 1.5, row)), row * 2.0), 5), fine = noise(vec3(q.x * 7.0, q.z * 150.0, row));
        vec3 bare = mix(vec3(0.105, 0.094, 0.083), vec3(0.315, 0.290, 0.255), smoothstep(-0.30, 0.34, wood)) * (0.86 + 0.22 * fine);
        float split = smoothstep(0.030, 0.0, abs(noise(vec3(q.x * 0.9, q.z * 13.0, row * 7.0)) - 0.05)) * smoothstep(0.35, 1.0, abs(q.x));
        bare *= 1.0 - 0.75 * split;
        float p = peelOf(at, row), off = smoothstep(0.276, 0.292, p);
        // Where a plane has gone over it, the paint and the weather are off, and the wood under is new.
        float fresh = smoothstep(0.012, -0.012, at.x - shavedTo());
        off = mix(off, 0.0, fresh);
        // A lip of paint stands off the wood. One side of it is in the light, and the other one throws a shadow.
        float p2 = peelOf(at + vec2(-0.0050, 0.0030), row), lip = (smoothstep(0.276, 0.292, p2) - off) * (1.0 - fresh);
        vec3 paint = vec3(0.79, 0.785, 0.745) * (0.93 + 0.10 * noise(vec3(q.x * 1.6, q.z * 30.0, 1.0)) + 0.05 * fine);
        // Hair cracks before it peels.
        float crack = smoothstep(0.030, 0.006, voronoi(vec2(q.x * 11.0, q.z * 34.0) + 0.5 * noise(q.xz * 9.0)).y) * smoothstep(0.02, 0.26, p);
        paint *= 1.0 - 0.42 * crack;
        // Grey of the weather: runs of dirt go down, and the foot of each plank is green.
        float runs = smoothstep(0.0, 0.5, fbm(vec2(q.x * 17.0, q.z * 1.7 + row), 4) + 0.12);
        paint = mix(paint, vec3(0.40, 0.385, 0.335), 0.62 * runs * smoothstep(0.34, -0.30, at.y) + 0.12 + 0.20 * smoothstep(0.10, 0.40, fbm(at * vec2(1.3, 2.2) + 4.0, 4)));
        float zc = -BH + 0.22 * (row + 0.5);
        paint = mix(paint, vec3(0.25, 0.265, 0.195), 0.45 * smoothstep(-0.055, -0.108, at.y - zc + 0.02 * noise(q.xz * 14.0)));
        c = mix(paint, bare, off);
        if (fresh > 0.0) {
            // New wood, with the marks that the blade left across it.
            float chatter = 0.5 + 0.5 * sin(at.y * 220.0 + 2.0 * noise(at * 9.0));
            vec3 clean = mix(vec3(0.52, 0.455, 0.355), vec3(0.70, 0.625, 0.495), smoothstep(-0.3, 0.4, wood)) * (0.93 + 0.09 * chatter);
            c = mix(c, clean, fresh);
        }
        // The name. A hand painted it: the edge of the brush wanders, and the paint is thin at the end of a stroke.
        vec2 w = at + vec2(0.0, 0.006) + vec2(0.0070 * noise(at * vec2(4.0, 2.0) + 7.0), 0.0075 * noise(at * vec2(3.6, 1.0))) + 0.0014 * vec2(noise(at * 60.0), noise(at * 60.0 + 9.0));
        float letter = nameAt(w), brush = 0.80 + 0.20 * noise(vec2(q.x * 120.0, q.z * 6.0)) + 0.10 * noise(vec2(q.x * 30.0, q.z * 3.0));
        float ink = smoothstep(0.0022, -0.0022, letter) * (1.0 - (1.0 - fresh) * smoothstep(0.250, 0.270, p + 0.02 * noise(q.xz * 60.0)));
        ink *= 1.0 - 0.22 * smoothstep(0.1, 0.4, fbm(at * vec2(3.0, 6.0) + 9.0, 4)) * (0.4 + 0.6 * brush);
        c *= 1.0 - 0.16 * smoothstep(0.0016, 0.0, abs(abs(at.y + 0.004 * at.x) - 0.208)) * (1.0 - off) * smoothstep(0.0, 0.3, noise(vec2(at.x * 3.0, 1.0)) + 0.2) * step(abs(at.x), 1.0);
        c = mix(c, vec3(0.013, 0.014, 0.017) + 0.05 * max(1.0 - brush, 0.0), ink * mix(0.90, 1.0, clamp(brush, 0.0, 1.0)));
        // Where the black went, the white under it is younger.
                c *= lip > 0.0 ? 1.0 + 0.35 * lip : 1.0 + 0.62 * lip;
        rough = mix(mix(0.42, 0.85, off), 0.64, fresh);
        rough = mix(rough, 0.34, ink);
        // Rust runs from the bolts.
        float dx = abs(abs(q.x) - BP), run = 0.0;
        for (int k = -1; k <= 1; k++) {
            float under = 0.22 * float(k) - at.y, wide = 0.016 + 0.035 * max(under, 0.0);
            float line = noise(vec2(q.x * 95.0, float(k) * 3.0)) * 0.6 + noise(vec2(q.x * 40.0, float(k))) * 0.6;
            run += step(0.0, under) * exp(-under * 3.4) * smoothstep(wide * 3.0 + 0.012, wide, dx) * smoothstep(-0.55, 0.40, line) * 1.5;
        }
        run += 0.55 * smoothstep(0.060, 0.030, dx);
        c = mix(c, mix(vec3(0.22, 0.085, 0.030), vec3(0.42, 0.20, 0.085), smoothstep(0.3, 0.9, run)) , clamp(run, 0.0, 1.0) * 0.72);
        c *= 1.0 - 0.6 * smoothstep(0.006, 0.0, 0.1085 - abs(at.y - zc));
        n = bumped(n, vec3(q.x * 0.12, q.y, q.z) , 90.0, 0.03 + 0.05 * off);
    } else if (id < 1.5) {
        float side = sign(q.x);
        vec2 a = vec2(q.x - side * BP + side * 0.022 * (q.z - BZ), q.y - 0.020 - BR);
        float at = atan(a.y, a.x), grain = fbm(vec3(a * 26.0, q.z * 1.6 + side * 4.0), 5), tar = smoothstep(-0.16, 0.10, fbm(vec3(a * 9.0, q.z * 1.1 - side), 4) + 0.10 - 0.10 * (q.z - 1.0));
        c = mix(mix(vec3(0.085, 0.074, 0.062), vec3(0.21, 0.190, 0.160), smoothstep(-0.3, 0.35, grain)), vec3(0.026, 0.0235, 0.0215) * (1.0 + grain), tar);
        rough = mix(0.80, 0.33, tar);
        float low = smoothstep(0.46, 0.12, above + 0.10 * noise(vec3(a * 14.0, side)));
        vec3 cell = voronoi(vec3(a * 58.0, q.z * 52.0));
        float weed = smoothstep(0.02, 0.22, fbm(vec3(a * 12.0, q.z * 2.2), 4)), shell = smoothstep(0.50, 0.28, cell.x) * smoothstep(0.02, 0.10, cell.x) * step(0.35, cell.z) * smoothstep(-0.10, 0.15, noise(vec3(a * 9.0, q.z * 5.0 + 1.5 + 0.5 * side)));
        vec3 grow = mix(mix(vec3(0.045, 0.043, 0.034), vec3(0.25, 0.245, 0.215) * (0.35 + 0.8 * cell.z), shell), vec3(0.020, 0.029, 0.011) * (0.7 + 0.6 * noise(vec3(a * 60.0, q.z * 12.0))), weed * 0.92);
        c = mix(c, grow, low);
        rough = mix(rough, 0.75, low);
        wet *= 1.0 - 0.55 * low;
        n = bumped(n, vec3(a, q.z * 0.10).xyz, 60.0, 0.10);
    } else {
        float scale = fbm(q * 34.0, 4);
        c = mix(vec3(0.040, 0.030, 0.026), vec3(0.20, 0.082, 0.032), smoothstep(-0.25, 0.30, scale));
        rough = 0.72;
        n = bumped(n, q, 120.0, 0.06);
    }
    // The last wave still runs off.
    if (id < 0.5) wet = max(wet, 0.75 * smoothstep(0.10, 0.50, fbm(vec2(q.x * 7.0, q.z * 0.9 + 3.0), 4) + 0.22 - 0.5 * (q.z - BZ)));
    // Wet things are dark, and they shine.
    c *= mix(1.0, 0.55, wet);
    rough = mix(rough, 0.17, wet * 0.85);
    return c;
}
`
