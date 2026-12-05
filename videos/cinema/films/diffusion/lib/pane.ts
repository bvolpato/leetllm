// The fogged glass and the window of the bus, in GLSL. Units are places of the picture (28 to a side): x to the right,
// z up, the glass of our pane at y = 0, the eye at y < 0. The outside is so far away that only the direction counts.
import { H, W } from './model'

export const HW = 22, HH = 18

/** The street in the rain, far out of focus, and what mist is made of. d: a direction, as slopes. */
export const CITY = `
const vec3 PINK = vec3(1.0, 0.045, 0.26), RED = vec3(1.0, 0.022, 0.040), CORAL = vec3(1.0, 0.120, 0.040), PEACH = vec3(1.0, 0.46, 0.27), MAGENTA = vec3(0.80, 0.030, 0.50);
vec2 far(vec2 d) { return vec2((d.x + drive) / 1.6 + 0.5, clamp(d.y + 0.5, 0.004, 0.996)); }
vec3 glow(vec2 d) { return haze(far(d)).rgb * (cityOn + neonOn); }
vec3 city(vec2 d) {
    // Water on the road is never still.
    float wet = smoothstep(-0.10, -0.16, d.y);
    d.x += wet * (0.006 * sin(d.y * 120.0 + time * 2.4) + 0.020 * (nz(vec2(d.x * 22.0, d.y * 70.0 + time * 0.9) / 32.0).r - 0.5));
    return street(far(d)).rgb * (cityOn + neonOn) * (0.88 + 0.24 * nz(d * 0.8 + vec2(time * 0.021, time * 0.017)).r);
}
// Rain on the outside of the glass: xy bends the street, z is the edge of a drop.
// The outside of the glass: xy is the way the skin of the drop leans, z how high it is, 0 to 1.
vec3 rainOn(vec2 p) {
    vec2 uv = p * 0.036 + 3.0;
    float t = time, crowd = smoothstep(0.30, 0.62, nz(uv * 0.035).r);
    vec3 best = vec3(0.0);
    for (int i = 0; i < 3; i++) {
        float s = i == 0 ? 5.2 : i == 1 ? 11.0 : 26.0, share = (i == 0 ? 0.26 : i == 1 ? 0.34 : 0.36) * (0.3 + 0.9 * crowd);
        vec2 q = uv * s, id = floor(q), f = fract(q) - 0.5;
        vec3 n = hash3(vec3(id, float(i) * 3.0 + 3.0));
        if (n.z > share) continue;
        float k = fract(n.z * 23.0);
        vec2 e = f - (n.xy - 0.5) * 0.40;
        e.y *= 0.86 + 0.25 * e.y; e.x *= 1.0 + 0.6 * e.y; e += 0.012 * vec2(sin(e.y * 11.0 + n.x * 9.0), sin(e.x * 9.0 + n.y * 9.0));
        e /= 0.07 + 0.175 * k;
        float d = dot(e, e), up = sqrt(max(0.0, 1.0 - d)) * (0.35 + 0.65 * k) * (i == 0 ? 1.0 : i == 1 ? 0.62 : 0.34);
        if (d < 1.0 && up > best.z) best = vec3(-e, up);
    }
    // Drops that run, and what they leave.
    vec2 w = uv * vec2(1.0, 0.62);
    float col = floor(w.x * 3.2);
    w.y += t * 0.030 * (0.5 + hash(col * 7.7)) + hash(col * 3.1) * 9.0;
    vec2 cell = vec2(3.2, 0.85), gid = floor(w * cell), st = fract(w * cell) - vec2(0.5, 0.0);
    vec3 m = hash3(vec3(gid, 8.0));
    if (m.y > 0.50) {
        float ti = fract(t * 0.09 + m.z), y = 0.5 + 0.42 * (1.0 - 2.0 * ti), dx = st.x - (m.x - 0.5) * 0.6 - 0.05 * sin(uv.y * 7.0 + sin(uv.y * 5.0)) - 0.018 * sin(uv.y * 31.0);
        vec2 e = vec2(dx, (st.y - y) * (st.y > y ? 3.2 : 5.2)) / 0.085;
        float d = dot(e, e);
        if (d < 1.0 && sqrt(1.0 - d) > best.z) best = vec3(-e, sqrt(1.0 - d));
        float above = smoothstep(0.0, 0.05, st.y - y) * (1.0 - st.y), tail = dx / (0.022 * (0.35 + 0.65 * above) * (0.6 + 0.4 * sin(st.y * 47.0 + m.x * 30.0)));
        if (abs(tail) < 1.0) { float up = sqrt(1.0 - tail * tail) * 0.16 * smoothstep(0.0, 0.1, above); if (up > best.z) best = vec3(-tail, 0.0, up); }
        vec2 bead = vec2(dx / 0.040, (fract(st.y * 17.0) - 0.5) * 2.5) + 0.5 * (hash2(vec2(floor(st.y * 17.0), col)) - 0.5);
        float b = dot(bead, bead);
        if (b < 1.0 && hash(gid + floor(st.y * 17.0)) > 0.45) { float up = sqrt(1.0 - b) * 0.45 * smoothstep(0.0, 0.1, above); if (up > best.z) best = vec3(-bead, up); }
    }
    return best;
}
// The street through wet glass.
vec3 streetAt(vec2 p, vec2 d) {
    vec3 r = rainOn(p);
    if (r.z < 0.004) return city(d);
    // A drop holds the street upside down: the dark road at its top, the signs at its foot. Its rim is black on one side and bright on the other.
    float l = length(r.xy);
    vec2 n = r.xy * (0.26 + 1.05 * l * l * l);
    vec3 c = city(vec2(d.x * 0.7 + n.x * 0.34, -0.03 + n.y * 0.26)) * (1.05 - 0.70 * smoothstep(0.55, 1.0, l) * smoothstep(-0.5, 0.6, r.y));
    c += glow(d) * 1.6 * smoothstep(0.6, 0.98, l) * smoothstep(0.2, -0.9, r.y) + vec3(0.30, 0.52, 0.45) * lampBus * 0.5 * smoothstep(0.20, 0.05, length(r.xy - vec2(0.22, -0.50))) * step(0.4, r.z);
    return mix(city(d), c, smoothstep(0.004, 0.10, r.z));
}
// The tubes of the bus in the glass, as a mirror sees them.
vec3 mirror(vec3 p, float rough) {
    vec3 v = normalize(p - eye), r = vec3(v.x, -v.y, v.z);
    float t = (58.0 - p.z) / max(r.z, 0.02);
    vec3 q = p + r * t;
    float near = exp(-pow(abs(q.y + 46.0) / (4.0 + rough * 40.0), 2.0)), dash = smoothstep(0.47, 0.44, abs(fract(q.x / 88.0 + 0.2) - 0.5));
    float f = 0.04 + 0.96 * pow(1.0 - abs(v.y), 5.0);
    return vec3(0.62, 1.0, 0.86) * lampBus * near * mix(dash, 0.9, rough) * f * step(0.0, r.z) * 1.6 / (1.0 + rough * 8.0);
}
float grain(vec2 p) { return nz(p * 0.344).r * 0.45 + nz(p * 0.211).g * 0.35 + nz(p * 0.238).a * 0.20; }
// How old the mist is at a place: where it is old it has run together into drops, and runs down.
float age(vec2 p) { return clamp(0.5 + 1.1 * nz(p * 0.0069 + 0.37).b + 0.25 * smoothstep(0.0, -20.0, p.y), 0.0, 1.0); }
// Mist that is too fine to see as drops: it takes the form of the street away. The tubes light it from above, and it glows where a sign is behind it.
vec3 veil(vec2 p, vec3 soft, float stip) {
    float thick = 0.82 + 0.36 * nz(p * 0.0137).b, fine = 0.50 + 0.95 * stip * thick, up = smoothstep(-30.0, 26.0, p.y + 0.22 * p.x);
    vec2 q = p - puff.xy;
    vec3 tubes = vec3(0.0050, 0.0130, 0.0105) + vec3(0.030, 0.066, 0.053) * up * up * up;
    return (tubes * lampBus * fine + soft * vec3(0.17, 0.26, 0.24) * (0.5 + 0.5 * fine)) * (1.0 + puff.z * exp(-dot(q, q) * 0.006));
}
float opened(float k, vec2 at, float stip) { return smoothstep(0.35, 0.70, k + 0.14 * (nz(at * 0.053).r - 0.5) + 0.10 * (nz(at * 0.034).g - 0.5) + 0.15 * (stip - 0.5) * smoothstep(0.95, 0.40, k) * (1.0 - soften)); }
// Where the edge is steep, as at the line of a finger, it is clean. Where it is not, it is made of drops.
float openedAt(float k, vec2 at, float stip, float steep) { float rough = (1.0 - 0.9 * steep) * (1.0 - soften) * (1.0 - min(1.0, blaze)), w = mix(0.175, 0.10, steep); return smoothstep(0.50 - w, 0.50 + w, k + 0.07 * (nz(at * 0.053).r - 0.5) + 0.17 * (stip - 0.5) * smoothstep(0.95, 0.40, k) * rough); }
`

