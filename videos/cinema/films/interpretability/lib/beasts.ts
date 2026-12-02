// A wet retriever in the fog, and a small wading bird. Each is a photograph that was cut out and stands in the world: the fog lights it from behind.
// The credits are in sources.md and in the README.
import { image, picture, type Vec3 } from 'vizmatic/stage'
import type { Thing } from './field'
import { val, type T } from './world'

interface Cut { name: string; file: string; px: readonly [number, number]; /** Where the water meets it, from the top, as a part of its height. */ foot: number; warp: string; /** How dark the photograph is here. */ dark: number; wet: number; warm?: string; /** Statements that change the color `a` of the place u, after the warp. */ over?: string; /** The unit of the warp, in widths of the picture. */ unit?: number; /** The breath: a place of the warp. */ breath?: readonly [number, number]; /** How far to the sides it can move, in widths. */ room?: number }
export interface Stand { at: Vec3; /** Its width, and 1 for a thing that looks to the left. */ wide: number; flip?: number; a?: number; b?: number; c?: number; seen?: number; /** When something starts: the shake. */ born?: number }
function cut(k: Cut, p: T<Stand>): Thing & { texture: Record<string, unknown> } {
    const of = <X,>(f: (p: Stand) => X) => (t: number) => f(val(p, t)), n = k.name, ratio = k.px[1] / k.px[0]
    return {
        name: `${n}_`,
        uniforms: { [`${n}At`]: of((q) => [...q.at, q.wide] as [number, number, number, number]), [`${n}How`]: of((q) => [q.a ?? 0, q.b ?? 0, q.c ?? 0, q.flip ?? 0] as [number, number, number, number]), [`${n}Seen`]: of((q) => q.seen ?? 1), [`${n}Born`]: of((q) => q.born ?? 1e6) },
        texture: { [`${n}Pic`]: picture(image(new URL(`../assets/photo/${k.file}`, import.meta.url).pathname, { width: 1000, height: 1000 * ratio }), { width: 1, texels: Math.max(...k.px) }) },
        glsl: `
        float ${n}Lod = 0.0;
        vec4 ${n}At_(vec2 u) {
            vec4 how = ${n}How;
            u /= ${(k.unit ?? 1).toFixed(4)};
            ${k.warp}
            vec2 pq = (u * ${(k.unit ?? 1).toFixed(4)} - ${n}PicBox.xy) / ${n}PicBox.zw;
            bool beside = any(lessThan(pq, vec2(0.0))) || any(greaterThan(pq, vec2(1.0)));
            // With no derivatives, so that an edge of another thing leaves no line on it.
            vec4 a = textureLod(${n}Pic, vec2(pq.x, 1.0 - pq.y), ${n}Lod) * (beside ? 0.0 : 1.0) + 0.0 * ${n}Pic(vec2(9.0));
            ${k.over ?? ''}
            return a;
        }
        float ${n}_(vec3 o, vec3 d, float tmax, bool mirror, out vec3 c) {
            c = vec3(0.0);
            if (${n}Seen < 0.5 || abs(d.y) < 1e-4) return -1.0;
            float t = (${n}At.y - o.y) / d.y;
            if (t < (mirror ? 0.002 : 0.05) || t > tmax) return -1.0;
            vec3 p = o + d * t - ${n}At.xyz;
            if (p.z < -0.02) return -1.0;
            vec2 u = vec2(p.x / ${n}At.w, p.z / ${n}At.w + ${(ratio * (0.5 - k.foot)).toFixed(4)});
            if (${n}How.w > 0.5) u.x = -u.x;
            if (abs(u.x) > ${(k.room ?? 0.485).toFixed(3)} || abs(u.y) > ${(ratio / 2 - 0.012).toFixed(4)}) return -1.0;
            ${n}Lod = max(0.0, log2(footprint(t) * ${k.px[0].toFixed(1)} / ${n}At.w));
            vec4 a = ${n}At_(u);
            // Fur and feathers end in the light, a sample at a time.
            if (a.a < 0.06 + 0.88 * random(5)) {
                ${k.breath ? `// Its breath hangs in the cold air.
                for (int i = 0; i < 2; i++) {
                    float age = fract(time * 0.62 + 0.5 * float(i)) * 1.6; vec2 b = (u - vec2(${k.breath[0].toFixed(3)}, ${k.breath[1].toFixed(3)}) + vec2(0.10 * age + 0.015, -0.022 * age * age)) / (0.018 + 0.075 * age);
                    float puff = exp(-dot(b, b)) * exp(-2.1 * age) * smoothstep(0.0, 0.12, age) * (0.55 + 0.6 * noise(vec3(u * 26.0 + vec2(time * 0.4, 0.0), time * 0.7)));
                    if (puff * 0.8 > random(9 + i)) { c = mist(vec3(d.xy, 0.3)) * 0.80 + SUNRAY * dim * (0.10 + 0.30 * warm); return t; }
                }` : ''}
                return -1.0;
            }
            vec3 tint = a.rgb / max(a.a, 0.05);
            tint = pow(tint, vec3(1.25)) * ${k.warm ?? 'vec3(1.05)'};
            float flipx = ${n}How.w > 0.5 ? -1.0 : 1.0;
            vec2 sun = normalize(vec2(flipx * toSun.x, 0.42));
            float open = 1.0 - ${n}At_(u + sun * 0.020).a, edge = 1.0 - ${n}At_(u + sun * 0.008).a, all_ = 1.0 - 0.25 * (${n}At_(u + vec2(0.02, 0.0)).a + ${n}At_(u - vec2(0.02, 0.0)).a + ${n}At_(u + vec2(0.0, 0.02)).a + ${n}At_(u - vec2(0.0, 0.02)).a);
            tint *= mix(1.0, ${k.wet.toFixed(2)}, smoothstep(0.35, 0.05, p.z / (${n}At.w * ${ratio.toFixed(3)})));
            c = tint * (${k.dark.toFixed(2)} * (0.75 * mist(vec3(0.0, -0.9, 0.4)) + 0.5 * mist(vec3(toSun.x, 0.0, 0.3)) * (0.3 + 0.7 * open)));
            // When the sun comes through, all of its coat is lit.
            if (warm > 0.0) c = mix(c, tint * vec3(1.45, 0.96, 0.42) * (0.42 + 0.85 * open + 0.6 * edge) * 1.25, 0.88 * warm);
            c += (tint * 0.7 + 0.08) * SUNRAY * dim * (1.9 * edge + 0.22 * open) + mist(vec3(d.xy, 0.1)) * tint * 0.30 * all_;
            return t;
        }
        `,
    }
}
/** born: when it shakes itself, a: how far its head is turned, b: how far it is down, c: how far its tail is out, in radians. The photograph: Dirk Vorderstraße, CC BY 2.0, cut out and darkened. */
export const dog = (p: T<Stand>) => cut({
    name: 'dog', file: 'dog.png', px: [1072, 941], foot: 0.845, dark: 0.36, wet: 0.40, warm: 'vec3(1.35, 0.98, 0.62)', unit: 1.03, breath: [-0.475, 0.255], room: 0.72,
    warp: `
            // Its head goes up and down around its neck, and turns: its muzzle gets shorter for us.
            vec2 neck = vec2(-0.20, 0.14), r = u - neck; float w = smoothstep(0.02, 0.16, dot(r, normalize(vec2(-0.55, 0.85))));
            r = turn(r, how.y * w); u = neck + r;
            float face = smoothstep(-0.22, -0.34, u.x) * smoothstep(0.12, 0.22, u.y);
            u.x -= 0.34 * how.x * (u.x + 0.235) * -1.0 * face * smoothstep(0.0, 0.06, -(u.x + 0.235));
            // It breathes: its flank and its tongue.
            float breath = sin(time * 11.5);
            u.y += 0.0032 * breath * smoothstep(0.30, 0.0, abs(u.x - 0.02)) * smoothstep(-0.12, -0.02, u.y) * smoothstep(0.16, 0.04, u.y);
            u.y += 0.0045 * breath * smoothstep(-0.36, -0.42, u.x) * smoothstep(0.268, 0.245, u.y) * smoothstep(0.18, 0.2, u.y);
            float flick = how.w > 2.0 ? 0.0 : pow(max(0.0, sin(time * 1.9 + 0.6)), 40.0);
            { vec2 k = u - vec2(-0.243, 0.345); float f = smoothstep(0.095, 0.03, length(k - vec2(-0.012, -0.05))); k = turn(k, -0.42 * flick * f * sin(time * 34.0)); u = vec2(-0.243, 0.345) + k; }
            // It shakes itself at 4.7 turns a second, as a dog of its size does. The turn starts at the head and runs to the tail.
            // From the side, the skin slides over the body, up and down, and the outline stays nearly where it is.
            float age = time - dogBorn, xh = u.x + 0.45, e = smoothstep(0.0, 0.16, age - 0.40 * xh) * (1.0 - smoothstep(1.0, 1.4, age - 0.35 * xh));
            if (e > 0.0) {
                float ph = 29.5 * age - 5.5 * xh, s = sin(ph) * e, legs = smoothstep(-0.34, -0.14, u.y), mid = mix(-0.03, 0.20, smoothstep(-0.05, -0.26, u.x));
                float skin = exp(-(u.y - mid) * (u.y - mid) / 0.0110) * legs, fringe = smoothstep(-0.03, -0.13, u.y) * legs;
                u.y += 0.058 * s * skin + 0.008 * sin(ph + 1.2) * e * legs + 0.026 * cos(ph + u.x * 16.0) * e * fringe;
                u.x += 0.016 * cos(ph) * e * skin + 0.016 * sin(ph + 0.6) * e * fringe;
                // The head rolls: one sees more of its crown, then more of its jaw.
                vec2 h = u - vec2(-0.31, 0.315); float q = smoothstep(0.19, 0.07, length(h * vec2(0.8, 1.0)));
                h.y *= 1.0 + 0.24 * sin(29.5 * age) * e * q; h = turn(h, 0.16 * cos(29.5 * age) * e * q); u = vec2(-0.31, 0.315) + h;
            }`,
    over: `
            // The tail: it hangs, and then it wags out from behind.
            if (u.x > 0.28) {
                vec2 root = vec2(0.395, 0.045), k = root + turn(u - root, -how.z);
                float along = clamp((0.045 - k.y) / 0.285, 0.0, 1.0), on = smoothstep(0.030, 0.018, abs(k.x - mix(0.392, 0.437, along)) - 0.012 * sin(along * 3.0)) * smoothstep(0.06, 0.03, k.y) * smoothstep(-0.262, -0.225, k.y + 0.02 * noise(k * 60.0)) * smoothstep(0.02, 0.12, abs(how.z));
                if (a.a < 0.98 && on > 0.0) { vec2 q = (k * 1.03 - dogPicBox.xy) / dogPicBox.zw; vec4 tail = textureLod(dogPic, vec2(q.x, 1.0 - q.y), dogLod) * on; a = a + tail * (1.0 - a.a); }
            }
            if (e > 0.0) {
                // The ear flies up, late, and slaps down. Where it hung there is neck.
                vec2 root = vec2(-0.240, 0.338), mid_ = vec2(-0.257, 0.290), ear = (u - mid_) / vec2(0.046, 0.064);
                float hung = smoothstep(1.15, 0.75, length(ear)) * e, flap = (0.75 + 1.05 * sin(29.5 * age - 1.3)) * e;
                vec2 fur = ((u + vec2(0.066, -0.075)) * 1.03 - dogPicBox.xy) / dogPicBox.zw;
                a = mix(a, textureLod(dogPic, vec2(fur.x, 1.0 - fur.y), dogLod) * vec4(vec3(0.86), 1.0), hung);
                // An ear that stands out is seen from its edge.
                vec2 k = turn(u - root, flap); k.x *= 1.0 + 0.5 * abs(cos(29.5 * age - 1.3)); k += root;
                float on = smoothstep(1.12, 0.92, length((k - mid_) / vec2(0.046, 0.064)));
                vec2 at_ = (k * 1.03 - dogPicBox.xy) / dogPicBox.zw;
                vec4 sheet = textureLod(dogPic, vec2(at_.x, 1.0 - at_.y), dogLod);
                a = mix(a, vec4(sheet.rgb / max(sheet.a, 0.05), 1.0), on * step(0.5, sheet.a) * smoothstep(0.0, 0.2, e));
            }`,
}, p)
/** a: how far it bobs, b: how far its head is down. Lesser yellowlegs, a photograph in the public domain, cut out. */
export const bird = (p: T<Stand>) => cut({
    name: 'bird', file: 'bird.png', px: [1248, 546], foot: 0.985, dark: 0.85, wet: 0.8,
    warp: `
            vec2 hip = vec2(0.10, -0.02), r = u - hip; float w = smoothstep(-0.05, 0.02, u.y);
            r = turn(r, 0.10 * how.x * w); u = hip + r;
            vec2 neck = vec2(-0.20, 0.10), q = u - neck; float v = smoothstep(0.0, 0.14, -q.x);
            q = turn(q, how.y * v); u = neck + q;`,
}, p)
/** The same kind of bird as it comes down: a photograph in the public domain, cut out. */
export const wings = (p: T<Stand>) => cut({ name: 'wings', file: 'wings.png', px: [808, 918], foot: 0.985, dark: 0.85, wet: 1.0, warp: `float w = smoothstep(0.05, 0.4, u.y); u.y += how.x * w * 0.10; u.x *= 1.0 + 0.25 * how.x * w;` }, p)

