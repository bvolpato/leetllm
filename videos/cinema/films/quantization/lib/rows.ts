// A row of large ivory sliders with thick silk, for the hall and the bench, in GLSL. Its numbers are random, with the real rule for slots and sides.
// x is the value, 0 in the middle. y goes along the row, from the first wire on. z is up from the enamel.
export const ROWS = `
        const float WP = 4.2, WG = 4.0; // from wire to wire, and the width of a slot
        // Wire j of a row: where its slider belongs in slots, how far it is off, and its side: -1 too low, 1 too high.
        // u is how far the wave is (before to after), toss how far each of them is on the way to the side that a coin gives.
        vec3 wireOf(float tray, float strip, float j, float u) {
            vec3 h = hash3(vec3(tray * 7.0 + strip, j, 3.0)), k = hash3(vec3(tray * 7.0 + strip, j, 9.0));
            float mk = clamp((h.x + h.y + h.z + k.x - 2.0) * 2.2, -2.1, 2.1), place = floor(mk + 0.5), e = max(abs(place - mk), 0.16), own = place > mk ? 1.0 : -1.0;
            float a = before == 0.0 ? own : before, b = after == 0.0 ? own : after, side = mix(a, b, smoothstep(0.0, 1.0, u * 1.6 - 0.6 * k.z));
            // One in ten on the other side.
            if (mod(j + 3.0 * tray, 10.0) == 6.0) side = mix(side, -1.0, few);
            return vec3(mk, e * (1.0 - whole), side);
        }
        // The distance, and what it is: 2 to 2.3 ivory, 3 red silk, 4 black silk, 6 brass, 8.5 wire.
        vec2 rowShape(vec3 p, float tray, float strip, float count, float fat, float u) {
            vec2 m = vec2(0.6, 1.0); float row = floor(p.y / WP + 0.5);
            for (int k = -1; k <= 1; k++) {
                float j = row + float(k); if (j < 0.0 || j > count - 1.0) continue; float y = p.y - j * WP; vec3 w = wireOf(tray, strip, j, u); float mk = w.x * WG, at = mk + w.y * w.z * WG;
                vec3 r = vec3(p.x - at, y, p.z - 1.45); float s = sdRoundBox(r, vec3(0.74, 0.62, 1.10), 0.14); if (r.y < -0.4) s = max(s, -sdBox(r - vec3(0.0, -0.65, 0.1), vec3(0.06, 0.12, 0.8))); if (s < m.x) m = vec2(s, 2.0 + 0.3 * hash(vec2(tray + strip * 0.37, j)));
                float wi = max(length(vec2(y, p.z - 1.45)) - 0.055, abs(p.x) - 11.4); if (wi < m.x) m = vec2(wi, 8.5);
                vec3 b = vec3(p.x - mk, y + 1.50, p.z); float pin = min(sdCapsule(b, vec3(0.0), vec3(0.0, 0.0, 2.0), 0.11), length(b - vec3(0.0, 0.0, 2.25)) - 0.27); if (pin < m.x) m = vec2(pin, 6.0);
                if (w.y > 0.03) {
                    // From the top of the tile to the pin, around it, and an end that hangs down.
                    vec3 q = vec3(p.x, y, p.z), c = vec3(mk, -1.50, 1.75); float t = sdCapsule(q, vec3(at, -0.66, 2.15), c, fat); t = min(t, length(vec2(length(b.xy) - 0.10, (b.z - 1.75) * 0.6)) - fat);
                    vec3 e1 = c + vec3(0.55 * (mk - at > 0.0 ? 1.0 : -1.0), -0.5, -0.75); t = min(t, sdCapsule(q, c, e1, fat)); t = min(t, sdCapsule(q, e1, e1 + vec3(0.15, -0.15, -0.65), fat * 0.8)); if (t < m.x) m = vec2(t, w.z > 0.0 ? 3.0 : 4.0);
                }
            }
            return m;
        }
        // Colors of them. Gives the color, and sets how rough and how much metal.
        vec3 rowColor(float id, vec3 p, inout float ro, inout float metal_) {
            if (id < 2.9) { float own = (id - 2.0) / 0.3; ro = 0.25; return mix(vec3(0.80, 0.70, 0.51), vec3(0.89, 0.84, 0.72), own) * (1.0 + 0.08 * noise(vec3(p.xy * 5.0, p.z * 0.8))); }
            if (id < 3.5) { ro = 0.5; return vec3(0.60, 0.006, 0.030); }
            if (id < 4.5) { ro = 0.5; return vec3(0.008); }
            metal_ = 1.0; ro = 0.28; return id < 6.5 ? vec3(0.80, 0.56, 0.24) : vec3(0.60, 0.61, 0.61);
        }
`