/** The functions of one pane. The texture has how clear each place is, already smooth. */
export const glass = (X: string) => `
float ink${X}(vec2 at) { return pane${X}((at + vec2(${W / 2}.0, ${H / 2}.0)) / vec2(${W}.0, ${H}.0)); }
// Drops on the inside: xy is the slope at this place, z how much of a drop is there, w how large it is.
vec4 drops${X}(vec2 p, float s, float seed, float share, float old, float edge) {
    vec2 q = floor(p / s), f = p / s - q - 0.5;
    vec3 h = hash3(vec3(q, seed));
    float size = fract(h.z * 17.3);
    vec2 off = (h.xy - 0.5) * (0.62 - 0.40 * size);
    vec2 at = (q + 0.5 + off) * s;
    float k0 = ink${X}(at), band = smoothstep(0.16, 0.38, k0) * smoothstep(0.66, 0.46, k0) * edge * (1.0 - min(1.0, blaze));
    if (h.z > share * (0.25 + 1.1 * old) + band) return vec4(0.0);
    float wet = smoothstep(0.62, 0.16, k0), r = s * (0.13 + 0.26 * size * size + 0.06 * band) * max(sqrt(wet), band * 0.9);
    vec2 e = (f - off) * s / max(r, 1e-4);
    // A drop is not a ball: it hangs, and its edge is caught by the glass.
    e.x *= 1.0 + 0.22 * (h.x - 0.5) + 0.16 * e.y; e.y *= 0.90; e += 0.12 * vec2(sin(e.y * 2.3 + h.x * 20.0), sin(e.x * 2.1 + h.y * 20.0));
    float d = dot(e, e);
    return d < 1.0 ? vec4(e, smoothstep(1.0, 0.72, d), r) : vec4(0.0);
}
// The light that comes through this pane at the place p: behind is the light behind it, soft is that light with no form.
vec3 through${X}(vec2 p, vec2 d, vec3 behind, vec3 soft, float dry) {
    float k = ink${X}(p), stip = grain(p), old = age(p);
    vec2 slope = vec2(ink${X}(p + vec2(0.3, 0.0)) - ink${X}(p - vec2(0.3, 0.0)), ink${X}(p + vec2(0.0, 0.3)) - ink${X}(p - vec2(0.0, 0.3))) / 0.6;
    float steep = smoothstep(0.12, 0.42, length(slope)), open = max(openedAt(k, p, stip, steep), dry);
    vec3 v = veil(p, soft, stip), c = mix(v, behind, open);
    if (soften > 0.95) return c;
    float clear_ = 1.0 - soften;
    c += mirror(vec3(p.x, 0.0, p.y), 0.02) * open * clear_ + mirror(vec3(p.x, 0.0, p.y), 0.5) * (1.0 - open) * clear_ * (0.6 + 0.8 * stip);
    // The water that a finger pushed aside stands at the edge of its line as a lip: lit from above, dark where it meets the glass.
    float lip = smoothstep(0.26, 0.40, k) * smoothstep(0.60, 0.46, k) * steep * (1.0 - dry * (1.0 - rimKeep)) * clear_ * (1.0 - min(0.9, blaze * 1.2));
    if (lip > 0.01) {
        vec2 n = normalize(slope + 1e-4);
        float uneven = 0.50 + 0.9 * nz(p * 0.062).r, up = dot(n, vec2(-0.30, -0.95));
        c *= 1.0 - 0.50 * smoothstep(0.50, 0.60, k + 0.06 * (stip - 0.5)) * smoothstep(0.74, 0.60, k) * lip * 2.0 * steep;
        c = mix(c, v * 0.55 + (vec3(0.085, 0.165, 0.140) * lampBus * max(0.0, up) + glow(d + n * 0.12) * (0.6 + 2.6 * max(0.0, -up))) * uneven, lip * 0.75);
        c += vec3(0.22, 0.40, 0.34) * lampBus * pow(max(0.0, up), 8.0) * lip * smoothstep(0.75, 1.25, uneven) * 0.55;
    }
    if (dry > 0.98) return c;
    vec4 b = drops${X}(p, 1.15, 3.0, 0.20, old * old, 0.0);
    if (b.z < 0.02) b = drops${X}(p + 5.1, 0.52, 4.0, 0.42, old, 0.75);
    if (b.z < 0.02) b = drops${X}(p + 7.3 + 0.8 * nz(p * 0.022).r, 0.25, 9.0, 0.62, 0.35 + 0.65 * old, 0.6);
    if (b.z > 0.02) {
        // A drop is a lens: the street is in it upside down, its rim is dark, and the tubes of the bus are on its skin.
        vec2 n = b.xy;
        float r = dot(n, n), big = smoothstep(0.10, 0.34, b.w);
        vec3 in_ = mix(v * (0.35 + 0.45 * smoothstep(0.3, -0.9, n.y)), glow(d * 0.5 + vec2(0.0, 0.08) - n * vec2(0.30, 0.26)) * 1.0 / (1.0 + neonOn) + v * 0.30, 0.12 + 0.36 * big);
        in_ *= 1.0 - 0.72 * smoothstep(0.40, 1.0, r) * smoothstep(-0.75, 0.6, n.y);
        in_ += vec3(0.34, 0.60, 0.52) * lampBus * smoothstep(0.15, 0.03, length(n * vec2(0.55, 1.0) - vec2(-0.12, 0.56))) * (0.35 + 0.65 * big);
        in_ += (vec3(0.045, 0.095, 0.080) * lampBus + glow(d) * 0.55 / (1.0 + neonOn)) * smoothstep(0.50, 0.95, r) * smoothstep(0.1, -0.9, n.y) * 0.9;
        c = mix(c, in_, b.z * mix(0.55, 0.93, big) * (1.0 - dry) * clear_);
    }
    return c;
}`
/** A pane with mist and nothing on it. */
export const PLAIN = 'float paneN(vec2 uv) { return 0.02; }' + glass('N') + `
// Old mist of a pane that nobody tends: drops that ran down have left clear ways.
float runs(vec2 p) {
    float w = 0.0;
    for (int i = 0; i < 2; i++) {
        float s = i == 0 ? 5.3 : 3.1, col = floor(p.x / s), h = hash(col * 3.7 + float(i) * 31.0), top = mix(-14.0, 22.0, hash(col * 9.1 + float(i) * 7.0)), end = top - mix(9.0, 44.0, hash(col * 5.3));
        if (h > 0.15) continue;
        float x = (fract(p.x / s) - 0.5) * s - (h - 0.075) * s * 3.6 - 0.35 * sin(p.y * 0.35 + h * 40.0) - 0.16 * sin(p.y * 1.3 + h * 9.0), width = mix(0.10, 0.24, fract(h * 13.0)) * (0.65 + 0.5 * smoothstep(top, end, p.y));
        w = max(w, smoothstep(width, width * 0.45, abs(x)) * smoothstep(top + 0.4, top - 1.2, p.y) * smoothstep(end - 0.2, end + 0.5, p.y));
    }
    return w;
}
`
/** The wall of the bus with the window in it: two panes in one frame, and the roll sign over our pane. */
export const WALL = `
vec2 wayOut(vec2 p, vec2 b, float r) { vec2 e = vec2(0.03, 0.0); return normalize(vec2(sdRoundBox(p + e.xy, b, r) - sdRoundBox(p - e.xy, b, r), sdRoundBox(p + e.yx, b, r) - sdRoundBox(p - e.yx, b, r)) + 1e-5); }
// A hard thing in the light of the tubes over the aisle, with the street at its edges, and the tubes in its polish.
vec3 hard(vec3 p, vec3 n, vec3 color, float rough) {
    vec3 v = normalize(eye - p), l1 = normalize(vec3(-34.0, -52.0, 66.0) - p), l2 = normalize(vec3(60.0, -52.0, 66.0) - p), r = reflect(-v, n);
    float k = 0.62 * max(0.0, dot(n, l1)) + 0.38 * max(0.0, dot(n, l2));
    float line = exp(-pow(abs(r.y * 66.0 + 46.0 * r.z) / (6.0 + rough * 70.0), 2.0)) * smoothstep(0.0, 0.3, r.z);
    vec3 c = color * (0.035 + k) * vec3(0.27, 0.43, 0.375) * lampBus + vec3(0.55, 0.90, 0.78) * lampBus * line * mix(0.55, 0.045, rough);
    return c + vec3(0.62, 0.02, 0.05) * smoothstep(0.1, 0.95, r.y) * (0.07 * cityOn + 0.14 * neonOn) * (1.0 - rough);
}
// The edge of a flat part whose distance is d: it is round over the last bit.
vec3 rim(float d, vec2 out_, float wide) { float k = clamp(1.0 + d / wide, 0.0, 1.0); return normalize(vec3(out_.x * k, -sqrt(max(0.03, 1.0 - k * k)), out_.y * k)); }
// The aluminium rail at the side of a pane, with the marks of hands and years.
vec3 rail(vec3 p, vec3 n) {
    float brushed = 0.80 + 0.16 * noise(vec2(p.x * 13.0, p.z * 0.25)) + 0.10 * noise(vec2(p.x * 2.4, p.z * 0.06 + 4.0)), dull = fbm(vec2(p.x * 1.5, p.z * 0.22), 3), nick = smoothstep(0.56, 0.66, noise(vec2(p.x * 3.0, p.z * 0.9 + 7.0)));
    n = normalize(n + vec3(0.05 * noise(vec2(p.x * 8.0, p.z * 1.1)), 0.0, 0.03 * noise(vec2(p.x * 2.0, p.z * 4.0))));
    return hard(p, n, vec3(0.30, 0.31, 0.30) * brushed * (1.0 + 0.4 * dull) * (1.0 - 0.45 * nick), 0.26 + 0.3 * clamp(dull + 0.3, 0.0, 1.0)) * (0.25 + 0.75 * smoothstep(-26.0, 22.0, p.z));
}
float roll(vec2 p) {
    float w = 1e3;
    for (int i = 1; i < 4; i++) { float at = float(i) - signAt; if (abs(at) > 1.2) continue; vec2 q = p + vec2(0.0, at * 7.2); w = min(w, i == 1 ? wordCat(q) : i == 2 ? wordFlower(q) : wordFish(q)); }
    return w;
}
vec3 meet(Ray ray, float y) { return ray.origin + ray.direction * ((y - ray.origin.y) / ray.direction.y); }
// What it sees behind the glass: one lamp for each place, as bright as its guess.
vec3 lamps(vec2 p) {
    vec3 c = vec3(0.0);
    vec2 g = floor(p + 14.0);
    for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
        vec2 q = g + vec2(float(x), float(y));
        if (q.x < 0.0 || q.y < 0.0 || q.x > 27.0 || q.y > 27.0) continue;
        float k = max(0.0, texelFetch(guess, ivec2(q), 0).r - 0.04);
        k = k * sqrt(k);
        vec3 h = hash3(vec3(q, 17.0));
        float r = lampR * (0.9 + 0.2 * h.z), e = length(p + 14.0 - q - 0.5 - 0.62 * (h.xy - 0.5)) / r, hue = fract(h.z * 7.0);
        vec3 col = hue < 0.40 ? RED : hue < 0.66 ? CORAL : hue < 0.84 ? PINK : PEACH;
        c += col * k * (0.45 + 1.1 * h.x * h.x) * smoothstep(1.0, 0.88, e) * (0.62 + 0.32 * smoothstep(0.35, 0.97, e) + 0.035 * sin(e * 30.0)) * (0.92 + 0.08 * sin(time * 3.0 + h.z * 40.0));
    }
    return c;
}
vec3 paneLight(vec3 a, vec3 b, vec2 d) {
    vec3 soft = haze(far(d)).rgb * min(1.0, cityOn) * 0.8, back = vec3(0.0);
    // Our pane, with its own rail. Beside it, a fixed pane with old mist. Then the other pane, nearer, beside ours or in front of it.
    vec2 e = abs(a.xz) - vec2(${HW}.0, ${HH}.6), q = b.xz - vec2(shift, 0.0);
    if (turnB > 0.001) { float ct = cos(turnB); q.x /= (ct < 0.0 ? -1.0 : 1.0) * max(abs(ct), 0.02); q.y *= 1.0 + 0.004 * q.x * sin(turnB); }
    vec2 f = abs(q) - vec2(${HW}.0, ${HH}.6);
    bool ours = max(e.x, e.y) < 0.0, other = shift < 90.0 && max(f.x, f.y) < 0.0;
    float kB = other ? inkB(q) : 1.0;
    // What nobody can see is not made.
    bool seen_ = !other || kB > 0.18 || leak > 0.001;
    if (other && f.x > -1.1) seen_ = false;
    if (ours && seen_) {
        float fd = length((a.xz - fog.xy) * vec2(0.9, 1.0)) + 2.5 * noise(a.xz * 0.12) + 0.8 * noise(a.xz * 0.5), dry = fog.z > 90.0 ? 0.0 : smoothstep(fog.z - fog.w, fog.z, fd);
        if (see < 0.999 && (inkA(a.xz) > 0.18 || dry > 0.0)) back = streetAt(a.xz, d);
        if (see > 0.001) back = mix(back, soft * 0.12 + vec3(0.010, 0.021, 0.018) * lampBus, see * 0.95);
        back = throughA(a.xz, d, back, soft, dry);
        if (see > 0.001) back = back * (1.0 - 0.55 * see) + lamps(a.xz * lampScale) * see * 0.95;
        if (e.x > -0.9) back = rail(a, rim(e.x, vec2(sign(a.x), 0.0), 0.9));
    } else if (!ours && (!other || f.x > -1.0)) {
        float run = runs(a.xz) * 0.9;
        back = throughN(a.xz, d, run > 0.0 ? streetAt(a.xz, d) * 0.6 : back, soft, run);
        float r_ = e.x - 0.9;
        if (r_ < 0.0) back = rail(a, rim(-abs(r_ + 0.45), vec2(sign(a.x) * sign(r_ + 0.45), 0.0), 0.45));
    } else if (!ours && other) back = streetAt(a.xz, d);
    if (ours || other) soft *= ours ? 0.4 : 1.0;
    if (blaze > 0.0) back /= 1.0 + 5.0 * min(1.0, blaze) * max(0.0, luma(back) - 0.13);
    if (other) {
        float ourLine = rest > 0.001 && max(e.x, e.y) < -0.9 ? smoothstep(0.40, 0.60, inkA(a.xz)) : 0.0, theirs = smoothstep(0.40, 0.60, kB);
        back = throughB(q, d, back, soft, 0.0);
        // Where our line has no partner, it stays dull, in the green of the tubes. Their line alone keeps its thin edge of water.
        if (rest > 0.001) {
            vec3 closed = veil(q, soft, grain(q));
            float one = ourLine * (1.0 - theirs);
            back = mix(back, closed, rest * one);
            back = mix(back, vec3(0.052, 0.115, 0.094) * lampBus * (0.75 + 0.5 * grain(a.xz)) * alone, rest * one * 0.92);
        }
        // A little of our line shines through the mist of the other pane.
        if (leak > 0.001 && max(e.x, e.y) < -0.9) back += opened(inkA(a.xz), a.xz, grain(a.xz)) * (1.0 - opened(kB, q, grain(q))) * city(d) * leak;
        if (f.x > -1.1) back = rail(b, rim(min(f.x, -1.1 - f.x), vec2(sign(q.x) * (f.x > -0.55 ? 1.0 : -1.0), 0.0), 0.55));
        // Its handle.
        vec2 hq = q - vec2(-${HW}.0 + 2.8, -6.0);
        float grip = sdRoundBox(hq, vec2(0.65, 3.6), 0.65);
        if (grip < 0.0) back = hard(b, rim(grip, wayOut(hq, vec2(0.65, 3.6), 0.65), 0.65), vec3(0.03), 0.62);
        else if (grip < 0.8) back *= 0.45 + 0.55 * smoothstep(0.0, 0.8, grip);
    }
    return back;
}
// A screw head: its light, and in w if it is there.
vec4 screw(vec3 p, vec2 at, float r) {
    vec2 e = (p.xz - at) / r;
    float d = length(e);
    if (d > 1.25) return vec4(0.0);
    if (d > 1.0) return vec4(0.0, 0.0, 0.0, 0.7 * (1.25 - d) / 0.25);
    float an = hash(at) * 3.14, slot = smoothstep(0.16, 0.10, abs(dot(e, vec2(cos(an), sin(an))))) * step(d, 0.8);
    return vec4(hard(p, normalize(vec3(e.x * 0.7, -1.0, e.y * 0.7)), vec3(0.30) * (0.7 + 0.5 * noise(at * 3.0)), 0.35) * (1.0 - 0.85 * slot), 1.0);
}
vec3 panel(vec3 w, vec2 at, float rubber) {
    // Painted sheet metal: seams with screws, chips down to the primer, the grey of wiping cloths, water that came in, and dust.
    float seam = smoothstep(0.0, 1.0, rubber), sx = fract((at.x + 8.0) / 66.0) * 66.0 - 33.0, joint = abs(sx);
    float worn = fbm(w.xz * 0.16, 4), fine = noise(w.xz * 5.0), dirt = smoothstep(0.05, 0.55, fbm(vec2(w.x * 0.55, w.z * 0.045) + 5.0, 4)), peel_ = noise(w.xz * 0.9) + 0.6 * noise(w.xz * 2.7) + 0.35 * smoothstep(1.6, 0.2, min(joint, rubber * 1.3));
    float chip = smoothstep(0.78, 0.82, peel_), under = smoothstep(0.70, 0.78, peel_) - chip;
    vec2 sc = turn(w.xz, 0.5);
    float scratch = smoothstep(0.035, 0.0, abs(fract(sc.y * 0.23 + 0.01 * sc.x) - 0.5)) * smoothstep(0.25, 0.6, noise(vec2(sc.x * 0.10, floor(sc.y * 0.23)) + 3.0));
    vec3 paint = vec3(0.150, 0.190, 0.172) * (0.92 + 0.22 * worn + 0.05 * fine) * (1.0 - 0.42 * dirt) * mix(0.16, 1.0, seam);
    vec3 col = mix(mix(paint, vec3(0.055, 0.050, 0.046), chip), vec3(0.22, 0.235, 0.22), under * 0.7 + scratch * 0.35);
    vec2 bend = 0.020 * vec2(noise(w.xz * 0.11), noise(w.xz * 0.11 + 9.0)) + 0.012 * vec2(noise(w.xz * 3.1), noise(w.xz * 3.1 + 5.0));
    bend.x += sign(sx) * 0.5 * smoothstep(0.55, 0.15, joint);
    vec3 n = normalize(vec3(bend.x, -1.0, bend.y));
    vec3 c = hard(w, n, col, mix(0.48, 0.85, dirt)) * (1.0 - 0.8 * smoothstep(0.16, 0.05, joint));
    // Slots for the warm air, over the window.
    float sl = at.y - ${HH}.0 - 3.4, sxx = fract(at.x / 2.1) - 0.5, slot = sdRoundBox(vec2(sxx * 2.1, sl), vec2(0.62, 0.30), 0.28);
    if (abs(sl) < 1.0 && abs(sx) > 4.0) c = mix(c, vec3(0.0015, 0.002, 0.002) + c * 0.25 * smoothstep(-0.05, 0.12, sl), smoothstep(0.05, -0.05, slot));
    // Screws along the seam.
    float zq = floor((w.z + 3.0) / 6.5) * 6.5 - 3.0 + 3.25;
    if (joint < 4.0) { vec4 s = screw(w, vec2(w.x - sx + sign(sx) * 2.2, zq), 0.62); c = mix(c, s.rgb, s.w); }
    return c;
}
vec3 wall(Ray ray) {
    vec3 w = meet(ray, -2.0), a = meet(ray, 0.0), b = meet(ray, -0.8), g = meet(ray, -3.2);
    vec2 mid = vec2((wide - wideL) * 0.5, 0.0), half_ = vec2(${HW}.2 + (wide + wideL) * 0.5, ${HH}.0);
    float hole = sdRoundBox(w.xz - mid, half_, 2.6);
    vec3 c;
    vec2 sq = g.xz - vec2(0.0, signZ);
    float box = sdRoundBox(sq, vec2(17.0, 4.4), 0.8), glass_ = sdRoundBox(sq, vec2(15.4, 3.2), 0.3);
    if (box < 0.0) {
        float wear = fbm(sq * 0.5 + 2.0, 3);
        c = hard(g, normalize(rim(box, wayOut(sq, vec2(17.0, 4.4), 0.8), 0.6) + vec3(0.02 * noise(sq * 4.0), 0.0, 0.02 * noise(sq * 4.0 + 3.0))), vec3(0.052) * (1.0 + wear) + vec3(0.12) * smoothstep(0.86, 1.0, 1.0 + box / 0.5) * smoothstep(0.1, 0.4, wear + 0.2), 0.36 + 0.3 * wear);
        vec4 s = screw(g, sign(sq) * vec2(16.2, 3.75), 0.42);
        c = mix(c, s.rgb, s.w);
        if (glass_ < 0.0) {
            // A printed cloth on rollers, with two lamps behind it, under glass with dust on it.
            float sway = 0.10 * sin(sq.x * 0.22 + time * 0.7), word = roll(sq + vec2(0.0, sway * 0.6)), weave = 0.90 + 0.10 * noise(vec2(sq.x * 14.0, sq.y * 2.0)) + 0.08 * noise(vec2(sq.x * 2.0, sq.y * 14.0)), fold = 0.85 + 0.2 * noise(vec2(sq.x * 0.35, sq.y * 0.12 + 2.0));
            vec2 l1 = sq - vec2(-8.5, 0.6), l2 = sq - vec2(8.0, -0.4);
            float lampsIn = 0.30 + 0.85 * exp(-dot(l1 * vec2(0.13, 0.30), l1 * vec2(0.13, 0.30))) + 0.75 * exp(-dot(l2 * vec2(0.13, 0.30), l2 * vec2(0.13, 0.30)));
            vec3 cloth = vec3(0.0055, 0.0080, 0.0074) * weave * (0.5 + lampsIn) + vec3(0.010, 0.011, 0.009) * lampsIn * signOn * smoothstep(0.35, 0.65, noise(sq * 1.6)) * 0.4;
            c = mix(cloth, vec3(1.02, 0.96, 0.80) * lampsIn * weave * fold * signOn * 0.95, smoothstep(0.045, -0.035, word)) + vec3(0.040, 0.040, 0.034) * exp(-max(word, 0.0) * 1.5) * lampsIn * signOn;
            float dust = smoothstep(0.1, 0.6, fbm(sq * vec2(0.4, 0.9) + 8.0, 4)) * smoothstep(1.2, -3.2, sq.y);
            c += vec3(0.011, 0.018, 0.0155) * lampBus * (0.35 + 1.3 * dust) + mirror(vec3(g.x, 0.0, g.z), 0.04) * 0.5;
            c *= 0.30 + 0.70 * smoothstep(0.0, -0.9, glass_ + 0.25 * step(0.0, sq.y));
        }
        return c;
    }
    if (hole > 0.0) {
        float rubber = hole - 1.5;
        vec2 o = wayOut(w.xz - mid, half_, 2.6);
        if (rubber < 0.0) {
            // Rubber: two lips, chalky with age, wet where the mist runs down.
            float dusty = fbm(w.xz * 0.8, 3);
            return hard(w, normalize(rim(-abs(hole - 0.75), o * sign(hole - 0.75), 0.75) + vec3(0.06 * noise(w.xz * 2.0), 0.0, 0.06 * noise(w.xz * 2.0 + 3.0))), vec3(0.013) + vec3(0.022, 0.026, 0.024) * max(0.0, dusty + 0.1), 0.40 + 0.35 * clamp(dusty + 0.4, 0.0, 1.0));
        }
        c = panel(w, w.xz, rubber);
        c *= (1.0 - 0.80 * smoothstep(-8.0, -52.0, w.z)) * 0.72;
        // The shadow of the sign, and its light.
        float sh = sdRoundBox(w.xz - vec2(0.8, signZ - 1.6), vec2(17.0, 4.4), 0.8);
        c *= 0.35 + 0.65 * smoothstep(-0.2, 2.6, sh);
        vec2 s2 = vec2(max(abs(w.x) - 14.0, 0.0), w.z - signZ);
        return c + vec3(0.15, 0.15, 0.13) * signOn * exp(-dot(s2, s2) * 0.016) * 0.10 + glow(vec2(0.0)) * exp(-rubber * 0.16) * 0.10;
    }
    vec3 dir = a - eye;
    c = paneLight(a, b, dir.xz / dir.y - cityAt);
    c = c * (0.35 + 0.65 * smoothstep(0.0, -2.6, hole)) ;
    // The foil of a new pane, and where it rolls up.
    float s = dot(a.xz, vec2(0.93, 0.36)) - peel;
    if (s > 0.0 && peel < 90.0 && abs(a.x) < 21.8) {
        float wrinkle = fbm(a.xz * vec2(0.16, 0.5), 3), stripe = smoothstep(0.02, -0.02, abs(fract(dot(a.xz, vec2(0.09, -0.09))) - 0.5) - 0.03);
        c = c * 0.55 + vec3(0.024, 0.042, 0.037) * lampBus * (1.0 + 0.8 * wrinkle + 0.5 * stripe) + vec3(0.25, 0.45, 0.38) * lampBus * pow(max(0.0, 0.5 + wrinkle), 9.0) * 0.5;
        float u = s / 3.4 - 1.0;
        if (u < 1.0) {
            vec3 n = normalize(vec3(-u * 0.93, -sqrt(max(0.02, 1.0 - u * u)), -u * 0.36)), r = reflect(normalize(a - eye), n);
            c = mix(c * 0.6, vec3(0.05, 0.085, 0.075) * lampBus * (0.4 + max(0.0, n.x * -0.3 + n.z * 0.8 - n.y * 0.3)) + vec3(0.8, 1.3, 1.15) * lampBus * smoothstep(0.80, 0.99, dot(r, normalize(vec3(-0.25, -0.6, 0.75)))) + city(vec2(r.x, -r.z) * 0.3) * 0.25, 0.86);
        }
        c *= 1.0 - 0.5 * exp(-max(u - 1.0, 0.0) * 1.6) * step(1.0, u);
    }
    return c;
}
// Things of the bus between the eye and the wall: a pole of steel and the back of a seat. They are out of focus, so their edges are
// soft by the width of the lens (in w of each: pole x, y, radius; seat x, y, z). xyz is light with its cover multiplied in.
vec4 front(Ray ray_) {
    vec4 sum = vec4(0.0);
    Ray ray = Ray(eye, normalize(meet(ray_, 0.0) - eye));
    if (pole.w > 0.0) {
        vec2 o = pole.xy - ray.origin.xy, u = normalize(ray.direction.xy);
        float h = (o.x * u.y - o.y * u.x), t = dot(o, u) / length(ray.direction.xy), k = smoothstep(pole.z + pole.w, pole.z - pole.w, abs(h));
        if (k > 0.0) {
            float s = clamp(-h / (pole.z + pole.w * 0.6), -1.0, 1.0), z = ray.origin.z + ray.direction.z * t;
            vec3 side = vec3(u.y, -u.x, 0.0), n = normalize(side * s - vec3(u, 0.0) * sqrt(max(0.02, 1.0 - s * s))), r = reflect(vec3(u, 0.0), n);
            vec3 c = vec3(0.008, 0.014, 0.012) * lampBus + vec3(0.13, 0.23, 0.195) * lampBus * (0.9 * exp(-(s + 0.42) * (s + 0.42) * 22.0) + 0.35 * exp(-(s - 0.55) * (s - 0.55) * 40.0) + 0.10) * (0.75 + 0.35 * nz(vec2(0.3, z * 0.012)).r);
            c += (PINK * 0.07 + CORAL * 0.06) * cityOn * smoothstep(0.70, 1.0, abs(s)) * (0.45 + 0.8 * nz(vec2(0.7 + 0.1 * sign(s), z * 0.009)).r);
            sum = vec4(c, 1.0) * k;
        }
    }
    if (seat.w > 0.0) {
        vec3 p = meet(ray, seat.y);
        vec2 q = p.xz - seat.xz;
        float d = smin(sdRoundBox(q + vec2(0.0, 36.0), vec2(16.0, 30.0), 7.0), sdRoundBox(q + vec2(0.0, 10.0), vec2(9.5, 10.0), 5.0), 4.0), k = smoothstep(seat.w, -seat.w, d);
        if (k > 0.0) {
            float top = exp(-max(0.0, -d) * 0.45), weave = 0.75 + 0.35 * step(0.5, fract(q.y * 0.13 + 0.22 * sin(q.x * 0.6))) + 0.3 * (nz(q * 0.2).g - 0.5);
            vec2 o = q.y > -8.0 ? wayOut(q + vec2(0.0, 10.0), vec2(9.5, 10.0), 5.0) : wayOut(q + vec2(0.0, 36.0), vec2(16.0, 30.0), 7.0);
            vec3 c = vec3(0.0055, 0.0090, 0.0088) * weave * lampBus + (vec3(0.034, 0.066, 0.055) * lampBus * (0.25 + 0.75 * smoothstep(-0.2, 1.0, o.y)) + PINK * 0.020 + CORAL * 0.016) * top * weave;
            sum = vec4(mix(sum.rgb, c, k), mix(sum.a, 1.0, k));
        }
    }
    return sum;
}
// Light in the wet air of the bus, from the places where both panes are clear. at: a place on our pane.
float both(vec2 p) { return min(inkA(p), shift < 90.0 ? inkB(p - vec2(shift, 0.0)) : 1.0); }
vec3 beams(vec2 at, float jitter) {
    if (blaze < 0.002) return vec3(0.0);
    float sum = 0.0, near = 0.0;
    vec2 from = vec2(0.5, 1.5);
    for (int i = 0; i < 12; i++) {
        float u = (float(i) + jitter) / 12.0;
        sum += smoothstep(0.30, 0.95, both(mix(at, from, u * 0.70))) * (1.0 - u);
    }
    // The mist around the line is lit by it, inside and outside.
    for (int i = 0; i < 8; i++) { float an = float(i) * 2.4 + jitter * 6.28, r = 0.5 + 4.2 * sqrt((float(i) + 0.5) / 8.0); near += smoothstep(0.35, 0.9, both(at + r * vec2(cos(an), sin(an)))) * exp(-r * 0.42); }
    float hot = smoothstep(0.50, 1.02, both(at)), dust = 0.85 + 0.5 * nz(at * 0.012 + vec2(0.0, -time * 0.008)).b, g = grain(at);
    vec3 side = vec3(0.30, 0.022, 0.045) + PINK * 0.16 * smoothstep(4.0, -16.0, at.x) + CORAL * 0.13 * smoothstep(-6.0, 14.0, at.x);
    return side * dust * sum / 12.0 * blaze * 1.15 + side * near * blaze * 0.21 * (0.55 + 0.9 * g) + vec3(1.0, 0.40, 0.34) * hot * hot * blaze * 0.52;
}`
