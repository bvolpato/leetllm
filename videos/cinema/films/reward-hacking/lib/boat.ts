// A small wooden launch with a lamp on a mast, and what burns on it. boat: x, y and heading. Materials: 10 planks, 11 mast and iron.
export const BOAT = `
vec3 toBoat(vec3 p) {
    vec3 q = p - vec3(boat.xy, 0.05 + 0.05 * sin(time * 2.3));
    q.xy = turn(q.xy, -boat.z);
    q.xz = turn(q.xz, boatPitch); q.yz = turn(q.yz, boatRoll);
    return q;
}
float hullShape(vec3 q, out float id) {
    id = 10.0;
    float u = q.x / 2.9, bow = max(u, 0.0);
    float w = 1.02 * (1.0 - pow(bow, 2.4)) * (1.0 - 0.10 * max(-u, 0.0)), top = 0.52 + 0.30 * u * u * step(0.0, u), keel = -0.34 + 0.62 * pow(bow, 3.0);
    float up = clamp((q.z - keel) / (top - keel), 0.0, 1.0);
    float side = abs(q.y) - w * mix(0.50, 1.0, pow(up, 0.55));
    float d = max(max(side, q.z - top), max(keel - q.z, abs(q.x) - 2.9));
    float in_ = max(max(side + 0.07, q.z - top - 0.2), max(0.12 - q.z, abs(q.x + 0.1) - 2.55));
    d = max(d, -in_);
    d = min(d, max(max(abs(side + 0.02) - 0.05, abs(q.z - top) - 0.03), abs(q.x) - 2.9));
    d = min(d, sdRoundBox(q - vec3(-1.2, 0.0, 0.42), vec3(0.12, 0.85, 0.03), 0.01));
    d = min(d, sdRoundBox(q - vec3(0.5, 0.0, 0.42), vec3(0.12, 0.80, 0.03), 0.01));
    d = min(d, sdRoundBox(q - vec3(-2.2, 0.0, 0.36), vec3(0.42, 0.40, 0.22), 0.06));
    float iron = sdCapsule(q, vec3(-0.35, 0.0, 0.1), vec3(-0.35, 0.0, 1.86), 0.028);
    iron = min(iron, sdCylinder(q - vec3(-0.35, 0.0, 2.10), 0.085, 0.014));
    iron = min(iron, sdCylinder(q - vec3(-0.35, 0.0, 1.88), 0.075, 0.014));
    iron = min(iron, sdCapsule(q, vec3(-0.35, 0.0, 1.2), vec3(1.6, 0.0, 0.8), 0.008));
    if (iron < d) id = 11.0;
    return min(d, iron);
}
void boatOf(Ray ray, inout Thing best) {
    Ray r = Ray(toBoat(ray.origin), toBoat(ray.origin + ray.direction) - toBoat(ray.origin));
    vec3 a = (vec3(-3.0, -1.15, -0.4) - r.origin) / r.direction, b = (vec3(3.0, 1.15, 2.2) - r.origin) / r.direction, m = min(a, b), M = max(a, b);
    float t0 = max(max(m.x, m.y), max(m.z, 0.0)), t1 = min(min(M.x, M.y), M.z), id;
    if (t0 > t1 || t0 > best.t) return;
    float t = t0;
    for (int i = 0; i < 64; i++) {
        float d = hullShape(r.origin + r.direction * t, id) * 0.8;
        if (d < 0.001 + 0.0006 * t) {
            if (t >= best.t) return;
            vec3 p = r.origin + r.direction * t; float o; vec2 e = vec2(0.004, -0.004);
            vec3 n = normalize(e.xyy * hullShape(p + e.xyy, o) + e.yyx * hullShape(p + e.yyx, o) + e.yxy * hullShape(p + e.yxy, o) + e.xxx * hullShape(p + e.xxx, o));
            n.yz = turn(n.yz, -boatRoll); n.xz = turn(n.xz, -boatPitch); n.xy = turn(n.xy, boat.z);
            best = Thing(t, ray.origin + ray.direction * t, n, id, p.z);
            return;
        }
        t += d;
        if (t > t1) return;
    }
}
vec3 boatLight(Thing th, Ray ray) {
    vec3 q = toBoat(th.p);
    float bow = max(q.x / 2.9, 0.0), top = 0.52 + 0.30 * q.x * q.x / 8.41 * step(0.0, q.x), row = (q.z - top) * 7.5, board = floor(row), in_ = fract(row);
    bool out_ = abs(q.y) > 0.02 && dot(th.n.xy, vec2(-sin(boat.z), cos(boat.z)) * sign(q.y)) > 0.25;
    float g = fbm(vec3(q.x * 1.1 + board * 3.7, q.z * 30.0, board), 5), fine = fbm(vec3(q.x * 7.0, q.z * 60.0, q.y * 20.0), 4), pits = valueNoise(vec3(q.x * 38.0, q.z * 46.0, board));
    Hit hit; hit.found = true; hit.t = th.t; hit.p = th.p; hit.n = th.n; hit.id = th.id;
    Surface s = surface(vec3(0.03), 0.4, 0.5);
    float wet = smoothstep(0.30, 0.02, q.z + 0.06 * fbm(vec2(q.x * 3.0, time * 0.2), 3));
    if (th.id < 10.5) {
        // Old white paint over dark wood: it peels along the boards, and the fire eats it.
        vec3 wood = mix(vec3(0.022, 0.016, 0.012), vec3(0.11, 0.072, 0.045), smoothstep(-0.35, 0.45, g + 0.4 * fine));
        float peel = smoothstep(-0.10, 0.10, fbm(vec2(q.x * 2.2 + board * 5.0, q.z * 12.0), 5) + 0.22 - 0.5 * smoothstep(0.18, 0.0, in_) + 0.25 * (pits - 0.5));
        vec3 paint = mix(vec3(0.34, 0.31, 0.27), vec3(0.20, 0.17, 0.14), smoothstep(0.0, 0.5, fbm(vec2(q.x * 1.5, q.z * 4.0) + 3.0, 4) + 0.2)) * (0.85 + 0.3 * fine);
        if (q.z > top - 0.11) paint = vec3(0.16, 0.035, 0.022) * (0.8 + 0.4 * fine);
        s = surface(mix(wood, paint, peel * (out_ ? 1.0 : 0.15)), mix(0.62, 0.5, peel));
        // The seams between the boards, with a shadow under each lap.
        s.color *= mix(1.0, 0.22, smoothstep(0.13, 0.0, in_)) * (0.9 + 0.2 * in_);
        s.color *= 1.0 - 0.5 * smoothstep(0.55, 0.75, valueNoise(vec2(q.x * 1.8, 1.0)) * smoothstep(0.35, 0.0, q.z));
        if (burn > 0.0) {
            float char_ = burn * smoothstep(0.05, 0.35, q.z - top + 0.42 + 0.30 * fbm(vec2(q.x * 2.2, q.z * 3.0), 4)) * smoothstep(-2.5, -1.0, q.x) * smoothstep(2.0, 0.7, q.x);
            s.color = mix(s.color, vec3(0.010, 0.008, 0.007), clamp(char_ * 1.4, 0.0, 1.0)); s.rough = mix(s.rough, 0.8, char_);
        }
        s.color *= 1.0 - 0.55 * wet; s.rough = mix(s.rough, 0.10, wet * 0.9);
        hit.n = bumped(hit.n, q, 34.0, 0.10 * (1.0 - wet)); hit.n = bumped(hit.n, q * vec3(0.35, 1.0, 1.0), 90.0, 0.05);
    }
    // The red line of dusk and its sky, in the paint and in the wet boards.
    vec3 r = reflect(ray.direction, hit.n);
    float f = fresnel(max(dot(hit.n, -ray.direction), 0.0), 0.04);
    vec3 c = around(s, hit, ray, skyLight(vec3(0.0, 0.2, 0.95), 0.2) * 2.2, skyLight(normalize(vec3(th.n.xy, 0.05)), 0.10) * 1.1 + vec3(0.030, 0.011, 0.005) * dusk, vec3(0.0012)) + skyLight(normalize(vec3(r.xy, abs(r.z) + 0.02)), 0.05) * f * (1.0 - s.rough) * 1.2;
    c += (shade(s, hit, ray, toMoon, PEWTER * 0.6) + s.color * PEWTER * 0.10) * moonOn(th.p.xy);
    c += lamp(s, hit, ray, vec3(boat.xy, 2.0), GOLD * 1.2 * boatLamp, 4.0);
    if (burn > 0.0) {
        // The flames lean over the side and the water throws their light back up.
        vec2 fwd = vec2(cos(boat.z), sin(boat.z)), sid = vec2(-fwd.y, fwd.x);
        float lap = 0.6 + 0.8 * noise(vec3(q.x * 1.6, q.z * 2.0, time * 6.0));
        if (!out_) { float bedGlow = smoothstep(-0.1, 0.35, fbm(vec3(q.x * 2.6, q.y * 3.2, time * 0.35), 4)) * smoothstep(0.45, 0.1, q.z); c += heat(1500.0) * burn * 1.6 * bedGlow * smoothstep(2.2, 1.0, abs(q.x + 0.4)); }
        vec3 side = out_ ? vec3(boat.xy - fwd * (0.6 - 0.3 * q.x) + sid * sign(q.y) * 2.2, 2.9) : vec3(boat.xy - fwd * 0.3, 1.5);
        c += lamp(s, hit, ray, side, heat(1800.0) * (out_ ? 2.6 : 3.2) * burn * flicker * lap, out_ ? 5.5 : 6.0);
        if (out_) {
            float ripple = pow(0.5 + 0.5 * sin(q.x * 7.0 + 3.0 * noise(vec3(q.xz * 2.4, time * 1.6)) + time * 3.0), 3.0) * smoothstep(0.9, 0.0, q.z);
            c += s.color * heat(1650.0) * burn * flicker * (0.16 + 0.55 * ripple) * smoothstep(0.7, -0.15, q.z) * smoothstep(2.9, 0.3, abs(q.x + 0.4));
        }
        // What glows: cracks in the char, under the rim.
        float crack = voronoi(vec3(q.x * 11.0, q.y * 5.0, q.z * 21.0) + 0.5 * noise(q * 9.0)).y;
        float hot = smoothstep(-0.20, -0.02, q.z - top) * smoothstep(-2.2, -0.9, q.x) * smoothstep(1.7, 0.6, q.x) * smoothstep(0.0, 0.35, fbm(vec3(q.x * 2.0, q.z * 3.0, time * 0.25), 4) + 0.12);
        c += heat(1350.0) * burn * hot * (0.50 * smoothstep(0.07, 0.0, crack) * smoothstep(0.35, 0.65, pits) + 1.3 * smoothstep(0.14, 0.02, in_) + 0.05) * step(th.id, 10.5);
    }
    return c;
}
// Fire and smoke. rgb is light, and a is what is left of the light behind.
vec4 fireOf(Ray ray, float far, int steps) {
    if (burn <= 0.0) return vec4(0.0, 0.0, 0.0, 1.0);
    vec3 o = toBoat(ray.origin), d = toBoat(ray.origin + ray.direction) - o;
    vec3 a = (vec3(-7.5, -1.7, 0.15) - o) / d, b = (vec3(1.7, 1.7, 7.0) - o) / d, m = min(a, b), M = max(a, b);
    float t0 = max(max(m.x, m.y), max(m.z, 0.0)), t1 = min(min(min(M.x, M.y), M.z), far);
    if (t0 > t1) return vec4(0.0, 0.0, 0.0, 1.0);
    float dt = (t1 - t0) / float(steps), left = 1.0, at = t0 + dt * random(7);
    vec3 sum = vec3(0.0);
    for (int i = 0; i < steps; i++, at += dt) {
        vec3 p = o + d * at;
        float h = max(p.z - 0.30, 0.0);
        // The wind of the way lays the flames back.
        p.x += 0.40 * h * wind + 0.02 * h * h;
        float r = length(vec2(p.x + 0.30, p.y * 1.9) * vec2(0.60, 0.95));
        float shell = 1.30 - r * (0.80 + 0.12 * h) - h * 0.24 - 3.5 * max(abs(p.y) - mix(0.60 + 0.55 * max(noise(vec3(p.x * 1.6, 2.0, time * 1.8)), 0.0), 1.5, smoothstep(0.1, 1.5, h)), 0.0) - 1.6 * max(-1.5 - (o + d * at).x, 0.0) * smoothstep(1.5, 0.1, h);
        if (shell < -0.75 && h < 1.4 || shell < -2.6) continue;
        // Tongues: the noise is stretched along the way up, and it is pulled apart by a slower one.
        vec3 u = vec3(p.x * 1.15, p.y * 1.3, p.z * 0.50 - time * 2.9);
        vec3 w = vec3(noise(u * 0.9 + 11.0), noise(u * 0.9 + 23.0), 0.0);
        float n = fbm(u * 1.55 + w * 0.8, 5), edge = 1.0 - abs(noise(u * 2.6 + w * 0.8)), fil = edge * edge * edge;
        float body = shell + n * (0.95 + 0.40 * h) - 0.16 * h * edge * edge;
        float f = smoothstep(0.02, 0.20, body), low = smoothstep(1.5, 0.1, h);
        float smoke = smoothstep(0.0, 0.8, 1.15 - r * 0.46 + n * 1.5 - abs(h - 4.0) * 0.16) * smoothstep(1.4, 3.2, h) * smoky;
        // A flame is a thin skin, folded: it is bright where the gas meets the air, and dark inside.
        float k1 = (body - 0.15) / 0.085, k2 = (body - 0.52) / 0.07, skin = exp(-k1 * k1) + 0.50 * exp(-k2 * k2) * (1.0 - 0.6 * low), bed = smoothstep(0.7, 1.4, body) * low;
        float core = smoothstep(0.10, 1.05, shell + 0.75 * n - 0.10 * h);
        vec3 hot = mix(heat(1430.0) * 0.80, mix(heat(1950.0) * 2.6, heat(2700.0) * 9.0, core * core), smoothstep(0.0, 0.75, core));
        sum += left * dt * (hot * (skin * 4.6 + 0.06 * f + core * core * (0.30 + 2.6 * fil * fil) + 0.8 * bed) * burn + smoke * (vec3(0.0035, 0.0028, 0.0026) + heat(1400.0) * 0.30 * smoothstep(5.2, 1.6, h) * (0.15 + 1.5 * max(n + 0.1, 0.0)) * smoothstep(-2.4, -0.2, shell)) * burn);
        left *= exp(-dt * (1.9 * f + 1.1 * skin + 1.5 * core + 0.9 * smoke) * burn);
        if (left < 0.02) break;
    }
    return vec4(sum, left);
}
// The foam of a boat that goes round: how long ago the boat was here.
float foamOf(vec2 p) {
    vec2 q = p - ring.xy;
    float r = length(q), at = atan(q.y, q.x), sum = 0.0;
    if (abs(r - ring.z) > 8.0) return 0.0;
    vec2 m = vec2(at * ring.z * 1.5, r * 3.4) + 0.7 * vec2(noise(p * 0.9), noise(p * 0.9 + 7.0));
    float tex = 0.46 + 0.75 * fbm(m, 5) + 0.30 * smoothstep(0.20, 0.0, voronoi(vec3(m * 1.3, 1.0)).y) - 0.15;
    for (int k = 0; k < 1 + int(laps); k++) {
        float back = mod(ringAt - at, 6.2832) + 6.2832 * float(k), wide = 1.0 + 0.50 * back;
        float e1 = (abs(r - ring.z) - 0.35 * wide) / (0.34 + 0.16 * back), e2 = (r - ring.z) / 0.8, edge = exp(-e1 * e1) + 0.9 * exp(-e2 * e2) * exp(-back * 0.9);
        // Fresh foam is white. Old foam is lace, and then single bubbles.
        float fine = 0.5 * valueNoise(p * 7.0) + 0.5 * valueNoise(p * 19.0), old = 0.16 + 0.13 * back;
        sum += edge * exp(-back * 0.20) * smoothstep(0.0, 0.20, back) * smoothstep(old, old + 0.34, tex - 0.45 * (fine - 0.35));
    }
    return clamp(sum, 0.0, 1.0);
}
// White water where the hull meets the sea, most at the bow.
float washOf(vec3 p, float speed) {
    vec2 q = turn(p.xy - boat.xy, -boat.z);
    if (abs(q.x) > 4.5 || abs(q.y) > 2.6) return 0.0;
    float u = clamp(q.x / 2.9, -1.0, 1.0), w = 0.86 * (1.0 - pow(max(u, 0.0001), 2.2)), off = length(vec2(max(abs(q.x) - 2.75, 0.0), max(abs(q.y) - w, 0.0)));
    vec2 m = vec2(q.x * 1.7 + time * 6.0, q.y * 3.0);
    float curl = 0.34 + 0.9 * fbm(m + 0.6 * vec2(noise(m * 0.9), noise(m * 0.9 + 5.0)), 5), lace = voronoi(vec3(m * 2.6 + 0.5 * noise(m * 2.0), time * 0.8)).y, fine = valueNoise(m * 9.0) * 0.6 + valueNoise(m * 23.0) * 0.4;
    curl += 0.35 * smoothstep(0.16, 0.0, lace) - 0.42 * (fine - 0.25);
    float reach = mix(0.14, 0.95, smoothstep(0.1, 1.0, u)) + 0.4 * smoothstep(-0.6, -1.0, u);
    float k = smoothstep(reach, 0.0, off);
    curl += 0.30 * noise(vec2(q.x * 0.9 + time * 2.0, q.y * 1.2)) - 0.10;
    return clamp(speed * smoothstep(0.70 - 0.56 * k, 1.05 - 0.45 * k, curl) * smoothstep(0.0, 0.25, k), 0.0, 1.0);
}
// The wake of a boat that goes straight.
float veeOf(vec3 p) {
    vec2 q = turn(p.xy - boat.xy, -boat.z);
    float back = -q.x - 1.2;
    if (back < 0.0) return 0.0;
    float y = abs(q.y), wide = 0.75 + 0.26 * back;
    float arm_ = (y - wide) / (0.30 + 0.06 * back), arm = exp(-arm_ * arm_) * exp(-back * 0.07) * smoothstep(0.0, 4.0, back), mid = exp(-y * y / ((0.65 + 0.03 * back) * (0.65 + 0.03 * back))) * exp(-back * 0.035) * smoothstep(0.0, 1.0, back);
    float tex = 0.42 + 0.8 * fbm(vec2(p.xy * 0.9) + 0.3 * noise(p.xy), 4) - 0.35 * valueNoise(p.xy * 4.5);
    return clamp((arm + 0.9 * mid) * smoothstep(0.15, 0.75, tex), 0.0, 1.0);
}
`
