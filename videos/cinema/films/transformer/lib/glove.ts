// The hand of the keeper, in a leather glove, around a lamp glass. The axis of the glass is z, and the arm goes to +x and up.
import { field3d, type Pose3D, type Vec3 } from 'vizmatic/stage'

/** `arm` is the way of the arm from the hand, and `left` is the other hand: its arm goes to -x. */
export const glove = (place: (t: number) => Pose3D, r = 0.045, o: { arm?: Vec3; left?: boolean } = {}) => { const A = o.arm ?? [0.74, 0.16, 0.50], n = Math.hypot(...A), d = A.map((v) => v / n) as unknown as Vec3, dir = `vec3(${d.map((v) => v.toFixed(4)).join(', ')})`, flip = o.left ? 'p.x = -p.x;' : '', S = o.left ? -1 : 1, far = d.map((v) => v * 0.78 + Math.sign(v) * 0.09); return field3d({
    distance: `
    float arc(vec3 p, float z, float a0, float a1, float R, float w, float tilt) {
        float a = atan(p.y, p.x); float b = clamp(a, a0, a1);
        vec3 c = vec3(cos(b) * R, sin(b) * R, z + tilt * (b - a0));
        return length(p - c) - w;
    }
    float map(vec3 p) {
        ${flip}
        float R = ${r.toFixed(3)} + 0.013, d = 1e3;
        // Four fingers come around the front, and the thumb around the back.
        for (int j = 0; j < 4; j++) {
            float z = 0.044 - float(j) * 0.0265;
            d = smin(d, arc(p, z, -2.75 + 0.10 * float(j), -0.35, R, 0.0128 - 0.0008 * float(j), -0.004), 0.004);
        }
        d = smin(d, arc(p, 0.030, 0.30, 1.75, R + 0.003, 0.0150, 0.012), 0.006);
        // The back of the hand, the wrist and the sleeve.
        float palm = length((p - vec3(R + 0.016, -0.004, 0.004)) * vec3(1.35, 1.0, 0.78)) - 0.042;
        d = smin(d, palm, 0.016);
        vec3 wr = vec3(R + 0.03, 0.0, 0.01);
        d = smin(d, sdCapsule(p, wr, wr + ${dir} * 0.092, 0.031), 0.025);
        for (int j = 0; j < 4; j++) d = smin(d, length(p - vec3(R + 0.010, -0.020 + 0.001 * float(j), 0.044 - float(j) * 0.0265)) - 0.0165, 0.006);
        float along = dot(p - wr - ${dir} * 0.084, ${dir});
        float sleeve = sdCapsule(p, wr + ${dir} * 0.105, wr + ${dir} * 0.70, 0.047 + 0.03 * smoothstep(0.0, 0.5, along));
        sleeve = max(sleeve, -along) + 0.004 * sin(along * 70.0 + 3.0 * noise(p * 18.0)) * smoothstep(0.02, 0.12, along);
        d += 0.0008 * noise(p * 140.0);
        return min(d, sleeve) * 0.85;
    }`,
    paint: `mix(vec3(1.0), vec3(2.2, 2.1, 1.85), step(0.0, dot(vec3(p.x * ${S.toFixed(1)}, p.yz) - vec3(${(r + 0.043).toFixed(3)}, 0.0, 0.01) - ${dir} * 0.086, ${dir})) * 0.5)`,
    bound: [[Math.min(-0.09, S * (far[0]! + 0.09), S * -0.09), Math.min(-0.11, far[1]!), Math.min(-0.11, far[2]!)], [Math.max(0.09, S * (far[0]! + 0.09), S * -0.09), Math.max(0.11, far[1]!), Math.max(0.11, far[2]!)]], material: { color: '#2a231d', rough: 0.42 }, step: 0.8,
}, place) }
