// GLSL that two pictures share: the hand of the keeper in a leather glove, around a handle that stands on z.
// Meters. x is to the side of the arm, y away from us, z up.
export const HAND = /* glsl */ `
vec2 handOf(vec3 l3) {
    float far9 = length(l3 - vec3(0.10, -0.06, -0.10));
    if (far9 > 1.1) return vec2(far9 - 0.9, 2.0);
    float hand = length((l3 - vec3(0.034, 0.012, 0.0)) * vec3(1.0, 1.1, 0.72)) - 0.047;
    for (int j = 0; j < 4; j++) {
        float z = 0.048 - float(j) * 0.030; vec3 a0 = vec3(0.046, -0.026, z), a1 = vec3(-0.012, -0.040, z - 0.004), a2 = vec3(-0.036, -0.006, z - 0.006);
        hand = smin(hand, min(sdCapsule(l3, a0, a1, 0.0165), sdCapsule(l3, a1, a2, 0.0150)), 0.007);
    }
    hand = smin(hand, min(sdCapsule(l3, vec3(0.052, 0.0, 0.052), vec3(0.018, -0.034, 0.086), 0.0180), sdCapsule(l3, vec3(0.018, -0.034, 0.086), vec3(-0.022, -0.030, 0.082), 0.0155)), 0.008);
    hand = smin(hand, sdCapsule(l3, vec3(0.055, 0.01, -0.02), vec3(0.110, -0.05, -0.12), 0.036), 0.03);
    float along = clamp(dot(l3 - vec3(0.11, -0.05, -0.12), normalize(vec3(0.36, -0.28, -0.62))), 0.0, 1.2);
    float sleeve = sdCapsule(l3, vec3(0.118, -0.056, -0.134), vec3(0.50, -0.38, -0.80), 0.058 + 0.030 * smoothstep(0.0, 0.6, along));
    sleeve = max(sleeve, 0.01 - along);
    sleeve += 0.011 * sin(along * 26.0 + 2.5 * noise(l3 * 7.0)) * smoothstep(0.02, 0.2, along) + 0.006 * noise(l3 * 14.0);
    return hand < sleeve ? vec2(hand, 2.0) : vec2(sleeve, 4.0);
}
// Leather and its seams, and the wool of the sleeve.
Surface handSkin(vec3 l3, float id, inout vec3 n, vec3 p) {
    if (id > 3.0) { float weave = noise(l3 * vec3(60.0, 60.0, 90.0)); n = bumped(n, p, 160.0, 0.06); return surface(vec3(0.034, 0.033, 0.028) * (1.0 + 0.3 * weave), 0.62); }
    float seam = min(abs(l3.z - 0.033 + 0.4 * (l3.x - 0.03)), min(abs(l3.z - 0.003 + 0.3 * (l3.x - 0.03)), abs(l3.z + 0.027 + 0.2 * (l3.x - 0.03)))), stitch = smoothstep(0.0022, 0.0008, seam) * step(0.02, l3.x);
    n = normalize(bumped(n, p, 55.0, 0.06) + 0.25 * vec3(noise(l3 * 34.0), noise(l3 * 34.0 + 5.0), noise(l3 * 34.0 + 9.0)) * smoothstep(0.03, 0.0, seam));
    return surface(mix(vec3(0.030, 0.022, 0.017), vec3(0.13, 0.11, 0.08), stitch * step(0.45, fract(l3.x * 160.0))), 0.38);
}`
