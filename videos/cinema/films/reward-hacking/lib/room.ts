// The hut of the judge, in the meters of the bay. Your eye is at (0, 0, 2). The window is in the front wall, the sill under it
// holds an oil lamp, the brass machine that learned your taste, and a slate. A bell hangs over the machine.
// Materials: 1 boards, 2 frame, 3 brass, 4 tin, 5 slate, 6 rope, 7 chair, 8 iron.
export const ROOM = `
const vec3 LAMP = vec3(-0.64, 0.26, 1.96), FLAME = vec3(-0.64, 0.26, 2.195), SLATE = vec3(0.545, 0.555, 1.80);
float gear(vec3 p, float r, float teeth, float half_, float a) {
    float at = atan(p.z, p.x) + a, l = length(p.xz);
    float d = l - r - 0.006 * smoothstep(-0.35, 0.35, sin(at * teeth));
    d = max(d, -(abs(l - r * 0.56) - r * 0.20) + 0.0 - 0.02 * step(0.6, abs(sin(at * 2.5))));
    return max(d, abs(p.y) - half_) * 0.7;
}
// The things on the sill, one at a time, so that a ray only marches where a thing is.
float lampShape(vec3 p, out float id) {
    vec3 q = p - LAMP; id = 4.0;
    float r = length(q.xy);
    float base = smin(sdEllipsoid(q - vec3(0, 0, 0.085), vec3(0.078, 0.078, 0.052)), sdCylinder(q - vec3(0, 0, 0.012), 0.070, 0.010), 0.02);
    base = min(base, sdCylinder(q - vec3(0, 0, 0.152), 0.034, 0.018));
    base = min(base, sdTorus(q - vec3(0, 0, 0.172), 0.036, 0.005));
    vec3 k = q - vec3(0.045, 0.0, 0.158);
    base = min(base, sdCapsule(k, vec3(0), vec3(0.035, 0, 0), 0.004));
    base = min(base, sdCylinder((k - vec3(0.040, 0, 0)).yzx, 0.013, 0.003));
    vec2 w = vec2(abs(q.x) - 0.062 + 0.018 * smoothstep(0.30, 0.40, q.z), q.y);
    float iron = max(length(w) - 0.0026, max(0.15 - q.z, q.z - 0.40));
    iron = min(iron, length(vec2(length(vec2(q.x, q.z - 0.40)) - 0.044, q.y)) - 0.0026 + step(q.z, 0.40));
    iron = min(iron, max(abs(r - 0.024 - 0.020 * smoothstep(0.372, 0.350, q.z)) - 0.002, abs(q.z - 0.367) - 0.012));
    iron = min(iron, sdCapsule(q, vec3(0.0, 0.0, 0.446), vec3(0.0, 0.0, 0.90), 0.003));
    if (iron < base) id = 8.0;
    return min(base, iron);
}
float machineShape(vec3 p, out float id) {
    vec3 q = p - vec3(-0.30, 0.44, 1.50); id = 3.0;
    float m = sdRoundBox(q - vec3(0, 0, 0.060), vec3(0.085, 0.062, 0.052), 0.008);
    m = min(m, sdRoundBox(q - vec3(0, 0, 0.008), vec3(0.100, 0.078, 0.008), 0.004));
    vec3 t = q - vec3(0.018, 0.02, 0.168);
    m = min(m, sdCylinder(t.xzy, 0.040, 0.105));
    m = min(m, sdCylinder((t - vec3(0, 0.098, 0)).xzy, 0.049, 0.016));
    m = min(m, max(sdCylinder((t - vec3(0, -0.09, 0)).xzy, 0.046, 0.012), -sdCylinder((t - vec3(0, -0.105, 0)).xzy, 0.036, 0.012)));
    m = min(m, sdCylinder((t - vec3(0, 0.02, 0)).xzy, 0.0435, 0.006));
    m = min(m, sdCapsule(q, vec3(0.018, 0.02, 0.10), vec3(0.018, 0.02, 0.13), 0.016));
    m = min(m, gear(q - vec3(-0.030, -0.076, 0.072), 0.036, 16.0, 0.006, arm * 6.0 + time * 0.25));
    m = min(m, gear(q - vec3(0.038, -0.076, 0.056), 0.022, 10.0, 0.006, -arm * 9.6 - time * 0.4));
    m = min(m, sdCylinder((q - vec3(-0.030, -0.080, 0.072)).xzy, 0.008, 0.012));
    m = min(m, sdCylinder((q - vec3(0.038, -0.080, 0.056)).xzy, 0.006, 0.012));
    vec3 a = vec3(-0.075, -0.02, 0.13); float w = 1.12 - 0.34 * arm;
    vec3 e = a + 0.22 * vec3(cos(w) * 0.55, 0.0, sin(w));
    m = min(m, sdCapsule(q, a, e, 0.0075));
    m = min(m, min(sdSphere(q - a, 0.016), sdSphere(q - e, 0.013)));
    m = min(m, sdCapsule(q, vec3(-0.075, -0.02, 0.06), a, 0.010));
    return m;
}
float bellShape(vec3 p, out float id) {
    vec3 q = p - vec3(-0.262, 0.42, 2.44); id = 3.0;
    float iron = min(sdCapsule(p, vec3(-0.262, 0.42, 2.578), vec3(-0.262, 0.66, 2.60), 0.011), sdCapsule(p, vec3(-0.262, 0.42, 2.578), vec3(-0.262, 0.42, 2.55), 0.008));
    vec3 k = q;
    k.xz = turn(k.xz - vec2(0.0, 0.10), swing) + vec2(0.0, 0.10);
    float z = -k.z, r = length(k.xy), wall = 0.032 + 0.030 * smoothstep(-0.088, -0.03, z) + 0.052 * pow(clamp((z + 0.02) / 0.10, 0.0, 1.0), 3.0);
    float b = max(abs(r - wall) - 0.0055, max(z - 0.085, -0.088 - z)) * 0.6;
    b = min(b, max(r - 0.040, abs(z + 0.088) - 0.008));
    b = min(b, sdTorus((k - vec3(0, 0, 0.115)).xzy, 0.018, 0.006));
    b = min(b, sdSphere(k - vec3(0.0, 0.0, -0.070), 0.022));
    if (iron < b) id = 8.0;
    return min(b, iron);
}
// The rope goes from the hand of the machine to the clapper, so that arm, rope and bell move as one.
vec3 armEnd() { float w = 1.12 - 0.34 * arm; return vec3(-0.375, 0.42, 1.63) + 0.22 * vec3(cos(w) * 0.55, 0.0, sin(w)); }
float ropeShape(vec3 p, out float id) {
    id = 6.0;
    vec2 c = turn(vec2(0.0, -0.185), -swing) + vec2(0.0, 0.10);
    vec3 top = vec3(-0.262 + c.x, 0.42, 2.44 + c.y), low = armEnd() + vec3(0.0, 0.0, 0.004), ab = top - low;
    float u = clamp(dot(p - low, ab) / dot(ab, ab), 0.0, 1.0), slack = 0.006 * (1.0 - arm) * sin(u * 3.1416) * sin(time * 2.0);
    float d = length(p - low - ab * u - vec3(slack, 0.0, 0.0)) - 0.0046;
    // The knot on the hand.
    return min(d, length((p - low) * vec3(1.0, 1.0, 0.7)) - 0.0115);
}
float slateShape(vec3 p, out float id) {
    vec3 q = p - SLATE;
    q.yz = turn(q.yz, -0.05); q.xy = turn(q.xy, 0.22);
    float rim = max(sdRoundBox(q, vec3(0.166, 0.012, 0.176), 0.006), -sdBox(q, vec3(0.140, 0.05, 0.150))), face = sdBox(q, vec3(0.142, 0.006, 0.152));
    // It hangs on a string from a nail in the bar.
    vec3 k = p - SLATE;
    float cord = min(sdCapsule(vec3(abs(k.x + 0.075), k.yz), vec3(0.10, 0.0, 0.176), vec3(0.0, 0.055, 0.34), 0.0022), 1.0);
    id = min(rim, cord) < face ? (cord < rim ? 6.0 : 2.0) : 5.0;
    return min(min(rim, face), cord);
}
float chairShape(vec3 p, out float id) {
    vec3 q = p - vec3(0.0, -0.46, 0.80), m = vec3(abs(q.x), q.y, q.z); id = 7.0;
    float c = sdRoundBox(q - vec3(0, 0.12, 0.45), vec3(0.22, 0.21, 0.018), 0.01);
    c = min(c, sdCapsule(m, vec3(0.20, -0.08, 0.0), vec3(0.205, -0.14, 0.96), 0.018));
    c = min(c, sdCapsule(m, vec3(0.20, 0.30, 0.0), vec3(0.20, 0.30, 0.44), 0.018));
    c = min(c, sdRoundBox(q - vec3(0, -0.125, 0.91), vec3(0.19, 0.010, 0.040), 0.008));
    c = min(c, sdRoundBox(q - vec3(0, -0.118, 0.76), vec3(0.19, 0.009, 0.026), 0.008));
    return min(c, sdCapsule(m, vec3(0.20, -0.09, 0.24), vec3(0.20, 0.30, 0.24), 0.011));
}
// Your hand. It points: hand is the tip of the finger. It grips: hand is the middle of the grip. grip: 0 or 1, shut: how near the two tips are.
float limbOf(vec3 p, vec3 a, vec3 b, float ra, float rb) {
    vec3 ab = b - a; float u = clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0);
    return length(p - a - ab * u) - mix(ra, rb, u);
}
float handShape(vec3 p, out float id) {
    vec3 q = p - hand; float d, k = 0.010;
    if (grip < 0.5) {
        const vec3 F = vec3(-0.420, 0.720, 0.552), X = vec3(0.864, 0.504, 0.0), Y = vec3(-0.278, 0.477, -0.834);
        vec3 l = vec3(dot(q, X), -dot(q, Y), -dot(q, F));
        d = limbOf(l, vec3(0, 0, 0.0070), vec3(0.0, 0.0022, 0.028), 0.0066, 0.0078);
        d = smin(d, limbOf(l, vec3(0.0, 0.0022, 0.029), vec3(0.0008, 0.0062, 0.056), 0.0078, 0.0086), 0.0025);
        d = smin(d, limbOf(l, vec3(0.0008, 0.0062, 0.057), vec3(0.003, 0.002, 0.104), 0.0086, 0.0108), 0.004);
        // Two creases over the joints, and a nail.
        if (l.z < 0.075) {
            float back_ = smoothstep(-0.002, 0.005, l.y), z1 = (l.z - 0.0290) / 0.0011, z2 = (l.z - 0.0570) / 0.0012, z3 = (l.z - 0.0315) / 0.0011;
            d += 0.00042 * back_ * (exp(-z1 * z1) + exp(-z2 * z2) + 0.7 * exp(-z3 * z3));
            vec3 m = l - vec3(0.0, 0.0056, 0.0098); m.yz = turn(m.yz, 0.10);
            float plate = sdRoundBox(m, vec3(0.0049, 0.0012, 0.0070), 0.0012), groove = abs(length(m.xz * vec2(1.35, 1.0)) - 0.0082) - 0.0006;
            d = max(d, -max(groove, abs(m.y) - 0.0016));
            d = min(d, plate);
        }
        // The back of the hand, from the wrist to the knuckles, with the cords of the fingers under the skin.
        float palm = sdRoundBox(l - vec3(0.029, -0.012, 0.146), vec3(0.033, 0.0085, 0.040), 0.011);
        float cord_ = (fract((l.x + 0.008) / 0.0185) - 0.5) * 5.0; palm -= 0.0016 * exp(-cord_ * cord_) * smoothstep(0.180, 0.120, l.z) * step(-0.004, l.y);
        d = smin(d, palm, 0.014);
        for (int i = 0; i < 3; i++) {
            float x = 0.0225 + 0.0188 * float(i), z = 0.107 + 0.007 * float(i), s = 1.0 - 0.09 * float(i);
            vec3 k0 = vec3(x, -0.001, z), k1 = vec3(x + 0.001, -0.026, z - 0.030 * s), k2 = vec3(x, -0.046, z - 0.010), k3 = vec3(x, -0.036, z + 0.013);
            d = smin(d, limbOf(l, k0, k1, 0.0098, 0.0082), 0.011);
            d = smin(d, limbOf(l, k1, k2, 0.0082, 0.0078), 0.004);
            d = smin(d, limbOf(l, k2, k3, 0.0078, 0.0072), 0.004);
        }
        d = smin(d, limbOf(l, vec3(0.004, -0.022, 0.165), vec3(-0.009, -0.030, 0.124), 0.013, 0.0098), 0.012);
        d = smin(d, limbOf(l, vec3(-0.009, -0.030, 0.124), vec3(0.010, -0.042, 0.092), 0.0098, 0.0080), 0.004);
        float arm_ = smin(limbOf(l, vec3(0.030, -0.014, 0.175), vec3(0.036, -0.030, 0.235), 0.025, 0.025), d, 0.016);
        float sleeve = limbOf(l, vec3(0.036, -0.030, 0.235), vec3(0.060, -0.110, 0.62), 0.040, 0.062) + 0.0022 * noise(l * vec3(30.0, 30.0, 60.0));
        id = sleeve < arm_ ? 12.0 : 9.0;
        return min(sleeve, arm_) * 0.9;
    }
    float s = shut;
    vec3 ti = vec3(0.004, 0.0, 0.010 + 0.028 * (1.0 - s)), tt = vec3(0.004, 0.0, -0.010 - 0.028 * (1.0 - s));
    d = limbOf(q, ti, ti + vec3(0.020, 0.004, 0.016), 0.0075, 0.0085);
    d = smin(d, limbOf(q, ti + vec3(0.020, 0.004, 0.016), vec3(0.052, 0.006, 0.040 + 0.008 * (1.0 - s)), 0.0085, 0.0095), 0.003);
    d = smin(d, limbOf(q, vec3(0.052, 0.006, 0.040 + 0.008 * (1.0 - s)), vec3(0.098, -0.004, 0.030), 0.0095, 0.0115), 0.004);
    d = smin(d, limbOf(q, tt, tt + vec3(0.030, 0.0, -0.014), 0.0085, 0.0105), 0.003);
    d = smin(d, limbOf(q, tt + vec3(0.030, 0.0, -0.014), vec3(0.085, -0.010, -0.030), 0.0105, 0.016), 0.006);
    for (int i = 0; i < 3; i++) {
        float y = -0.020 - 0.017 * float(i), z = 0.024 - 0.012 * float(i), x = 0.016 + 0.014 * float(i);
        d = smin(d, limbOf(q, vec3(0.098, y, z), vec3(x + 0.036, y + 0.002, z + 0.016), 0.0110, 0.0095), 0.006);
        d = smin(d, limbOf(q, vec3(x + 0.036, y + 0.002, z + 0.016), vec3(x + 0.004, y, z - 0.006), 0.0095, 0.0082), 0.003);
        d = smin(d, limbOf(q, vec3(x + 0.004, y, z - 0.006), vec3(x + 0.016, y - 0.002, z - 0.026), 0.0082, 0.0078), 0.003);
    }
    vec3 l = q - vec3(0.128, -0.028, -0.004);
    l.xz = turn(l.xz, 0.25);
    d = smin(d, sdRoundBox(l, vec3(0.040, 0.030, 0.026), 0.016), 0.014);
    d = smin(d, limbOf(q, vec3(0.150, -0.034, -0.012), vec3(0.205, -0.060, -0.050), 0.027, 0.026), 0.016);
    float sleeve = limbOf(q, vec3(0.195, -0.056, -0.044), vec3(0.46, -0.20, -0.26), 0.040, 0.062) + 0.0022 * noise(q * 50.0);
    id = sleeve < d ? 12.0 : 9.0;
    return min(sleeve, d) * 0.9;
}
// A person. at: the middle of the eyes, w: where they look. how: lean, stride, who (0 the judge in a cap, 1 the second judge), what the right hand carries.
float lanternShape(vec3 p, vec3 at, out float id) {
    vec3 q = p - at; float r = length(q.xy); id = 8.0;
    float d = min(sdCylinder(q - vec3(0, 0, -0.085), 0.052, 0.016), sdCylinder(q - vec3(0, 0, 0.085), 0.044, 0.010));
    d = min(d, sdCone(q - vec3(0, 0, 0.108), 0.040, 0.014, 0.014));
    vec2 w = vec2(abs(q.x), abs(q.y)) - 0.034;
    d = min(d, max(length(w) - 0.0035, abs(q.z) - 0.085));
    return min(d, max(length(vec2(length(q.xz - vec2(0.0, 0.110)) - 0.052, q.y)) - 0.0035, 0.110 - q.z));
}
vec3 handOf(float who) { return who < 0.5 ? vec3(0.285, 0.10, -0.80) : vec3(0.225, 0.270, -0.500); }
float personShape(vec3 p, vec4 at, vec4 how, out float id) {
    vec3 q = p - at.xyz; float who = how.z;
    q.xy = turn(q.xy, -at.w);
    q.x -= 0.010 * lean * sin(time * 0.9 + who * 2.0);
    // She leans from the hips.
    float bend = smoothstep(-0.92, -0.45, q.z) * how.x;
    q.z += 0.72; q.yz = turn(q.yz, -bend); q.z -= 0.72;
    q.z -= 0.004 * lean * sin(time * 1.5 + who);
    id = 12.0;
    vec3 m = vec3(abs(q.x), q.yz);
    float small = who < 0.5 ? 1.0 : 0.90, wide = who < 0.5 ? 0.185 : 0.142;
    float head = sdEllipsoid(q - vec3(0.0, -0.008, 0.026), vec3(0.074, 0.094, 0.098) * small);
    head = smin(head, sdEllipsoid(q - vec3(0.0, 0.026, -0.058), vec3(0.052, 0.056, 0.058) * small), 0.034);
    head = smin(head, sdCapsule(q, vec3(0.0, 0.080, 0.005) * small, vec3(0.0, 0.098, -0.026) * small, 0.0095), 0.014);
    head = smin(head, sdEllipsoid(m - vec3(0.074, -0.012, -0.012) * small, vec3(0.010, 0.020, 0.028)), 0.008);
    head = smin(head, sdCapsule(q, vec3(0.0, -0.018, -0.06), vec3(0.0, -0.034, -0.21), who < 0.5 ? 0.053 : 0.042), 0.028);
    float coat, over, hair = 1e3, scarf = 1e3;
    if (who < 0.5) {
        // A cap with a peak, and a collar that stands.
        over = min(smin(sdEllipsoid(q - vec3(0.0, -0.014, 0.100), vec3(0.096, 0.112, 0.040)), sdCylinder(q - vec3(0.0, -0.008, 0.070), 0.083, 0.018), 0.02), max(sdEllipsoid(q - vec3(0.0, 0.085, 0.056), vec3(0.068, 0.062, 0.012)), 0.02 - q.y));
        float ring_ = length(vec2(length((q.xy + vec2(0.0, 0.02)) * vec2(1.0, 0.92)) - 0.088 - 0.14 * max(-0.17 - q.z, 0.0), 0.0)) - 0.011;
        over = min(over, max(max(ring_, abs(q.z + 0.185) - 0.050), q.y - 0.055));
    } else {
        // Hair that is tied up, with a knot over the crown, and some of it loose.
        hair = smin(sdEllipsoid(q - vec3(0.0, -0.022, 0.044), vec3(0.079, 0.090, 0.082)), sdEllipsoid(q - vec3(0.012, -0.066, 0.140), vec3(0.047, 0.047, 0.043)) + 0.004 * sin(atan(q.y + 0.066, q.x - 0.012) * 5.0 + q.z * 60.0), 0.022);
        hair = min(hair, limbOf(m + vec3(0.004 * sin(q.z * 40.0), 0.0, 0.0), vec3(0.068, 0.020, 0.050), vec3(0.073, 0.030, -0.085), 0.0085, 0.0030));
        hair = max(hair, -(length((q - vec3(0.0, 0.112, -0.020)) * vec3(1.0, 0.8, 0.86)) - 0.083));
        // A thick scarf.
        vec3 k = q - vec3(0.0, -0.016, -0.158); k.z += 0.10 * k.y;
        scarf = length(vec2(length(k.xy * vec2(1.0, 0.95)) - 0.072, k.z * 0.75)) - 0.036 - 0.006 * sin(atan(k.y, k.x) * 3.0 + k.z * 50.0);
        scarf = smin(scarf, limbOf(q, vec3(0.045, 0.070, -0.20), vec3(0.060, 0.115, -0.46), 0.030, 0.036) + 0.004 * sin(q.x * 160.0), 0.02);
        over = hair;
    }
    float yoke = sdCapsule(m, vec3(0.0, -0.035, -0.225), vec3(wide - 0.020, -0.042, -0.285), who < 0.5 ? 0.070 : 0.058);
    float z = clamp((-q.z - 0.25) / 1.0, 0.0, 1.0), wz = (q.z + 0.60) / 0.14, waist = who < 0.5 ? 0.0 : 0.030 * exp(-wz * wz), flare = who < 0.5 ? 0.035 * z : 0.075 * z * z;
    vec2 el = q.xy + vec2(0.0, 0.035);
    float bodyR = length(el / vec2(1.0, who < 0.5 ? 0.66 : 0.70)) - (who < 0.5 ? 0.185 : 0.150) + waist - flare - 0.006 * sin(atan(el.y, el.x) * 7.0) * z;
    float hem = who < 0.5 ? 1.22 : 1.14;
    float body = max(bodyR * 0.66, max(q.z + 0.27, -q.z - hem));
    coat = smin(yoke, body, 0.07);
    // Arms: the left one hangs, the right one carries.
    vec3 sh = vec3(wide, -0.04, -0.30), hr = handOf(who), hl = vec3(-(wide + 0.065), 0.035, -0.83 + 0.05 * (1.0 - small));
    float arms = min(limbOf(q, vec3(-sh.x, sh.yz), vec3(-(wide + 0.055), -0.055, -0.575), 0.058, 0.048), limbOf(q, vec3(-(wide + 0.055), -0.055, -0.575), hl, 0.048, 0.036));
    vec3 er = mix(vec3(wide + 0.055, -0.055, -0.575), vec3(wide + 0.070, -0.020, -0.56), how.w);
    vec3 hand_ = mix(vec3(-hl.x, hl.yz), hr, how.w);
    arms = min(arms, min(limbOf(q, sh, er, 0.058, 0.048), limbOf(q, er, hand_, 0.048, 0.036)));
    coat = smin(coat, arms * (who < 0.5 ? 1.0 : 1.0), 0.025);
    float skin = min(length(q - hl - vec3(0.0, 0.01, -0.045)), length(q - hand_ - vec3(0.0, 0.01, -0.030))) - 0.034;
    if (how.y > 0.0) {
        float w = 0.20 * sin(how.y);
        for (int j = 0; j < 2; j++) {
            float sg = j == 0 ? -1.0 : 1.0, w1 = w * sg;
            vec3 knee = vec3(sg * 0.075, 0.5 * w1 + 0.02, -1.14), foot = vec3(sg * 0.080, w1, -1.545);
            coat = min(coat, min(limbOf(q, vec3(sg * 0.07, -0.02, -0.85), knee, 0.075, 0.058), limbOf(q, knee, foot, 0.056, 0.050)));
            coat = min(coat, sdEllipsoid(q - foot - vec3(0.0, 0.055, -0.030), vec3(0.050, 0.130, 0.040)));
        }
    }
    float d = min(min(head, skin), min(coat, min(over, scarf)));
    if (d == head || d == skin) id = 9.0;
    if (d == hair) id = 13.0;
    if (d == scarf) id = 14.0;
    if (how.w > 0.5) { float o, l = lanternShape(q, hand_ + vec3(0.0, 0.012, -0.235), o); if (l < d) { d = l; id = 8.0; } }
    return d * 0.8;
}
float shapeOf(int k, vec3 p, out float id) {
    if (k == 0) return lampShape(p, id);
    if (k == 1) return machineShape(p, id);
    if (k == 2) return bellShape(p, id);
    if (k == 3) return ropeShape(p, id);
    if (k == 4) return slateShape(p, id);
    if (k == 5) return chairShape(p, id);
    if (k == 6) return handShape(p, id);
    return k == 7 ? personShape(p, vec4(sitter, 0.0), vec4(sitLean, 0.0, 0.0, 0.0), id) : personShape(p, vec4(walker, facing), vec4(bow, stride, who, carry), id);
}
void boundsOf(int k, out vec3 lo, out vec3 hi) {
    if (k == 0) { lo = LAMP - vec3(0.10, 0.09, 0.02); hi = LAMP + vec3(0.10, 0.09, 0.90); }
    else if (k == 1) { lo = vec3(-0.41, 0.34, 1.49); hi = vec3(-0.19, 0.58, 1.86); }
    else if (k == 2) { lo = vec3(-0.40, 0.28, 2.33); hi = vec3(-0.12, 0.68, 2.63); }
    else if (k == 3) { lo = vec3(-0.36, 0.40, 1.76); hi = vec3(-0.19, 0.44, 2.40); }
    else if (k == 4) { lo = SLATE - vec3(0.18, 0.07, 0.19); hi = SLATE + vec3(0.18, 0.07, 0.36); }
    else if (k == 5) { lo = vec3(-0.25, -0.64, 0.80); hi = vec3(0.25, -0.12, 1.78); }
    else if (k == 6) { lo = handLo; hi = handHi; }
    else if (k == 7) { lo = sitter - vec3(0.34, 0.24, 0.85); hi = sitter + vec3(0.34, 0.34, 0.20); }
    else { lo = walker - vec3(0.46, 0.46, 1.66); hi = walker + vec3(0.46, 0.60, 0.24); }
}
const int SHAPES = 9;
bool within(Ray ray, vec3 lo, vec3 hi, out float t0, out float t1) {
    vec3 a = (lo - ray.origin) / ray.direction, b = (hi - ray.origin) / ray.direction, m = min(a, b), M = max(a, b);
    t0 = max(max(m.x, m.y), max(m.z, 0.0)); t1 = min(min(M.x, M.y), M.z);
    return t0 < t1;
}
void slab(Ray ray, vec3 lo, vec3 hi, float id, inout Thing best) {
    vec3 a = (lo - ray.origin) / ray.direction, b = (hi - ray.origin) / ray.direction, m = min(a, b), M = max(a, b);
    float t = max(max(m.x, m.y), m.z);
    if (t < 0.01 || t > min(min(M.x, M.y), M.z) || t > best.t) return;
    vec3 n = t == m.x ? vec3(-sign(ray.direction.x), 0, 0) : t == m.y ? vec3(0, -sign(ray.direction.y), 0) : vec3(0, 0, -sign(ray.direction.z));
    best = Thing(t, ray.origin + ray.direction * t, n, id, 0.0);
}
void walls(Ray ray, inout Thing best) {
    slab(ray, vec3(-1.36, 0.62, 0.36), vec3(-0.80, 0.74, 3.3), 1.0, best);
    slab(ray, vec3(0.80, 0.62, 0.36), vec3(1.78, 0.74, 3.3), 1.0, best);
    slab(ray, vec3(-0.80, 0.62, 0.36), vec3(0.80, 0.74, 1.50), 1.0, best);
    slab(ray, vec3(-0.80, 0.62, 2.56), vec3(0.80, 0.74, 3.3), 1.0, best);
    slab(ray, vec3(-1.38, 0.50, 0.36), vec3(-1.28, 0.76, 3.3), 1.0, best);
    slab(ray, vec3(-1.38, -2.8, 0.36), vec3(-1.28, -0.54, 3.3), 1.0, best);
    slab(ray, vec3(-1.38, -0.54, 2.86), vec3(-1.28, 0.50, 3.3), 1.0, best);
    slab(ray, vec3(1.73, -2.8, 0.36), vec3(1.83, 0.76, 3.3), 1.0, best);
    slab(ray, vec3(-1.38, -2.95, 0.36), vec3(1.8, -2.82, 3.3), 1.0, best);
    slab(ray, vec3(-1.38, -2.8, 2.98), vec3(1.8, 0.72, 3.1), 1.0, best);
    slab(ray, vec3(-1.38, -2.8, 0.7), vec3(1.8, 0.70, 0.80), 1.0, best);
    for (int k = 0; k < 4; k++) { float x = -1.35 + 0.9 * float(k); slab(ray, vec3(x - 0.05, -2.8, 2.84), vec3(x + 0.05, 0.62, 3.0), 2.0, best); }
    // The frame, the bars, the sill.
    slab(ray, vec3(-0.88, 0.565, 1.46), vec3(-0.79, 0.70, 2.64), 2.0, best);
    slab(ray, vec3(0.79, 0.565, 1.46), vec3(0.88, 0.70, 2.64), 2.0, best);
    slab(ray, vec3(-0.80, 0.565, 2.55), vec3(0.80, 0.70, 2.64), 2.0, best);
    slab(ray, vec3(-0.414, 0.625, 1.50), vec3(-0.386, 0.66, 2.56), 2.0, best);
    slab(ray, vec3(0.386, 0.625, 1.50), vec3(0.414, 0.66, 2.56), 2.0, best);
    slab(ray, vec3(-0.80, 0.628, 2.365), vec3(0.80, 0.655, 2.391), 2.0, best);
    slab(ray, vec3(-0.96, 0.29, 1.455), vec3(0.96, 0.64, 1.50), 2.0, best);
    slab(ray, vec3(-0.80, 0.60, 1.49), vec3(0.80, 0.72, 1.515), 2.0, best);
}
// Outside: a roof, boards on piles along the shore.
void porchOf(Ray ray, inout Thing best) {
    slab(ray, vec3(-1.75, -3.2, 3.10), vec3(2.15, 1.25, 3.20), 2.0, best);
    slab(ray, vec3(-1.75, 1.21, 3.02), vec3(2.15, 1.27, 3.22), 2.0, best);
    slab(ray, vec3(-12.0, 0.74, 0.30), vec3(12.0, 2.30, 0.40), 1.0, best);
    slab(ray, vec3(-12.0, -4.0, -0.4), vec3(12.0, 0.74, 0.36), 1.0, best);
    for (int k = 0; k < 9; k++) limb(ray, vec3(-7.9 + 1.9 * float(k), 2.40, -0.6), vec3(-7.9 + 1.9 * float(k) + 0.03 * sin(float(k) * 2.0), 2.40, 0.75 + 0.35 * fract(float(k) * 0.618)), 0.115, best, 2.0);
    for (int k = 0; k < 2; k++) limb(ray, vec3(k == 0 ? -1.6 : 1.95, 1.12, 0.4), vec3(k == 0 ? -1.6 : 1.95, 1.12, 3.1), 0.055, best, 2.0);
}
void shapes(Ray ray, inout Thing best, int steps) {
    for (int k = 0; k < SHAPES; k++) {
        if (k == 5 && chairs < 0.5 || k == 4 && chairs < -0.5) continue;
        if (k == 6 && hands < 0.5) continue;
        if (k > 6 && float(k) > 6.5 + people) continue;
        vec3 lo, hi; float t0, t1, id;
        boundsOf(k, lo, hi);
        if (!within(ray, lo, hi, t0, t1) || t0 > best.t) continue;
        float t = t0;
        for (int i = 0; i < steps; i++) {
            float d = shapeOf(k, ray.origin + ray.direction * t, id);
            if (d < 0.0006 + 0.0004 * t) {
                if (t >= best.t) break;
                vec3 p = ray.origin + ray.direction * t; float o;
                vec2 e = vec2(0.0008, -0.0008);
                vec3 n = normalize(e.xyy * shapeOf(k, p + e.xyy, o) + e.yyx * shapeOf(k, p + e.yyx, o) + e.yxy * shapeOf(k, p + e.yxy, o) + e.xxx * shapeOf(k, p + e.xxx, o));
                best = Thing(t, p, n, id, float(k));
                break;
            }
            t += d;
            if (t > t1) break;
        }
    }
}
// How much of the light of the flame comes to a place.
float flameOn(vec3 p) {
    vec3 d = FLAME - p; float far = length(d); d /= far;
    Ray ray = Ray(p + d * 0.004, d);
    Thing th = Thing(far, vec3(0.0), vec3(0.0), 0.0, 0.0);
    slab(ray, vec3(-0.96, 0.29, 1.455), vec3(0.96, 0.64, 1.50), 2.0, th);
    slab(ray, vec3(-0.88, 0.565, 1.46), vec3(-0.79, 0.70, 2.64), 2.0, th);
    slab(ray, vec3(-0.414, 0.625, 1.50), vec3(-0.386, 0.66, 2.56), 2.0, th);
    for (int k = 0; k < 4; k++) { float x = -1.35 + 0.9 * float(k); slab(ray, vec3(x - 0.05, -2.8, 2.84), vec3(x + 0.05, 0.62, 3.0), 2.0, th); }
    if (th.id > 0.5) return 0.0;
    float open = 1.0;
    for (int k = 0; k < SHAPES; k++) {
        if (k == 3 || (k == 5 && chairs < 0.5) || (k == 6 && hands < 0.5) || (k > 6 && float(k) > 6.5 + people)) continue;
        vec3 lo, hi; float t0, t1, id;
        boundsOf(k, lo, hi);
        if (!within(ray, lo, hi, t0, t1) || t0 > far) continue;
        t1 = min(t1, far - 0.03);
        float t = max(t0, 0.003);
        for (int i = 0; i < 16; i++) {
            float s = shapeOf(k, ray.origin + d * t, id);
            open = min(open, clamp(0.5 + 0.5 * s / (0.012 * t / far * (far - t) + 0.0012) , 0.0, 1.0));
            t += clamp(s, 0.004, 0.05);
            if (open < 0.02 || t > t1) break;
        }
    }
    return open;
}
// What brass sees: the boards in the light of the flame, the sill, and the window with the last red line in it.
vec3 boardsAt(float u, float v) {
    float board = floor(u / 0.17), seam = abs(fract(u / 0.17) - 0.5) * 2.0, g = fbm(vec2(u * 14.0 + board * 7.0, v * 1.4 + board * 3.0), 3);
    return mix(vec3(0.060, 0.036, 0.021), vec3(0.190, 0.116, 0.066), smoothstep(-0.4, 0.45, g)) * (0.7 + 0.6 * hash(vec2(board, 3.0))) * (smoothstep(1.0, 0.86, seam) * 0.85 + 0.15);
}
vec3 roomSeen(vec3 p, vec3 r) {
    vec3 t = (mix(vec3(-1.28, -2.8, 0.8), vec3(1.73, 0.62, 2.92), step(vec3(0.0), r)) - p) / r;
    float far = min(min(t.x, t.y), t.z), sillAt = (1.502 - p.z) / r.z;
    vec3 h = p + r * far, n = far == t.x ? vec3(-sign(r.x), 0.0, 0.0) : far == t.y ? vec3(0.0, -sign(r.y), 0.0) : vec3(0.0, 0.0, -sign(r.z)), wood;
    vec3 q = p + r * sillAt;
    if (sillAt > 0.0 && sillAt < far && abs(q.x) < 0.96 && q.y > 0.29) { h = q; n = UP; wood = boardsAt(q.y * 1.7, q.x); }
    else if (n.y < -0.5 && abs(h.x) < 0.8 && h.z > 1.50 && h.z < 2.56) {
        float bar = min(min(abs(abs(h.x) - 0.40), abs(h.z - 2.378)), min(0.8 - abs(h.x), min(h.z - 1.5, 2.56 - h.z)));
        if (bar > 0.02) return r.z > 0.0 ? skyLight(r, 0.006) : skyLight(vec3(r.xy, -r.z + 0.03), 0.06) * 0.30;
        wood = vec3(0.10, 0.065, 0.04);
    } else {
        wood = n.x != 0.0 ? boardsAt(h.y, h.z) : boardsAt(h.x, n.y != 0.0 ? h.z : h.y);
        if (n.z < -0.5) wood *= mix(0.25, 1.0, smoothstep(0.05, 0.09, abs(mod(h.x + 1.8, 0.9) - 0.45)));
    }
    vec3 l = FLAME - h; float d2 = dot(l, l);
    vec3 c = wood * heat(2250.0) * flicker * (0.95 * max(dot(n, l) / sqrt(d2), 0.0) / (d2 + 0.02) + 0.02);
    // The flame itself, in its glass.
    vec3 k = FLAME - p; float tk = max(dot(k, r), 0.0), off = length(k - r * tk);
    return c + heat(2100.0) * flicker * (9.0 * smoothstep(0.016, 0.008, off) + 0.6 * exp(-off * off * 420.0)) * step(0.02, tk);
}
vec4 roomLight(Ray ray, Hit hit) {
    Surface s; float id = hit.id, wet = 0.0;
    vec3 p = hit.p;
    if (id < 1.5) {
        // Boards that stand, old and wet. On the floor they lie.
        bool flat_ = abs(hit.n.z) > 0.6;
        float u = flat_ ? p.x : abs(hit.n.x) > 0.6 ? p.y : p.x, v = flat_ ? p.y : p.z, board = floor(u / 0.17), seam = abs(fract(u / 0.17) - 0.5) * 2.0;
        float g = fbm(vec2(u * 30.0 + board * 7.0, v * 1.7 + board * 3.1), 5), k = fbm(vec2(u * 7.0, v * 0.7 + board), 3);
        vec3 wood = mix(vec3(0.060, 0.036, 0.021), vec3(0.200, 0.122, 0.068), smoothstep(-0.4, 0.45, g + 0.5 * k)) * (0.75 + 0.5 * hash(vec2(board, 3.0)));
        wood *= smoothstep(1.0, 0.90, seam) * 0.85 + 0.15;
        // From far away the boards are one gray wall.
        if (porch > 0.5) wood = mix(wood, vec3(0.105, 0.078, 0.056) * (smoothstep(1.0, 0.86, seam) * 0.4 + 0.6), 0.40 * smoothstep(8.0, 30.0, hit.t));
        // Wet and dark at the foot, with streaks of rain from the roof. Under the boards it is dark.
        if (porch > 0.5 && p.y > 0.60) {
            wood *= mix(0.42, 1.0, smoothstep(0.35, 1.5, p.z + 0.5 * fbm(vec2(u * 3.0, 1.0), 3))) * (0.72 + 0.5 * fbm(vec2(u * 9.0, v * 0.5), 4) + 0.2);
            if (p.z < 0.30) wood = vec3(0.012, 0.010, 0.009);
        }
        wet = smoothstep(-0.05, 0.35, fbm(vec2(u * 2.0, v * 0.9) + 5.0, 4));
        s = surface(wood * (1.0 - 0.40 * wet), mix(0.72, 0.24, wet));
        float e = 0.9 * smoothstep(0.80, 1.0, seam) * sign(fract(u / 0.17) - 0.5);
        hit.n = normalize(hit.n + (flat_ || abs(hit.n.x) <= 0.6 ? vec3(e, 0.0, 0.0) : vec3(0.0, e, 0.0)) * 0.5);
        hit.n = bumped(hit.n, p * vec3(1.0, 1.0, 0.25), 60.0, 0.05);
    } else if (id < 2.5) {
        float g = fbm(vec3(p.x * 5.0, p.y * 40.0, p.z * 5.0), 4);
        wet = smoothstep(-0.1, 0.3, fbm(p.xy * 6.0, 4));
        s = surface(mix(vec3(0.050, 0.032, 0.020), vec3(0.135, 0.085, 0.050), smoothstep(-0.4, 0.4, g)), mix(0.55, 0.16, wet * step(0.6, hit.n.z)));
        hit.n = bumped(hit.n, p, 50.0, 0.03);
    } else if (id < 3.5) {
        float dull = smoothstep(-0.1, 0.5, fbm(p * 14.0, 4));
        float scratch = fbm(p * vec3(60.0, 60.0, 9.0), 4), dirt = smoothstep(0.05, 0.4, fbm(p * 22.0 + 5.0, 4));
        s = surface(mix(vec3(0.93, 0.68, 0.33), vec3(0.36, 0.22, 0.10), dull * 0.8) * (1.0 - 0.75 * dirt), 0.16 + 0.22 * dull + 0.2 * dirt, 1.0);
        hit.n = bumped(hit.n, p, 24.0, 0.005); hit.n = bumped(hit.n, p * vec3(1.0, 1.0, 0.2), 260.0, 0.02 * scratch + 0.01);
        vec3 k = p - vec3(-0.262, 0.42, 2.44);
        if (engraved > 0.0 && length(k) < 0.16) {
            k.xz = turn(k.xz - vec2(0.0, 0.10), swing) + vec2(0.0, 0.10);
            vec2 at = vec2(atan(k.x, -k.y) * 0.062, k.z + 0.012);
            float w = word(at), e = 0.0012; vec2 slope = vec2(word(at + vec2(e, 0.0)) - w, word(at + vec2(0.0, e)) - w) / e;
            float in_ = smoothstep(0.0008, -0.0012, w), rim = in_ * (1.0 - smoothstep(-0.0012, -0.0035, w));
            s.color = mix(s.color, s.color * 0.02, in_); s.rough = mix(s.rough, 0.7, in_);
            hit.n = normalize(hit.n + rim * vec3(slope.x, 0.0, slope.y) * 1.3);
        }
    } else if (id < 4.5) s = surface(vec3(0.40, 0.34, 0.26) * (0.7 + 0.5 * fbm(p * 30.0, 3)), 0.30, 1.0);
    else if (id < 5.5) {
        vec3 q = p - SLATE;
        q.yz = turn(q.yz, -0.05); q.xy = turn(q.xy, 0.22);
        float dust = 0.5 + 0.5 * fbm(q.xz * 26.0 + 3.0, 4), wipe = smoothstep(-0.2, 0.5, fbm(vec2(q.x * 6.0 + q.z * 3.0, q.z * 22.0 - q.x * 5.0), 4));
        s = surface(vec3(0.030, 0.031, 0.031) + 0.030 * wipe * dust, 0.55);
        vec4 mark = chalk(q.xz);
        float grainy = smoothstep(0.20, 0.62, valueNoise(q.xz * 420.0) * 0.6 + valueNoise(q.xz * 170.0) * 0.5);
        s.color = mix(s.color, vec3(0.78, 0.76, 0.70), mark.a * (0.35 + 0.65 * grainy));
    } else if (id < 6.5) s = surface(vec3(0.26, 0.18, 0.10) * (0.7 + 0.5 * sin(p.z * 900.0 + atan(p.y - 0.42, p.x + 0.262) * 2.0)), 0.9);
    else if (id < 7.5) s = surface(mix(vec3(0.035, 0.020, 0.012), vec3(0.11, 0.062, 0.034), 0.5 + 0.5 * fbm(p * vec3(9.0, 9.0, 60.0).zyx, 4)), 0.32);
    else if (id < 8.5) s = surface(vec3(0.035), 0.45, 0.6);
    else if (id < 9.5) {
        // Skin: folds, pores, and more red where it is thin.
        float folds = fbm(p * vec3(70.0, 70.0, 70.0), 4), warm = fbm(p * 24.0, 3);
        s = surface(mix(vec3(0.170, 0.088, 0.056), vec3(0.215, 0.098, 0.066), 0.5 + warm) * (0.82 + 0.4 * folds), 0.46);
        hit.n = bumped(hit.n, p, 420.0, 0.045); hit.n = bumped(hit.n, p * vec3(1.0, 1.0, 0.6), 110.0, 0.05);
    } else if (id < 12.5) { s = surface(vec3(0.034, 0.031, 0.030) * (0.7 + 0.5 * noise(p * 300.0)) * (0.85 + 0.3 * fbm(p * 14.0, 3)), 0.85); hit.n = bumped(hit.n, p, 160.0, 0.10); hit.n = bumped(hit.n, p, 18.0, 0.06); }
    else if (id < 13.5) { s = surface(vec3(0.030, 0.019, 0.013), 0.38); hit.n = bumped(hit.n, p * vec3(1.0, 1.0, 0.25), 320.0, 0.18); }
    else { s = surface(vec3(0.17, 0.145, 0.115) * (0.75 + 0.35 * sin(p.z * 420.0) * sin(p.x * 420.0)), 0.95); hit.n = bumped(hit.n, p, 200.0, 0.14); }
    float open = 0.45 + 0.55 * smoothstep(0.0, 0.14, min(abs(p.y - 0.62), 1.0) + (abs(hit.n.y) > 0.5 ? 1.0 : 0.0));
    float f = flicker;
    float shut = porch > 0.5 && (p.y > 0.73 || p.z > 3.0) || p.y > 0.70 && hit.n.y > 0.5 || p.x < -1.36 && hit.n.x < -0.5 || p.x > 1.80 || p.z > 3.0 ? 0.0 : 1.0;
    vec3 c = shut * lamp(s, hit, ray, FLAME, heat(2250.0) * 0.95 * f, 3.0) * flameOn(p + hit.n * 0.003);
    // What the boards give back, and the last light from the window.
    if (id > 2.5 && id < 4.5) c += 1.9 * s.color * roomSeen(p, glossy(ray.direction, hit.n, s.rough * 0.45, 3)) * mix(0.65, 1.0, fresnel(max(dot(hit.n, -ray.direction), 0.0), 0.5));
    else c += around(s, hit, ray, vec3(0.032, 0.017, 0.008) * f, vec3(0.050, 0.025, 0.011) * f, vec3(0.030, 0.015, 0.006) * f) * shut * open * mix(0.35, 1.0, smoothstep(3.6, 0.6, length(p - FLAME)));
    vec3 toWindow = normalize(vec3(0.0, 0.9, 2.05) - p);
    c += s.color * (vec3(0.30, 0.060, 0.018) * dusk + PEWTER * 0.05 * moonlit) * max(dot(hit.n, toWindow), 0.0) * open * smoothstep(1.4, 0.0, length(p.xz - vec2(0.0, 2.0)));
    // From outside, the room glows and who is in it is dark. The hut has the lamps on the sea and the moon.
    if (outGlow > 0.0) {
        bool inRoom = p.y < 0.61 && p.x > -1.285 && p.x < 1.735 && p.z < 2.99 && p.y > -2.83;
        if (id > 8.5 && handDark < 0.5) c *= inRoom ? 0.16 : id < 9.5 ? 0.10 : 0.30;
        if (inRoom && id < 2.5) c += s.color * heat(2150.0) * 1.9 * f * smoothstep(3.9, 0.4, length(p - vec3(-0.5, -0.9, 2.2)));
        if (!inRoom) s.rough = max(s.rough, 0.62);
        if (!inRoom) c += (shade(s, hit, ray, toMoon, PEWTER * (id < 2.5 ? 0.34 : 0.55)) * (id > 8.5 && id < 9.5 ? 0.12 : 1.0) + s.color * PEWTER * 0.03) * moonlit * (hit.p.z < 3.0 && hit.p.y < 1.2 && hit.p.z > 2.86 ? 0.4 : 1.0) + s.color * GOLD * 0.10 * outGlow * max(hit.n.y, 0.0);
        // The light of the window on the boards.
        if (!inRoom && hit.n.z > 0.5) c += s.color * heat(2250.0) * 1.0 * f * smoothstep(1.6, 0.3, abs(p.x)) * smoothstep(2.6, 1.0, p.y) * smoothstep(0.74, 1.1, p.y);
    }
    // A lamp on the sea, as bright as it is near: it comes in through the window.
    if (seaLamp > 0.0) {
        if (id < 2.5) s.rough = max(s.rough, 0.55);
        vec3 l = normalize(seaLampAt - p); float edge = 1.0 - abs(dot(hit.n, ray.direction));
        c += (shade(s, hit, ray, l, GOLD * seaLamp) + s.color * GOLD * seaLamp * 0.5 * edge * edge * edge * step(0.0, dot(hit.n, l) + 0.25)) * smoothstep(0.95, 0.75, abs(p.x)) * step(1.30, p.z) * step(p.z, 2.62);
    }
    // Against the light: a hand is dark, with a thin line of the moon and of the hut.
    if (handDark > 0.0 && (id > 8.5 && id < 12.5)) {
        float edge = 1.0 - abs(dot(hit.n, ray.direction)), e3 = edge * edge * edge;
        c = c * (1.0 - handDark) + s.color * vec3(0.012, 0.010, 0.009) + (PEWTER * moonlit * 1.6 * max(dot(hit.n, normalize(toMoon + vec3(0.0, -0.35, 0.10))) + 0.25, 0.0) + GOLD * 0.55 * max(dot(hit.n, normalize(vec3(0.9, -0.2, -0.1))), 0.0)) * e3 * 0.42;
    }
    if (lantern > 0.0) { vec3 k = handOf(who) + vec3(0.0, 0.012, -0.235); k.xy = turn(k.xy, facing); c += lamp(s, hit, ray, walker + k, GOLD * lantern * (id > 8.5 && id < 9.5 && outGlow > 0.5 ? 0.10 : id > 8.5 ? 0.35 : 1.1), id > 8.5 ? 1.5 : 2.8); }
    return vec4(c, 1.0);
}
// The flame and its glass, in front of what is behind it.
vec3 flameGlow(Ray ray, float t) {
    vec3 c = vec3(0.0);
    vec3 o = ray.origin - FLAME; float tt = -dot(o, ray.direction);
    if (tt < 0.0 || tt > t + 0.05) return c;
    vec3 q = o + ray.direction * tt;
    float w = 0.0080 * sqrt(max(0.0, 1.0 - pow((q.z - 0.004) / 0.026, 2.0))) * (1.0 - 0.45 * smoothstep(0.0, 0.028, q.z));
    float h = length(vec2(dot(q.xy, normalize(vec2(-ray.direction.y, ray.direction.x))), 0.0));
    c += heat(2100.0) * flicker * 22.0 * smoothstep(0.0025, -0.0035, h - w) * step(abs(q.z - 0.004), 0.027);
    c += heat(1750.0) * flicker * (0.0016 / (dot(q, q) + 0.0012)) * 0.22;
    // The glass: a thin bright edge.
    float gz = q.z + 0.235;
    if (gz > 0.17 && gz < 0.37) {
        float r = 0.030 + 0.016 * smoothstep(0.17, 0.215, gz) * smoothstep(0.31, 0.22, gz) ;
        c += heat(2000.0) * flicker * 0.16 * smoothstep(0.004, 0.0, abs(h - r + 0.002));
        c += vec3(0.010, 0.006, 0.003) * smoothstep(r, r - 0.004, h);
    }
    return c;
}
// Rain on the window. xy: how the drops bend what is behind them, z: how much of a drop, w: how clear the mist is wiped.
vec4 rainOn(vec2 p) {
    vec2 bend = vec2(0.0); float drop = 0.0, clear_ = 0.0;
    // Drops that sit: three sizes.
    for (int k = 0; k < 3; k++) {
        float s = k == 0 ? 26.0 : k == 1 ? 60.0 : 130.0;
        vec2 u = p * s + float(k) * 17.3, c = floor(u);
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
            vec2 o = c + vec2(i, j); vec3 h = hash3(vec3(o, float(k)));
            if (h.z > (k == 0 ? 0.26 : k == 1 ? 0.30 : 0.22)) continue;
            vec2 q = u - o - 0.2 - 0.6 * h.xy; q.x += 0.10 * noise(q * 3.0 + h.xy * 20.0); q.y *= q.y > 0.0 ? 0.80 : 1.1;
            float r = (0.12 + 0.24 * fract(h.z * 37.0)), d = length(q) / r;
            if (d < 1.0) { bend = q / r * (0.5 + 0.5 * d * d); drop = 1.0 - d * d * d * d; clear_ = 1.0; }
        }
    }
    // Drops that run down, and wipe a way through the mist.
    for (int k = 0; k < 2; k++) {
        float w = k == 0 ? 0.115 : 0.071, col = floor(p.x / w + float(k) * 0.37), h = hash(vec2(col, float(k) + 5.0)), h2 = hash(vec2(col, float(k) + 9.0));
        if (h > 0.62) continue;
        float y = fract(-time * (0.020 + 0.045 * h2) - h * 7.0 + p.y * 0.0), at = 1.48 + 1.15 * y, wob = 0.012 * noise(vec2(p.y * 9.0, col)) + 0.005 * noise(vec2(p.y * 31.0, col));
        vec2 q = vec2(p.x - (col + 0.5 - float(k) * 0.37) * w - wob, p.y - at);
        float tail = smoothstep(0.0085, 0.004, abs(q.x)) * step(0.0, q.y) * smoothstep(0.9, 0.0, q.y);
        clear_ = max(clear_, tail);
        float d = length(q * vec2(1.0, q.y > 0.0 ? 0.55 : 1.0)) / 0.0085;
        if (d < 1.0) { bend = q / 0.0085; drop = 1.0 - d * d * d; clear_ = 1.0; }
        // Beads that it leaves behind.
        vec2 b = vec2(q.x, mod(p.y * 42.0 + col, 1.0) - 0.5) / vec2(1.0, 42.0);
        float e = length(b) / (0.0035 * (0.5 + 0.8 * hash(vec2(floor(p.y * 42.0 + col), col))));
        if (e < 1.0 && q.y > 0.0 && q.y < 0.6) { bend = b / 0.0035; drop = max(drop, 1.0 - e * e * e); clear_ = 1.0; }
    }
    return vec4(bend, drop, clear_);
}
`
