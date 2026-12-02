// Small things at the wire, near: a damper of felt, a tuning pin in a post of oak, and a pencil that writes.
import { handwriting, text, type Vec3 } from 'vizmatic/stage'
import type { Part } from './near'
import { HAND, val, type N } from './world'

/** A damper around the wire. up: how far it has lifted, in meters. */
export const felt = (o: { at: number; up: N }): Part => ({
    uniforms: { feltZ: o.at, feltUp: o.up },
    glsl: `
        float feltMap(vec3 p) {
            vec3 q = p - vec3(POST, feltZ + feltUp);
            float r = length(q.xy), e = abs(q.z) / 0.019, a = atan(q.y, q.x);
            float d = max(r - 0.0118 * (1.0 - 0.10 * e * e) - 0.0005 * noise(vec3(q.xy * 260.0, q.z * 260.0)), abs(q.z) - 0.019);
            d = smax(d, abs(q.z) - 0.0185, 0.004);
            // It was cut, and pressed, and the wire has worn a groove in it.
            d = max(d, -(length(q.xy - vec2(0.0, 0.0)) - 0.0020));
            d = smax(d, -(sdBox(vec3(q.x + 0.012, q.y, q.z), vec3(0.012, 0.0009, 0.03))), 0.001);
            // Each sample sees the fibres at another depth.
            return d - 0.0024 * random(6) * random(6) * random(6) * smoothstep(-0.5, 0.6, noise(vec3(a * 30.0, r * 700.0, q.z * 1500.0)));
        }
        vec3 feltLight(Hit h, vec3 d) {
            vec3 q = h.p - vec3(POST, feltZ + feltUp), n = normalize(vec3(normalize(q.xy), 0.35 * q.z / 0.019) + 0.12 * h.n + 0.12 * vec3(noise(q * 900.0), noise(q * 900.0 + 7.0), noise(q * 900.0 + 13.0)));
            float fiber = 0.5 + 0.5 * noise(vec3(q.xy * 1100.0 + 2.0 * noise(q * 300.0), q.z * 420.0)), rim = pow(1.0 - max(0.0, dot(h.n, -d)), 2.0);
            vec3 t = mix(vec3(0.50, 0.48, 0.44), vec3(0.74, 0.715, 0.665), fiber) * (0.9 + 0.2 * noise(q * 160.0));
            return t * (1.25 * around_(normalize(n + vec3(-0.3, 0.2, 0.5))) + SUNRAY * dim * (1.1 * max(0.0, dot(n, toSun)) + 0.10)) + SUNRAY * dim * 0.55 * rim * smoothstep(-0.5, 0.5, dot(h.n, normalize(vec3(toSun.xy, 0.0)))) + 0.18 * mist(d) * rim;
        }
        `,
    map: `{ vec2 k = p.xy - POST; float far = max(length(k) - 0.016, abs(p.z - feltZ - feltUp) - 0.024); if (far > 0.004) { if (far < m.x) m = vec2(far, 9.0); } else { e = feltMap(p) * 0.7; if (e < m.x) m = vec2(e, 9.0); } }`,
    bound: `{ vec2 w = o.xy - POST; float b = dot(w, d.xy), q = dot(d.xy, d.xy), k = b * b - q * (dot(w, w) - 0.00032); if (k > 0.0) { k = sqrt(k); float f = (-b - k) / q, g = (-b + k) / q, z = o.z + d.z * f; if (abs(z - feltZ - feltUp) < 0.06) { t = min(t, f); end = max(end, g); } } }`,
    light: 'if (h.id > 8.5 && h.id < 9.5) return feltLight(h, d);',
})

