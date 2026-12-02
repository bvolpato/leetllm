// The one who comes: a coat black as ink, with its hood up. In its own place, x is to its right, y is ahead of it, z is up, and
// it is 1.74 m high. It is never seen from in front. Cloth folds are in the shape, and the weave is in the light.
export const COAT = `
float bump_(float x) { return exp(-x * x); }
float limb(vec3 p, vec3 a, vec3 b, float ra, float rb) { vec3 q = p - a, d = b - a; float h = clamp(dot(q, d) / dot(d, d), 0.0, 1.0); return length(q - d * h) - mix(ra, rb, h); }
// A sleeve has rings of cloth that gather at the elbow, and a straight cuff with a seam.
float sleeve(vec3 p, vec3 a, vec3 m, vec3 b, float fine, float seed) {
    float d1 = limb(p, a, m, 0.090, 0.073), d2 = smax(limb(p, m, b, 0.073, 0.060), dot(p - b, normalize(b - m)) - 0.012, 0.006), d = smin(d1, d2, 0.035);
    if (d > 0.06 || fine <= 0.0) return d;
    // Both parts of the arm have folds, and at the elbow one goes over into the other.
    float la = length(m - a), lb = length(b - m), disp = 0.0, over = smoothstep(-0.03, 0.03, d1 - d2);
    vec3 x = normalize(cross(m - a, b - m) + vec3(0.0004, 0.0, 0.0));
    float bent = 1.0 - dot(m - a, b - m) / (la * lb);
    for (int k = 0; k < 2; k++) {
        float part_ = k == 0 ? 1.0 - over : over;
        if (part_ < 0.01) continue;
        vec3 v = (k == 0 ? m - a : b - m) / (k == 0 ? la : lb), q = p - (k == 0 ? a : m), y = cross(x, v);
        float along = (k == 0 ? 0.0 : la) + dot(q, v), ang = atan(dot(q, x), dot(q, y)), gather = bump_((along - la) / 0.085) + 0.6 * smoothstep(la + lb - 0.14, la + lb, along);
        // Rings of thick cloth: long, soft, and few. On the inside of the elbow they are deep.
        float f = forms(vec2(along * 0.80 + seed + 0.10 * sin(ang * 0.8 + seed * 9.0), ang * 0.055 + seed)).w, g = forms(vec2(along * 1.6 + 0.08 * ang + seed * 3.0, ang * 0.05)).x;
        disp += part_ * ((0.016 + 0.030 * gather) * (0.85 * f + 0.35 * g) + 0.007 * bent * bump_((along - la) / 0.07) * sin((along - la) * 150.0 + 2.0 * cos(ang)) * smoothstep(0.9, -0.5, cos(ang)));
        // The cuff is turned up, and it has a seam.
        disp += part_ * (0.006 * smoothstep(la + lb - 0.072, la + lb - 0.066, along) - 0.004 * bump_((along - la - lb + 0.070) / 0.004));
    }
    return d - disp;
}
// Where a leg is in its walk: it stands and goes back under the body at the speed of the road, and then it swings. y is how far it is lifted.
vec2 legOf(float b) { b = fract(b); if (b < 0.5) return vec2(1.0 - 4.0 * b, 0.0); float u = (b - 0.5) * 2.0; return vec2(-1.0 + 2.0 * u * u * (3.0 - 2.0 * u), sin(3.14159 * u)); }
// beat is where it is in its walk, 0 to 1, and gait how much it walks. wrist is where its left wrist is when it reaches. head is where the hood turns to (around, up).
struct Man { float beat; float gait; vec3 wrist; float reaching; vec2 head; float fine; float hand_; };
float shape(vec3 p, Man m, out float part) {
    float w = m.gait, a = 6.28318 * m.beat, s = sin(a), c = cos(a);
    vec3 q = p;
    q.x -= 0.022 * s * w;
    q.z -= (0.016 * cos(2.0 * a) - 0.010) * w;
    // It leans into its walk.
    q.y -= 0.035 * (q.z - 0.9) * w;
    float z = q.z, hem = smoothstep(1.10, 0.36, z), ang = atan(q.x, -q.y);
    // The coat is one bell from the shoulders to the shins. The leg that goes pushes it, and the hem comes later.
    float R = mix(0.190, 0.258, smoothstep(1.475, 1.28, z)) - 0.012 * smoothstep(1.25, 1.02, z) + 0.080 * smoothstep(1.0, 0.36, z);
    float folds = hem * (0.016 * sin(ang * 7.0 + 1.3 * sin(z * 3.0)) + 0.010 * sin(ang * 13.0 + 2.0)) + hem * w * (0.022 * cos(ang - 1.57) * s + 0.018 * cos(ang + 1.2) * sin(a - 0.9));
    float body = (length(vec2(q.x, q.y * mix(1.42, 1.15, hem))) - R - folds) * 0.68;
    if (m.fine > 0.0 && body < 0.06) {
        // The weight of the coat pulls long folds from the shoulder blades.
        float big = forms(vec2(ang * 0.10 + 0.05 * z, z * 0.16)).w, mid = forms(vec2(ang * 0.17 - 0.10 * z, z * 0.30 + 0.4)).x;
        body -= (0.044 * big + 0.020 * mid) * smoothstep(1.48, 1.25, z);
        // A seam goes down the back, and the two sides of the cloth are drawn to it.
        float seam = abs(q.x + 0.004 * sin(z * 9.0));
        body += (0.0030 * smoothstep(0.006, 0.0, seam) - 0.0022 * bump_((seam - 0.012) / 0.007)) * step(q.y, 0.0) * step(z, 1.335);
        // A half belt holds it, and a hem ends it.
        float belt = max(abs(z - 1.075 - 0.012 * q.x * q.x * 20.0) - 0.026, abs(q.x) - 0.125);
        body -= 0.0085 * smoothstep(0.004, -0.004, belt) * step(q.y, 0.0);
        body -= 0.004 * smoothstep(0.450, 0.440, z) - 0.003 * bump_((z - 0.452) / 0.004);
    }
    body = smax(body, z - 1.435, 0.10);
    body = smax(body, 0.40 + 0.016 * sin(ang * 7.0) + 0.02 * w * cos(ang + 1.2) * sin(a - 0.9) - z, 0.02);
    if (m.fine > 0.0) body = smax(body, -max(max(abs(q.x + 0.02) - 0.008 - 0.02 * hem, q.y), z - 0.72), 0.02);
    float d = body;
    part = 1.0;
    // Shoulders slope down from the neck.
    float sh = min(limb(q, vec3(0.0, -0.010, 1.445), vec3(-0.178, -0.005, 1.385), 0.062, 0.080), limb(q, vec3(0.0, -0.010, 1.445), vec3(0.178, -0.005, 1.385), 0.062, 0.080));
    d = smin(d, sh, 0.08);
    // Arms.
    vec3 sr = vec3(0.205, 0.0, 1.385), er = vec3(0.262, -0.030 + 0.10 * s * w, 1.105), hr = vec3(0.258, 0.05 + 0.20 * s * w, 0.865);
    vec3 sl = vec3(-0.205, 0.0, 1.385), el = vec3(-0.262, -0.030 - 0.10 * s * w, 1.105), hl = vec3(-0.258, 0.05 - 0.20 * s * w, 0.865);
    if (m.reaching > 0.0) {
        vec3 to = m.wrist, v = to - sl; float l = min(length(v), 0.585);
        v = normalize(v) * l; to = sl + v;
        float up = sqrt(max(0.0, 0.295 * 0.295 - 0.25 * l * l));
        vec3 bend = normalize(vec3(-0.55, -0.35, -0.85)); bend = normalize(bend - v * dot(bend, v) / (l * l));
        el = mix(el, sl + 0.5 * v + bend * up, min(1.0, m.reaching * 1.5)); hl = to;
    }
    float arm = min(sleeve(q, sr, er, hr, m.fine, 0.13), sleeve(q, sl, el, hl, m.fine, 0.57));
    vec3 fr = normalize(hr - er), fl = normalize(hl - el);
    // The seam where a sleeve is set in.
    float join = 0.030;
    d = smin(d, arm, join);
    // Hands in black gloves.
    float hand_ = limb(q, hr, hr + fr * 0.105, 0.043, 0.034);
    if (m.hand_ > 0.5) hand_ = min(hand_, limb(q, hl, hl + fl * 0.105, 0.043, 0.034));
    if (hand_ < d) { d = hand_; part = 2.0; }
    // The hood: its top is a soft point that falls back a little.
    vec3 h = q - vec3(0.0, 0.012, 1.555);
    h.xy = turn(h.xy, -m.head.x); h.yz = turn(h.yz, -m.head.y);
    float hood = sdEllipsoid(h - vec3(0.0, 0.0, 0.050), vec3(0.122, 0.148, 0.160));
    hood = smin(hood, limb(h, vec3(0.0, -0.040, 0.150), vec3(0.0, -0.115, 0.150), 0.062, 0.022), 0.08);
    float fold = atan(h.x, -h.y);
    hood = smin(hood, limb(q, vec3(-0.060, -0.020, 1.452), vec3(0.060, -0.020, 1.452), 0.078, 0.078), 0.040);
    if (hood < 0.06 && m.fine > 0.0) {
        float crease = forms(vec2(fold * 0.10 + 0.25 * h.z, h.z * 0.55 + 0.2)).y, neck = bump_((h.z + 0.085) / 0.05);
        hood -= 0.012 * (crease - 0.1) * (0.6 + 0.9 * neck) + 0.012 * neck * forms(vec2(fold * 0.05, h.z * 1.5 + 0.03 * sin(fold * 2.0))).y;
        // The seam from the brow to the neck, with the cloth of its two sides drawn to it.
        float seam = abs(h.x + 0.003 * sin(h.z * 30.0));
        hood += 0.0032 * smoothstep(0.006, 0.0, seam) - 0.0025 * bump_((seam - 0.012) / 0.008);
    }
    // It is open in front, and its edge is as thick as two layers of cloth.
    hood = smax(hood, -sdEllipsoid(h - vec3(0.0, 0.175, 0.030), vec3(0.086, 0.14, 0.116)), 0.022);
    // The hood falls in a soft ring on the shoulders.
    float ring = length(vec2(length((q.xy - vec2(0.0, -0.012)) * vec2(1.0, 1.15)) - 0.100 - 0.006 * sin(fold * 5.0), z - 1.448)) - 0.022;
    hood = smin(hood, ring, 0.060);
    d = smin(d, hood, 0.035);
    if (z < 0.75) {
        for (int k = 0; k < 2; k++) {
            float sd = k == 0 ? 1.0 : -1.0; vec2 lg = legOf(m.beat + (k == 0 ? -0.25 : 0.25)) * w; float g = lg.x, lift = lg.y;
            vec3 foot = vec3(0.095 * sd, 0.3413 * g, 0.05 + 0.10 * lift), knee = vec3(0.085 * sd, 0.08 * g + 0.07 * lift, 0.50);
            float leg = limb(p, knee, foot + vec3(0.0, -0.03, 0.06), 0.074, 0.060);
            vec3 b = p - foot - vec3(0.0, 0.035, 0.0);
            b.yz = turn(b.yz, -0.55 * lift * step(g, 0.2) + 0.18 * max(g - 0.6, 0.0));
            float boot_ = smin(leg, sdRoundBox(b, vec3(0.048, 0.138, 0.052), 0.045), 0.04);
            if (m.fine > 0.0 && boot_ < 0.06) {
                // A cloth leg that breaks over the boot, a seam around the toe, and a sole with a heel.
                float over_ = smoothstep(0.11, 0.17, p.z - foot.z);
                boot_ -= over_ * (0.006 + 0.016 * forms(vec2(atan(p.x - foot.x, p.y - foot.y) * 0.05 + 0.3 * sd, (p.z - foot.z) * 0.9)).w + 0.010 * bump_((p.z - foot.z - 0.17) / 0.02));
                boot_ += 0.0022 * bump_((b.y - 0.075 + 0.6 * b.x * b.x * 20.0 * 0.05) / 0.003) * (1.0 - over_);
                float sole = sdRoundBox(b + vec3(0.0, 0.0, 0.046), vec3(0.053, 0.146, 0.012), 0.006), heel = sdRoundBox(b + vec3(0.0, 0.092, 0.058), vec3(0.046, 0.045, 0.020), 0.006);
                boot_ = min(boot_, min(sole, heel) - 0.0025 * step(0.5, fract(b.y * 60.0)));
            }
            if (boot_ < d) { d = boot_; part = 3.0; }
        }
    }
    return d;
}
`