/** The water that a dog shakes off: it leaves the coat two times in each turn, first at the head, and flies in arcs around its back. */
export const spray = (o: { at: Vec3; born: number }): Thing => ({
    name: 'spray_',
    uniforms: { sprayAt: o.at, sprayBorn: o.born },
    glsl: `
        float spray_(vec3 o, vec3 d, float tmax, bool mirror, out vec3 c) {
            c = vec3(0.0);
            float now = time - sprayBorn;
            if (now < 0.05 || now > 2.4) return -1.0;
            vec3 w = o - sprayAt - vec3(0.0, 0.0, 0.5);
            float b = dot(w, d), best = -1.0; vec3 nn = vec3(0.0);
            if (dot(w, w) - b * b > 2.2) return -1.0;
            for (int i = 0; i < 240; i++) {
                vec3 h = hash3(float(i) + 0.5), g = hash3(vec3(float(i), 3.0, 9.0));
                // The half turn at which it leaves, and where along the body.
                float x = 0.92 * h.x, half_ = floor(g.x * 10.0), born = 0.16 + 0.40 * x + (half_ + 0.14 * (g.y - 0.5)) / 9.4, u = now - born;
                if (u < 0.0 || u > 0.75) continue;
                float side = mod(half_, 2.0) < 0.5 ? 1.0 : -1.0, a = 0.35 + 1.15 * h.y, v = 2.0 + 1.7 * g.z * (1.0 - 0.4 * u);
                // It leaves along the turn of the body, in the plane across its spine.
                vec3 vel = vec3(0.35 * (h.z - 0.5), side * v * cos(a), v * sin(a));
                vec3 m = sprayAt + vec3(-0.44 * 1.06 + x * 1.0, side * 0.10, mix(0.82, 0.52, smoothstep(0.0, 0.35, x))) + vel * (1.0 - exp(-1.1 * u)) / 1.1 - vec3(0.0, 0.0, 4.9 * u * u);
                float r = side > 0.0 ? 0.0026 + 0.0060 * h.z * h.z : 0.0016 + 0.0034 * h.z * h.z;
                if (m.z < 0.0) continue;
                // A short streak in its way, thinner where it is faster: smoother than a row of balls.
                vec3 sp = vel * exp(-1.1 * u) - vec3(0.0, 0.0, 9.8 * u), seg = sp * 0.011, q = o - m;
                float bb = dot(q, d);
                if (dot(q, q) - bb * bb > 0.02) continue;
                float dd = dot(seg, seg), e = dot(seg, d), f = dot(seg, q), den = dd - e * e, k = clamp(den > 1e-9 ? (f - e * bb) / den : 0.0, -1.0, 1.0);
                vec3 z = q - seg * k;
                float t = -dot(z, d);
                vec3 off = z + d * t;
                float far = dot(off, off), across_ = sqrt(max(den, 0.0));
                if (far > r * r || t < 0.05 || t > tmax || (best > 0.0 && t > best) || random(6 + i % 2) > 1.6 * r / (r + across_)) continue;
                t -= sqrt(r * r - far);
                best = t; nn = normalize(off - d * sqrt(r * r - far));
                continue;
            }
            if (best < 0.0) return -1.0;
            vec3 r = reflect(d, nn), x = refract(d, nn, 0.75);
            float face = max(0.0, dot(nn, -d));
            x = refract(x, -(nn - 2.0 * dot(nn, x) * x), 1.333);
            if (dot(x, x) < 0.01) x = r;
            c = mix(mist(normalize(vec3(x.xy, abs(x.z)))), vec3(0.06, 0.07, 0.073) * dim, x.z < 0.0 ? 0.3 + 0.7 * smoothstep(0.0, -0.45, x.z) : 0.0) * (1.0 - 0.85 * smoothstep(0.55, 0.1, face));
            c = mix(c * 0.52, mist(r), fresnel(face, 0.03)) + SUNRAY * 14.0 * dim * smoothstep(0.95, 0.99, dot(r, toSun));
            return best;
        }
        `,
})