/** A post of oak in the water, with a tuning pin that turns by itself. The wire comes down to it. turned: in radians. loose: how far the wire still swings. */
export const peg = (o: { turned: N; loose: N }): Part => ({
    uniforms: { pinTurn: o.turned, loose: o.loose },
    glsl: `
        const vec3 PIN = vec3(0.0, 6.985, 0.062);
        vec2 pegMap(vec3 p) {
            vec3 q = p - vec3(0.0, 7.016, 0.02);
            float grain = noise(vec3(q.x * 180.0, q.y * 180.0, q.z * 9.0)), crack = smoothstep(0.05, 0.0, abs(noise(vec3(q.x * 46.0, q.y * 46.0, q.z * 5.0 + 2.0))));
            float post = sdRoundBox(vec3(q.x + 0.003 * sin(q.z * 20.0), q.y, q.z), vec3(0.021, 0.024, 0.075 - 0.003 * noise(q.xy * 90.0)), 0.005) + 0.0006 * grain + 0.0011 * crack;
            vec3 k = p - PIN;
            post = max(post, -(length(k.xz) - 0.0041));
            vec2 m = vec2(post * 0.8, 10.0);
            vec3 c = k; c.xz = turn(c.xz, -pinTurn);
            float pin = max(length(k.xz) - 0.0037, abs(k.y - 0.004) - 0.022);
            pin = min(pin, sdRoundBox(c - vec3(0.0, -0.0205, 0.0), vec3(0.0027, 0.0075, 0.0027), 0.0006));
            if (pin < m.x) m = vec2(pin, 11.0);
            // Four turns of the wire on the pin, and its straight way up.
            float a = atan(k.z, k.x) / 6.2832, y = k.y + 0.0098 - 0.0028 * (a + floor((k.y + 0.0098) / 0.0028 - a + 0.5));
            float row = floor((k.y + 0.0098) / 0.0028 - a + 0.5);
            float coil = row > -0.5 && row < 3.5 ? length(vec2(length(k.xz) - 0.0050, y)) - 0.00125 : 0.01;
            float sway = loose * sin(k.z * 9.0 + time * 7.0) * smoothstep(0.0, 0.10, k.z) * (0.012 + 0.05 * k.z);
            vec2 up = vec2(k.x - 0.0050 - sway, k.y + 0.0098);
            coil = min(coil, max(length(up) - 0.00125, -k.z));
            if (coil < m.x) m = vec2(coil, 12.0);
            return m;
        }
        vec3 pegLight(Hit h, vec3 d) {
            vec3 q = h.p - vec3(0.0, 7.016, 0.02), n = h.n, r = reflect(d, n);
            float f = fresnel(max(0.0, dot(n, -d)), 0.04);
            if (h.id < 10.5) {
                float g = noise(vec3(q.x * 180.0, q.y * 180.0, q.z * 9.0)), l = noise(vec3(q.x * 500.0, q.y * 500.0, q.z * 24.0)), crack = smoothstep(0.06, 0.0, abs(noise(vec3(q.x * 46.0, q.y * 46.0, q.z * 5.0 + 2.0))));
                float wet = smoothstep(0.020, 0.004, h.p.z + 0.006 * noise(q * 60.0));
                vec3 t = mix(vec3(0.20, 0.185, 0.165), vec3(0.36, 0.34, 0.31), 0.5 + 0.35 * g + 0.25 * l) * (1.0 - 0.75 * crack);
                t = mix(t, vec3(0.075, 0.085, 0.055), smoothstep(0.2, 0.6, fbm(q * vec3(50.0, 50.0, 30.0), 3) + 0.5 * smoothstep(0.03, 0.0, h.p.z)));
                t *= mix(1.0, 0.35, wet);
                return t * (0.95 * around_(normalize(n + vec3(0.0, -0.1, 0.3))) + SUNRAY * 2.0 * dim * max(0.0, dot(n, toSun))) * occlusion(h.p, n, 0.01) + around_(r) * f * mix(0.2, 0.9, wet);
            }
            vec3 m = h.id < 11.5 ? vec3(0.50, 0.49, 0.47) : vec3(0.56, 0.565, 0.57);
            float worn = 0.75 + 0.35 * noise(h.p * vec3(900.0, 300.0, 900.0)), rust = h.id < 11.5 ? smoothstep(0.1, 0.45, fbm(h.p * 420.0, 3)) : 0.0;
            vec3 c = around_(normalize(r + 0.08 * vec3(noise(h.p * 2200.0), noise(h.p * 2200.0 + 3.0), 0.0))) * m * worn + SUNRAY * 6.0 * dim * pow(max(0.0, dot(normalize(r + vec3(0.0, 0.0, 0.1)), toSun)), 40.0);
            c = mix(c, vec3(0.15, 0.07, 0.035) * around_(n) * 1.2, rust * 0.6);
            return c * occlusion(h.p, n, 0.004);
        }
        `,
    map: `{ float far = sdBox(p - vec3(0.004, 7.006, 0.14), vec3(0.06, 0.05, 0.26)); if (far > 0.01) { if (far < m.x) m = vec2(far, 10.0); } else { vec2 k = pegMap(p); if (k.x < m.x) m = k; } }`,
    bound: `{ vec3 q = o - vec3(0.004, 7.006, 0.14), m = 1.0 / d, s = vec3(0.06, 0.05, 0.26), n0 = -m * q - abs(m) * s, n1 = n0 + 2.0 * abs(m) * s; float from = max(max(n0.x, n0.y), n0.z), to = min(min(n1.x, n1.y), n1.z); if (to > max(from, 0.0)) { t = min(t, from); end = max(end, to); } }`,
    light: 'if (h.id > 9.5 && h.id < 12.5) return pegLight(h, d);',
})

