// A bow: a stick of red brown wood, a ribbon of hair with rosin in it, and the frog with its screw. And the white dust that it leaves in the light.
import type { Part } from './near'
import type { N } from './world'

export interface Bow {
    /** The height of the place where the hair meets the wire, how far the bow has moved along itself, how it tilts, how far it is from the wire, and how hard it presses. */
    at: N; slide: N; tilt?: N; away?: N; press?: N
    /** How much dust there is. */
    dust?: N
}
export const bow = (o: Bow): Part => ({
    uniforms: { bowZ: o.at, bowX: o.slide, bowTilt: o.tilt ?? 0.10, bowAway: o.away ?? 0, bowPress: o.press ?? 0.4, bowDust: o.dust ?? 0 },
    glsl: `
        vec3 toBow(vec3 p) { vec3 q = p - vec3(POST.x, POST.y - 0.0016 - bowAway, bowZ); q.xz = turn(q.xz, -bowTilt); return q; }
        vec2 bowMap(vec3 q) {
            float x = q.x + bowX;
            vec2 m = vec2(0.03, 0.0);
            // The hair bends around the wire.
            float y = q.y + 0.016 * bowPress * smoothstep(0.0, 0.10, abs(q.x)), ends = abs(x) - 0.31;
            float ribbon = max(max(abs(y) - 0.00022 - 0.00012 * noise(vec2(q.z * 6000.0, x * 14.0)), abs(q.z) - 0.0046 - 0.0005 * noise(vec2(x * 60.0, 3.0))), ends);
            // Some hairs stand out.
            float loose = length(vec2(y + 0.0012 * sin(x * 21.0), q.z - 0.0056 - 0.0018 * sin(x * 9.0 + 1.0))) - 0.00011;
            loose = min(loose, length(vec2(y - 0.0008 * sin(x * 17.0), q.z + 0.0060 + 0.0022 * sin(x * 7.0))) - 0.00010);
            m = vec2(min(ribbon, max(loose, ends)), 5.0);
            float camber = 0.0075 * x * x / 0.09;
            vec3 s = vec3(x, q.y + 0.0105 - camber * 0.5, q.z - 0.0125 + camber * 0.7);
            float a = atan(s.z, s.y), r = 0.0036 * (1.0 - 0.12 * cos(a * 8.0) * 0.18) * (1.0 - 0.22 * (x + 0.31)), stick = max(length(s.yz) - r, abs(x) - 0.336);
            if (stick < m.x) m = vec2(stick, 6.0);
            // The frog: ebony, with a ferrule of silver and an eye of shell.
            vec3 f = vec3(x - 0.335, q.y + 0.0058, q.z - 0.0065);
            float frog = sdRoundBox(f, vec3(0.024, 0.0075, 0.0105), 0.0024) - 0.0004;
            frog = max(frog, -(length(vec2(f.x + 0.0, f.z + 0.018)) - 0.0115));
            if (frog < m.x) m = vec2(frog, 7.0);
            // The head: the stick comes down to the hair, with a plate of ivory.
            vec3 hd = vec3(x, q.y + 0.0058, q.z);
            float tip = smin(sdCapsule(hd, vec3(-0.3345, -0.0035, 0.0150), vec3(-0.3290, 0.0042, 0.0020), 0.0046), sdCapsule(hd, vec3(-0.3270, -0.0030, 0.0120), vec3(-0.3180, 0.0044, 0.0026), 0.0036), 0.006);
            tip = smin(max(tip, -(hd.z + 0.0030)), stick, 0.006);
            if (x < -0.295 && tip < m.x) m = vec2(tip, 6.0);
            float ferrule = sdRoundBox(vec3(x - 0.308, y, q.z), vec3(0.006, 0.0024, 0.0062), 0.0012);
            if (ferrule < m.x) m = vec2(ferrule, 8.0);
            return m;
        }
        vec3 bowLight(Hit h, vec3 d) {
            vec3 q = toBow(h.p), n = h.n; float x = q.x + bowX;
            if (h.id < 5.5) {
                // Hair: long and fine, white with rosin, and the sun is in it.
                float hair = noise(vec2(q.z * 5200.0 + 0.6 * noise(vec2(x * 30.0, q.z * 900.0)), x * 9.0)), gap_ = smoothstep(-0.65, -0.2, hair + 0.3 * noise(vec2(q.z * 1800.0, x * 4.0)));
                vec3 along = normalize(vec3(cos(bowTilt), 0.0, sin(bowTilt))), r = reflect(d, n);
                float shine = sqrt(max(0.0, 1.0 - pow(dot(normalize(toSun - d), along), 2.0)));
                vec3 c = mix(vec3(0.30, 0.27, 0.22), vec3(0.74, 0.70, 0.60), 0.5 + 0.5 * hair) * (0.75 * around_(normalize(n + vec3(0.0, -0.3, 0.4))) + SUNRAY * dim * (0.9 * max(0.0, dot(n, toSun)) + 0.85 * max(0.0, -dot(n, toSun)))) + SUNRAY * 0.45 * dim * pow(shine, 60.0) * (0.5 + 0.5 * hair);
                c += 0.25 * smoothstep(0.1, 0.6, noise(vec2(x * 420.0, q.z * 900.0))) * smoothstep(0.06, 0.0, abs(q.x)) * dim;
                return c * mix(0.35, 1.0, gap_);
            }
            vec3 r = reflect(d, n); float f = fresnel(max(0.0, dot(n, -d)), 0.04);
            if (h.id < 6.5) {
                float g = noise(vec3(x * 30.0, q.yz * 900.0)), lines = noise(vec3(x * 5.0, q.yz * 2200.0)), worn = smoothstep(0.1, 0.5, fbm(q * vec3(40.0, 300.0, 300.0), 3));
                vec3 t = mix(vec3(0.155, 0.052, 0.020), vec3(0.070, 0.020, 0.010), 0.5 + 0.5 * g) * (0.8 + 0.4 * lines) * (1.0 + 0.5 * worn);
                return t * (0.8 * around_(normalize(n + vec3(0.0, 0.0, 0.3))) + SUNRAY * 2.0 * dim * max(0.0, dot(n, toSun))) + around_(r) * f * 0.9 + SUNRAY * 4.0 * dim * pow(max(0.0, dot(r, toSun)), 90.0);
            }
            if (h.id < 7.5) {
                vec3 k = vec3(x - 0.335, q.y + 0.0058, q.z - 0.0065);
                float eye_ = smoothstep(0.0052, 0.0048, length(k.xz - vec2(0.004, 0.0005)));
                vec3 t = mix(vec3(0.020, 0.018, 0.017), vec3(0.62, 0.62, 0.60) + 0.2 * sin(vec3(0.0, 1.0, 2.0) + 30.0 * noise(k.xz * 300.0)), eye_);
                return t * (0.8 * around_(n) + SUNRAY * 1.4 * dim * max(0.0, dot(n, toSun))) + around_(r) * f * 0.8;
            }
            return around_(r) * vec3(0.72, 0.71, 0.68) + SUNRAY * 3.0 * dim * pow(max(0.0, dot(r, toSun)), 40.0);
        }
        `,
    map: `{ vec3 q = toBow(p); float box = sdBox(vec3(q.x + bowX, q.y + 0.005, q.z - 0.006), vec3(0.37, 0.018, 0.022)); if (box > 0.006) { if (box < m.x) m = vec2(box, 6.0); } else { vec2 b = bowMap(q); b.x *= 0.85; if (b.x < m.x) m = b; } }`,
    bound: `{ vec3 q = o - vec3(POST.x - bowX * cos(bowTilt), POST.y - 0.007 - bowAway, bowZ + 0.006 - bowX * sin(bowTilt)), e = d; q.xz = turn(q.xz, -bowTilt); e.xz = turn(e.xz, -bowTilt);
              vec3 m = 1.0 / e, s = vec3(0.37, 0.020, 0.024), n0 = -m * q - abs(m) * s, n1 = n0 + 2.0 * abs(m) * s; float from = max(max(n0.x, n0.y), n0.z), to = min(min(n1.x, n1.y), n1.z);
              if (to > max(from, 0.0)) { t = min(t, from); end = max(end, to); } }`,
    light: 'if (h.id < 8.5) return bowLight(h, d);',
})