/** The way of a hand that writes a word: pieces of lines, and the place of the point. Makes it inside of the film. */
export function hand(word: string, cap: number, at: readonly [number, number]) {
    const n = handwriting(word, { font: HAND, size: 1000 }), box = text(word, { font: HAND, size: 1000 }).bounds()!, k = cap / text('H', { font: HAND, size: 1000 }).bounds()!.height
    const cx = box.x + box.width / 2, cy = box.y + box.height / 2, M = 260
    const place = (p: { x: number; y: number }): [number, number] => [(p.x - cx) * k + at[0], (cy - p.y) * k + at[1]]
    const pieces: [number, number, number, number][] = []
    const upTo: number[] = [0]
    let last = n.tip(0) as { x: number; y: number; down: boolean; lift: number }
    for (let i = 1; i <= M; i++) {
        const p = n.tip(i / M) as typeof last
        if (p.down && last.down) pieces.push([...place(last), ...place(p)])
        upTo.push(pieces.length)
        last = p
    }
    return { pieces, count: (u: number) => upTo[Math.max(0, Math.min(M, Math.floor(u * M)))]!, tip: (u: number) => { const p = n.tip(Math.max(0, Math.min(1, u))) as typeof last, [x, y] = place(p); return { x, y, lift: p.down ? 0 : p.lift * k } }, seconds: n.seconds }
}
/** A pencil whose point is at a place, over the paper by `lift`. */
export const pencil = (o: { tip: (t: number) => Vec3; lift: N }): Part => ({
    uniforms: { penTip: o.tip, penLift: o.lift },
    glsl: `
        vec3 toPencil(vec3 p) { vec3 a = normalize(vec3(0.62, -0.58, 0.53)), x = normalize(cross(a, UP)), y = cross(x, a), q = p - penTip - vec3(0.0, -penLift, 0.0); return vec3(dot(q, x), dot(q, y), dot(q, a)); }
        vec2 pencilMap(vec3 q) {
            float r = length(q.xy), a = atan(q.y, q.x), six = r * cos(mod(a + 0.5236, 1.0472) - 0.5236);
            // A cone that a knife cut, and the paint ends in waves where it does.
            float cone = 0.00045 + max(0.0, q.z) * 0.192;
            float body = max(six - 0.00355, max(0.0, -q.z) * 1.0 - 0.0);
            float d = max(max(six - 0.00355, (r - cone) * 0.96 + 0.00008 * noise(vec3(q.xy * 900.0, q.z * 500.0))), -q.z - 0.0002);
            d = max(d, q.z - 0.15);
            float id = r < 0.00135 && q.z < 0.0068 ? 13.0 : r > cone - 0.0004 && six < 0.0034 - 0.0000 * body ? 14.0 : 15.0;
            return vec2(d, id);
        }
        vec3 pencilLight(Hit h, vec3 d) {
            vec3 q = toPencil(h.p), n = h.n, r = reflect(d, n);
            float f = fresnel(max(0.0, dot(n, -d)), 0.04);
            vec3 sky_ = 0.9 * around_(normalize(n + vec3(0.0, -0.2, 0.3))), sun_ = SUNRAY * 1.8 * dim * max(0.0, dot(n, toSun));
            if (h.id < 13.5) return vec3(0.045, 0.046, 0.05) * (sky_ + sun_) + around_(r) * (0.10 + 0.5 * f) + SUNRAY * 1.5 * dim * pow(max(0.0, dot(r, toSun)), 12.0);
            if (h.id < 14.5) {
                float g = noise(vec3(q.xy * 900.0, q.z * 60.0)), l = noise(vec3(q.xy * 3000.0, q.z * 150.0));
                vec3 c = mix(vec3(0.50, 0.33, 0.20), vec3(0.64, 0.46, 0.30), 0.5 + 0.4 * g + 0.2 * l) * (sky_ + sun_);
                return mix(c, vec3(0.05), 0.5 * smoothstep(0.0095, 0.0060, q.z));
            }
            float chip = smoothstep(0.35, 0.5, noise(vec3(q.xy * 500.0, q.z * 160.0))) * smoothstep(0.03, 0.02, q.z);
            vec3 t = mix(vec3(0.060, 0.062, 0.066), vec3(0.50, 0.34, 0.21), chip);
            return t * (sky_ + sun_) + around_(r) * f * 1.0 + SUNRAY * 3.0 * dim * pow(max(0.0, dot(r, toSun)), 60.0);
        }
        `,
    map: `{ vec3 q = toPencil(p); if (q.z > -0.02 && length(q.xy) < 0.05) { vec2 k = pencilMap(q); k.x *= 0.8; if (k.x < m.x) m = k; } else m.x = min(m.x, 0.02); }`,
    bound: `{ vec3 a = normalize(vec3(0.62, -0.58, 0.53)), c = penTip + a * 0.075, w = o - c; float bb = dot(w, d), k = bb * bb - dot(w, w) + 0.0065; if (k > 0.0) { k = sqrt(k); t = min(t, -bb - k); end = max(end, -bb + k); } }`,
    light: 'if (h.id > 12.5 && h.id < 15.5) return pencilLight(h, d);',
})
void val
