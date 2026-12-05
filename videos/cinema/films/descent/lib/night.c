// A renderer for a land at night: a height field with rock and snow, solids, one lamp with shadows, a moon, and fog
// that the lamp lights. It makes one picture from numbers, on one core, with no GPU.
// lib/build.sh makes lib/night.wasm.ts from this file.
#include <wasm_simd128.h>

typedef unsigned char u8;
typedef unsigned short u16;
typedef unsigned int u32;
typedef int i32;
typedef signed char i8;
typedef float f4 __attribute__((vector_size(16)));
typedef i32 i4 __attribute__((vector_size(16)));
typedef struct { float x, y, z; } v3;

#define API(name) __attribute__((export_name(#name)))
#define INLINE static inline __attribute__((always_inline))
#define PI 3.14159265358979f

void *memset(void *d, int c, unsigned long n) { u8 *p = d; __builtin_memset(p, c, n); return d; }
void *memcpy(void *d, const void *s, unsigned long n) { __builtin_memcpy(d, s, n); return d; }

// ── Memory ──────────────────────────────────────────────────────────────────

extern u8 __heap_base;
static u32 top = 0;
API(alloc) void *alloc(u32 size) {
    if (!top) top = (u32)&__heap_base;
    top = (top + 31) & ~31u;
    u32 at = top;
    top += size;
    u32 have = (u32)__builtin_wasm_memory_size(0) << 16;
    if (top > have) __builtin_wasm_memory_grow(0, ((top - have) >> 16) + 1);
    return (void *)at;
}

// ── Numbers ─────────────────────────────────────────────────────────────────

INLINE float fsqrt(float x) { return __builtin_sqrtf(x); }
INLINE float fabs1(float x) { return __builtin_fabsf(x); }
INLINE float fmin1(float a, float b) { return a < b ? a : b; }
INLINE float fmax1(float a, float b) { return a > b ? a : b; }
INLINE float clamp1(float x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
INLINE float lerp(float a, float b, float t) { return a + (b - a) * t; }
INLINE float smooth(float a, float b, float x) { float t = clamp1((x - a) / (b - a)); return t * t * (3 - 2 * t); }
INLINE i32 ifloor(float x) { return (i32)__builtin_floorf(x); }
INLINE float fexp2(float x) {
    if (x < -120) return 0;
    if (x > 120) x = 120;
    float fi = __builtin_floorf(x), f = x - fi;
    float p = 1 + f * (0.6931472f + f * (0.2402265f + f * (0.0555041f + f * (0.0096181f + f * 0.0013333f))));
    union { i32 i; float f; } u;
    u.i = ((i32)fi + 127) << 23;
    return p * u.f;
}
INLINE float fexp(float x) { return fexp2(x * 1.44269504f); }
INLINE float flog2(float x) {
    union { float f; i32 i; } u = {x};
    float e = (float)((u.i >> 23) - 127);
    u.i = (u.i & 0x7fffff) | 0x3f800000;
    float m = u.f;
    // A fit of log2 on [1, 2].
    float p = -2.5128546f + m * (4.0700908f + m * (-2.1207578f + m * (0.6451942f - m * 0.0816748f)));
    return e + p;
}
INLINE float fpow(float x, float p) { return x <= 0 ? 0 : fexp2(p * flog2(x)); }
INLINE float fatan(float x) {
    float a = fabs1(x), inv = a > 1 ? 1 / a : a, s = inv * inv;
    float r = inv * (0.99997726f + s * (-0.33262347f + s * (0.19354346f + s * (-0.11643287f + s * (0.05265332f - s * 0.01172120f)))));
    if (a > 1) r = PI / 2 - r;
    return x < 0 ? -r : r;
}
INLINE v3 V(float x, float y, float z) { v3 v = {x, y, z}; return v; }
INLINE float dot(v3 a, v3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
INLINE v3 add(v3 a, v3 b, float k) { return V(a.x + b.x * k, a.y + b.y * k, a.z + b.z * k); }
INLINE v3 sub(v3 a, v3 b) { return V(a.x - b.x, a.y - b.y, a.z - b.z); }
INLINE v3 mul(v3 a, float k) { return V(a.x * k, a.y * k, a.z * k); }
INLINE v3 mulv(v3 a, v3 b) { return V(a.x * b.x, a.y * b.y, a.z * b.z); }
INLINE v3 mix3(v3 a, v3 b, float t) { return V(lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.z, b.z, t)); }
INLINE v3 unit(v3 a) { float l = dot(a, a); return mul(a, l > 1e-20f ? 1 / fsqrt(l) : 0); }
INLINE float hashf(i32 x, i32 y) {
    u32 h = (u32)x * 0x9E3779B1u ^ (u32)y * 0x85EBCA77u;
    h ^= h >> 15; h *= 0x2C1B3C6Du; h ^= h >> 12; h *= 0x297A2D39u; h ^= h >> 15;
    return (float)(h & 0xFFFFFF) / 16777216.0f;
}

// ── Noise ───────────────────────────────────────────────────────────────────

static const float GX[16] = {1, -1, 0.7071f, -0.7071f, 0, 0, 0.7071f, -0.7071f, 0.9239f, -0.9239f, 0.3827f, -0.3827f, 0.9239f, -0.9239f, 0.3827f, -0.3827f};
static const float GY[16] = {0, 0, 0.7071f, 0.7071f, 1, -1, -0.7071f, -0.7071f, 0.3827f, 0.3827f, 0.9239f, 0.9239f, -0.3827f, -0.3827f, -0.9239f, -0.9239f};
static u8 PERM[512];
static void noise_init(void) {
    for (i32 i = 0; i < 256; i++) PERM[i] = (u8)i;
    u32 s = 12345;
    for (i32 i = 255; i > 0; i--) { s = s * 1664525u + 1013904223u; i32 j = (i32)((s >> 8) % (u32)(i + 1)); u8 t = PERM[i]; PERM[i] = PERM[j]; PERM[j] = t; }
    for (i32 i = 0; i < 256; i++) PERM[i + 256] = PERM[i];
}
/** Gradient noise from about -1 to 1. With a period, it repeats. */
INLINE float noise2q(float x, float y, i32 period, i32 periodY, i32 seed) {
    i32 xi = ifloor(x), yi = ifloor(y);
    float fx = x - (float)xi, fy = y - (float)yi;
    float u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    i32 x1 = xi + 1, y1 = yi + 1;
    if (period) { xi = ((xi % period) + period) % period; yi = ((yi % periodY) + periodY) % periodY; x1 = ((x1 % period) + period) % period; y1 = ((y1 % periodY) + periodY) % periodY; }
    i32 a = PERM[(xi + seed) & 255], b = PERM[(x1 + seed) & 255];
    i32 aa = PERM[a + (yi & 255)] & 15, ab = PERM[a + (y1 & 255)] & 15, ba = PERM[b + (yi & 255)] & 15, bb = PERM[b + (y1 & 255)] & 15;
    float n00 = GX[aa] * fx + GY[aa] * fy, n10 = GX[ba] * (fx - 1) + GY[ba] * fy, n01 = GX[ab] * fx + GY[ab] * (fy - 1), n11 = GX[bb] * (fx - 1) + GY[bb] * (fy - 1);
    return 1.41f * lerp(lerp(n00, n10, u), lerp(n01, n11, u), v);
}
INLINE float noise2p(float x, float y, i32 period, i32 seed) { return noise2q(x, y, period, period, seed); }
INLINE float noise2(float x, float y, i32 seed) { return noise2p(x, y, 0, seed); }
static float fbm(float x, float y, i32 octaves, i32 seed) {
    float s = 0, a = 0.5f;
    for (i32 k = 0; k < octaves; k++) { s += a * noise2(x, y, seed + k * 37); x = x * 2.03f + 17.3f; y = y * 2.03f - 9.1f; a *= 0.5f; }
    return s;
}
static float ridged(float x, float y, i32 octaves, i32 seed) {
    float s = 0, a = 0.5f, w = 1;
    for (i32 k = 0; k < octaves; k++) { float n = 1 - fabs1(noise2(x, y, seed + k * 53)); n *= n; s += a * n * w; w = clamp1(n * 1.6f); x = x * 2.07f + 5.2f; y = y * 2.07f + 1.7f; a *= 0.5f; }
    return s;
}

// A cube of noise that repeats, for the fog.
#define N3 64
static u8 *fogcube;
static float noise3p(float x, float y, float z, i32 period, i32 seed) {
    i32 xi = ifloor(x), yi = ifloor(y), zi = ifloor(z);
    float fx = x - (float)xi, fy = y - (float)yi, fz = z - (float)zi;
    float u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz), c[2];
    for (i32 k = 0; k < 2; k++) {
        float r[2];
        for (i32 j = 0; j < 2; j++) {
            float q[2];
            for (i32 i = 0; i < 2; i++) {
                i32 a = (xi + i) % period, b = (yi + j) % period, d = (zi + k) % period;
                q[i] = (float)PERM[PERM[PERM[(a + seed) & 255] + b] + d] / 255.0f;
            }
            r[j] = lerp(q[0], q[1], u);
        }
        c[k] = lerp(r[0], r[1], v);
    }
    return lerp(c[0], c[1], w);
}
static void fog_init(void) {
    fogcube = alloc((N3 + 1) * (N3 + 1) * (N3 + 1));
    for (i32 z = 0; z <= N3; z++) for (i32 y = 0; y <= N3; y++) for (i32 x = 0; x <= N3; x++) {
        float px = (float)(x % N3) / N3, py = (float)(y % N3) / N3, pz = (float)(z % N3) / N3, s = 0, a = 0.5f, t = 0;
        for (i32 k = 0, p = 4; k < 4; k++, p *= 2) { s += a * noise3p(px * (float)p, py * (float)p, pz * (float)p, p, k * 71); t += a; a *= 0.55f; }
        s /= t;
        fogcube[(z * (N3 + 1) + y) * (N3 + 1) + x] = (u8)(clamp1((s - 0.22f) / 0.56f) * 255);
    }
}
INLINE float fog3(float x, float y, float z) {
    x -= __builtin_floorf(x); y -= __builtin_floorf(y); z -= __builtin_floorf(z);
    x *= N3; y *= N3; z *= N3;
    i32 xi = (i32)x, yi = (i32)y, zi = (i32)z;
    float u = x - (float)xi, v = y - (float)yi, w = z - (float)zi;
    const u8 *p = fogcube + (zi * (N3 + 1) + yi) * (N3 + 1) + xi, *q = p + (N3 + 1) * (N3 + 1);
    float a = lerp(lerp(p[0], p[1], u), lerp(p[N3 + 1], p[N3 + 2], u), v), b = lerp(lerp(q[0], q[1], u), lerp(q[N3 + 1], q[N3 + 2], u), v);
    return lerp(a, b, w) * (1.0f / 255);
}

// ── Uniforms ────────────────────────────────────────────────────────────────

static float U[512];
API(uniforms) float *uniforms(void) { return U; }
#define UV(i) V(U[i], U[i + 1], U[i + 2])
enum {
    EYE = 0, RIGHT = 3, UP = 6, FWD = 9, FOCAL = 12, CX = 13, CY = 14, TIME = 15,
    LAMP = 16, LAMP_I = 19, LAMP_C = 20, LAMP_R = 23, MOON = 24, MOON_I = 27, MOON_C = 28, MOON_SHADE = 31,
    AMB_TOP = 32, AMB_LOW = 35, FOG_D = 38, FOG_TOP = 39, FOG_SOFT = 40, FOG_NOISE = 41, FOG_C = 42, FOG_SCALE = 45, HAZE_D = 46, HAZE_H = 47,
    ZENITH = 48, HORIZON = 51, STARS = 54, DISC = 55, DISC_I = 56, CLOUDS = 57,
    EXPOSURE = 58, SATURATION = 59, CONTRAST = 60, BLOOM = 61, VIGNETTE = 62, GRAIN = 63,
    MORPH = 64, SNOW = 65, BLADES = 66, BLADE0 = 67, FOCUS = 102, DOF = 103, LAMP_SHADE = 104, VOL = 105, PHASE = 106, FOG_MOON = 107, WIND = 108, SUNNY = 110, FLARE = 111,
    SPARKLE = 112, GLOW_N = 113, STAR_TURN = 114, WARM = 115, TINT_LOW = 116, TINT_HIGH = 119, LIGHTMAP = 122, FOG_GLOW = 123, DETAIL = 124, FOG_BUMP = 125, ROLLING = 126,
    CONT = 128, CONT_LO = 129, CONT_HI = 130, CONT_STEP = 131, CONT_W = 132, CONT_TOP = 133, CONT_LOW = 136, STAR_TRAIL = 139, CONT_R = 140,
};

// ── The land ────────────────────────────────────────────────────────────────

static float *gridN, *gridF, *gridM;            // Heights near, heights far, and how far the land sinks, in metres.
static i32 nN, nF, nM;
static float halfN, halfF, halfM;
static u8 *corridor;                            // 0 on the ways that are walked, 255 away from them.
static i32 nC;
static float halfC;

INLINE float cubic(const float *g, i32 n, float x, float y) {
    i32 xi = ifloor(x), yi = ifloor(y);
    float fx = x - (float)xi, fy = y - (float)yi, wx[4], wy[4];
    // A B-spline: it is smooth twice, so the light on it has no seams.
#define W4(w, f) w[0] = (1 - f) * (1 - f) * (1 - f) / 6, w[1] = (4 + f * f * (3 * f - 6)) / 6, w[2] = (1 + 3 * f * (1 + f * (1 - f))) / 6, w[3] = f * f * f / 6
    W4(wx, fx); W4(wy, fy);
    float s = 0;
    for (i32 j = 0; j < 4; j++) {
        i32 r = yi + j - 1;
        r = r < 0 ? 0 : r >= n ? n - 1 : r;
        const float *row = g + r * n;
        float t = 0;
        for (i32 i = 0; i < 4; i++) { i32 c = xi + i - 1; c = c < 0 ? 0 : c >= n ? n - 1 : c; t += wx[i] * row[c]; }
        s += wy[j] * t;
    }
    return s;
}
/** The height of the land before the weather, in metres over the hollow. */
static float land0(float x, float y) {
    float m = fmax1(fabs1(x), fabs1(y)), z = 0, k = smooth(halfN - 40, halfN - 8, m);
    if (k < 1) z += (1 - k) * cubic(gridN, nN, (x + halfN) / (2 * halfN) * (float)(nN - 1), (y + halfN) / (2 * halfN) * (float)(nN - 1));
    if (k > 0) z += k * cubic(gridF, nF, (x + halfF) / (2 * halfF) * (float)(nF - 1), (y + halfF) / (2 * halfF) * (float)(nF - 1));
    return z;
}
static float sink0(float x, float y) {
    if (!gridM) return 0;
    float m = fmax1(fabs1(x), fabs1(y)), k = smooth(halfM - 8, halfM - 60, m);
    return k > 0 ? k * cubic(gridM, nM, (x + halfM) / (2 * halfM) * (float)(nM - 1), (y + halfM) / (2 * halfM) * (float)(nM - 1)) : 0;
}

static float sinkNow = 0;
// Two maps: near, with 0.25 m for each texel, and far. Each has its smaller sizes.
#define LEVELS 11
typedef struct { i32 n; float half, res; float *z[LEVELS]; u32 *m[LEVELS]; i32 levels; } Map;
static Map mapA, mapB;
// A texel of m: slope x and slope y (8 bits each, 0.04 a step, 127 in the middle), snow, and open sky.
#define SLOPE 0.045f

static void map_mips(Map *M) {
    for (i32 l = 1; l < M->levels; l++) {
        i32 n = M->n >> l, N = M->n >> (l - 1);
        M->z[l] = alloc((u32)(n * n) * 4);
        const float *s = M->z[l - 1];
        for (i32 j = 0; j < n; j++) for (i32 i = 0; i < n; i++) { const float *p = s + 2 * j * N + 2 * i; M->z[l][j * n + i] = 0.25f * (p[0] + p[1] + p[N] + p[N + 1]); }
    }
}
static u32 pack_m(float gx, float gy, float snow, float open) {
    float a = gx / SLOPE + 127.5f, b = gy / SLOPE + 127.5f;
    u32 x = (u32)(a < 0 ? 0 : a > 255 ? 255 : a), y = (u32)(b < 0 ? 0 : b > 255 ? 255 : b);
    return x | y << 8 | (u32)(clamp1(snow) * 255) << 16 | (u32)(clamp1(open) * 255) << 24;
}
static void map_material(Map *M, float snowline) {
    for (i32 l = 0; l < M->levels; l++) {
        i32 n = M->n >> l;
        float res = M->res * (float)(1 << l);
        M->m[l] = alloc((u32)(n * n) * 4);
        i32 up = l + 3 < M->levels ? 3 : M->levels - 1 - l;
        const float *z = M->z[l], *wide = M->z[l + up];
        i32 nw = n >> up;
        for (i32 j = 0; j < n; j++) for (i32 i = 0; i < n; i++) {
            i32 a = i > 0 ? i - 1 : 0, b = i < n - 1 ? i + 1 : n - 1, c = j > 0 ? j - 1 : 0, d = j < n - 1 ? j + 1 : n - 1;
            float gx = (z[j * n + b] - z[j * n + a]) / ((float)(b - a) * res), gy = (z[d * n + i] - z[c * n + i]) / ((float)(d - c) * res);
            float s = fsqrt(gx * gx + gy * gy);
            float x = ((float)i + 0.5f) * res - M->half, y = ((float)j + 0.5f) * res - M->half;
            float n1 = noise2(x * 0.09f, y * 0.09f, 7), n2 = noise2(x * 0.5f, y * 0.5f, 19) * (l < 3 ? 1.0f : 0.4f);
            // Concave places hold snow, and see less sky.
            float fx = ((float)i + 0.5f) / (float)(1 << up) - 0.5f, fy = ((float)j + 0.5f) / (float)(1 << up) - 0.5f;
            i32 xi = ifloor(fx), yi = ifloor(fy);
            float u = fx - (float)xi, v = fy - (float)yi;
            i32 x0 = xi < 0 ? 0 : xi, x1 = xi + 1 >= nw ? nw - 1 : xi + 1, y0 = yi < 0 ? 0 : yi, y1 = yi + 1 >= nw ? nw - 1 : yi + 1;
            float w = lerp(lerp(wide[y0 * nw + x0], wide[y0 * nw + x1], u), lerp(wide[y1 * nw + x0], wide[y1 * nw + x1], u), v);
            float hollow = (w - z[j * n + i]) / (res * (float)(1 << up) * 0.5f);
            float snow = smooth(snowline + 0.28f, snowline - 0.28f, s + 0.22f * n1 + 0.16f * n2 - 0.35f * clamp1(hollow) + 0.3f * clamp1(-hollow));
            float open = 1 - clamp1(hollow * 0.75f);
            // Where the land sinks, the new floor has snow too.
            if (M == &mapA && gridM && fabs1(x) < 40 && fabs1(y) < 60) {
                float e = res, hx = gx + (sink0(x + e, y) - sink0(x - e, y)) / (2 * e), hy = gy + (sink0(x, y + e) - sink0(x, y - e)) / (2 * e), k = smooth(60, 40, fabs1(y));
                snow = fmax1(snow, k * smooth(snowline + 0.1f, snowline - 0.3f, fsqrt(hx * hx + hy * hy) + 0.22f * n1 + 0.16f * n2));
            }
            M->m[l][j * n + i] = pack_m(gx, gy, snow, open * lerp(1, 0.8f, clamp1(s * 0.35f)));
        }
    }
}

API(land_grids) void land_grids(float *near, i32 n1, float h1, float *far, i32 n2, float h2, float *sink, i32 n3, float h3, u8 *way, i32 n4, float h4) {
    gridN = near; nN = n1; halfN = h1; gridF = far; nF = n2; halfF = h2; gridM = sink; nM = n3; halfM = h3; corridor = way; nC = n4; halfC = h4;
}
INLINE float corridor_at(float x, float y) {
    if (!corridor) return 1;
    float fx = (x + halfC) / (2 * halfC) * (float)(nC - 1), fy = (y + halfC) / (2 * halfC) * (float)(nC - 1);
    if (fx < 0 || fy < 0 || fx >= (float)(nC - 1) || fy >= (float)(nC - 1)) return 1;
    i32 xi = (i32)fx, yi = (i32)fy;
    float u = fx - (float)xi, v = fy - (float)yi;
    const u8 *p = corridor + yi * nC + xi;
    return lerp(lerp(p[0], p[1], u), lerp(p[nC], p[nC + 1], u), v) / 255.0f;
}
/** What the weather did to the land: ledges on the steep walls, ridges and gullies, stones. It is not on the ways that are walked. */
INLINE float weather(float x, float y, float z, float steep, float far) {
    float k = corridor_at(x, y);
    float wx = x + 11 * noise2(x * 0.018f, y * 0.018f, 3), wy = y + 11 * noise2(x * 0.018f, y * 0.018f, 11);
    float st = clamp1((steep - 0.45f) / 1.3f), calm = lerp(0.1f, 1, k);
    // Ridges and gullies. On a wall, what is narrow from the side is long from top to bottom.
    float r = ridged(wx * 0.019f, wy * 0.019f, far > 0 ? 4 : 5, 40) - 0.45f, r2 = ridged(wx * 0.06f + 3, wy * 0.06f, far > 0 ? 2 : 4, 70) - 0.42f;
    float out = (r * lerp(3.0f, 11.0f, st) + r2 * lerp(0.8f, 4.2f, st)) * lerp(0.03f, 1, k);
    // Ledges, where the rock has broken in layers. They are not the same in two places.
    if (st > 0.02f) {
        float where = smooth(-0.15f, 0.45f, noise2(x * 0.023f + 5, y * 0.023f, 131) + 0.4f * noise2(x * 0.07f, y * 0.07f, 137));
        float h = 11 + 3 * noise2(x * 0.01f, y * 0.01f, 5), q = (z + out + 0.22f * x - 0.13f * y + 16 * noise2(x * 0.016f, y * 0.016f, 91) + 5 * noise2(x * 0.06f, y * 0.06f, 93)) / h, f = q - __builtin_floorf(q);
        out += h * (smooth(0.45f, 0.95f, f) - f) * 0.6f * st * k * where;
        float h2 = 2.6f, q2 = (z + out + 0.3f * y + 5 * noise2(x * 0.05f, y * 0.05f, 97)) / h2, f2 = q2 - __builtin_floorf(q2);
        out += h2 * (smooth(0.35f, 0.95f, f2) - f2) * 0.4f * st * k * smooth(-0.2f, 0.5f, noise2(x * 0.05f, y * 0.05f, 141));
    }
    // Far away, the mountains are old: sharp ridges and long gullies.
    float away = smooth(170, 430, fsqrt(x * x + y * y));
    if (away > 0) {
        float qx = x + 60 * noise2(x * 0.004f, y * 0.004f, 211), qy = y + 60 * noise2(x * 0.004f, y * 0.004f, 223);
        float big = ridged(qx * 0.0046f + 2.3f, qy * 0.0046f, 7, 240), mid2 = ridged(qx * 0.017f, qy * 0.017f + 7, 5, 260);
        out += away * ((big - 0.5f) * 120 + (mid2 - 0.45f) * 16) * lerp(0.35f, 1, smooth(20, 110, z));
    }
    if (far <= 0) {
        out += fbm(x * 0.2f, y * 0.2f, 5, 120) * lerp(0.45f, 2.0f, st) * calm * lerp(0.35f, 1, k);
        float s = ridged(x * 0.33f + 2, y * 0.33f, 4, 150);
        out += (s - 0.4f) * 1.3f * st * calm;
    }
    return out;
}
API(bake_land) void bake_land(i32 nA, float halfA, i32 nB, float halfB, float snowline) {
    noise_init();
    Map *maps[2] = {&mapA, &mapB};
    for (i32 which = 0; which < 2; which++) {
        Map *M = maps[which];
        i32 n = M->n = which ? nB : nA;
        M->half = which ? halfB : halfA;
        M->res = 2 * M->half / (float)n;
        M->levels = which ? 8 : 10;
        float *z0 = alloc((u32)(n * n) * 4);
        M->z[0] = alloc((u32)(n * n) * 4);
        for (i32 j = 0; j < n; j++) for (i32 i = 0; i < n; i++) z0[j * n + i] = land0(((float)i + 0.5f) * M->res - M->half, ((float)j + 0.5f) * M->res - M->half);
        for (i32 j = 0; j < n; j++) for (i32 i = 0; i < n; i++) {
            i32 a = i > 1 ? i - 2 : 0, b = i < n - 2 ? i + 2 : n - 1, c = j > 1 ? j - 2 : 0, d = j < n - 2 ? j + 2 : n - 1;
            float gx = (z0[j * n + b] - z0[j * n + a]) / ((float)(b - a) * M->res), gy = (z0[d * n + i] - z0[c * n + i]) / ((float)(d - c) * M->res);
            float x = ((float)i + 0.5f) * M->res - M->half, y = ((float)j + 0.5f) * M->res - M->half;
            M->z[0][j * n + i] = z0[j * n + i] + weather(x, y, z0[j * n + i], fsqrt(gx * gx + gy * gy), which);
        }
        // The far map goes under the near one, so it must not come through it.
        map_mips(M);
        map_material(M, snowline);
    }
    fog_init();
}

INLINE float map_z(const Map *M, i32 l, float x, float y) {
    i32 n = M->n >> l;
    float res = M->res * (float)(1 << l), fx = (x + M->half) / res - 0.5f, fy = (y + M->half) / res - 0.5f;
    i32 xi = ifloor(fx), yi = ifloor(fy);
    if (xi < 0) { xi = 0; fx = 0; } if (yi < 0) { yi = 0; fy = 0; }
    if (xi > n - 2) { xi = n - 2; fx = (float)(n - 1); } if (yi > n - 2) { yi = n - 2; fy = (float)(n - 1); }
    float u = fx - (float)xi, v = fy - (float)yi;
    const float *p = M->z[l] + yi * n + xi;
    return lerp(lerp(p[0], p[1], u), lerp(p[n], p[n + 1], u), v);
}
INLINE float map_soft(const Map *M, float x, float y) {
    return cubic(M->z[0], M->n, (x + M->half) / M->res - 0.5f, (y + M->half) / M->res - 0.5f);
}
INLINE float ground_lod(float x, float y, float cell) {
    float m = fmax1(fabs1(x), fabs1(y)), z;
    const Map *M = &mapA;
    float k = smooth(M->half - 24, M->half - 4, m);
    if (k < 1) {
        if (cell < 0.6f) z = map_soft(M, x, y);
        else {
            float lv = flog2(cell / M->res * 0.8f);
            lv = lv < 0 ? 0 : lv > (float)(M->levels - 2) ? (float)(M->levels - 2) : lv;
            i32 l = (i32)lv;
            z = lerp(map_z(M, l, x, y), map_z(M, l + 1, x, y), lv - (float)l);
        }
    } else z = 0;
    if (k > 0) {
        float lv = flog2(cell / mapB.res * 0.8f);
        lv = lv < 0 ? 0 : lv > (float)(mapB.levels - 2) ? (float)(mapB.levels - 2) : lv;
        i32 l = (i32)lv;
        float q = lerp(map_z(&mapB, l, x, y), map_z(&mapB, l + 1, x, y), lv - (float)l);
        z = k < 1 ? lerp(z, q, k) : q;
    }
    if (sinkNow != 0) z += sinkNow * sink0(x, y);
    return z;
}
API(ground) float ground(float x, float y, float morph) {
    sinkNow = morph;
    return ground_lod(x, y, 0.1f);
}
API(bare) float bare(float x, float y) { return land0(x, y); }

// The land in the shade of the moon: baked for one direction. 255 is light.
static u8 *moonmaps[4];
static i32 nMoon;
API(bake_moon) void bake_moon(i32 slot, float mx, float my, float mz, i32 n, float morph) {
    u8 *moonmap = moonmaps[slot] ? moonmaps[slot] : (moonmaps[slot] = alloc((u32)(n * n)));
    nMoon = n;
    sinkNow = morph;
    float l = fsqrt(mx * mx + my * my), dx = mx / l, dy = my / l, rise = mz / l, half = mapA.half, res = 2 * half / (float)n;
    for (i32 j = 0; j < n; j++) for (i32 i = 0; i < n; i++) {
        float x = ((float)i + 0.5f) * res - half, y = ((float)j + 0.5f) * res - half, z = map_z(&mapA, 1, x, y) + (morph != 0 ? morph * sink0(x, y) : 0), t = 0.8f, light = 1;
        while (t < 700) {
            float px = x + dx * t, py = y + dy * t, m = fmax1(fabs1(px), fabs1(py)), step = fmax1(0.6f, t * 0.06f);
            i32 lv = 0;
            while (lv < 6 && mapA.res * (float)(2 << lv) < step) lv++;
            float h = m < half - 8 ? map_z(&mapA, lv, px, py) : map_z(&mapB, 0, px, py);
            if (morph != 0 && m < 320) h += morph * sink0(px, py);
            float gap = z + rise * t - h;
            light = fmin1(light, 0.5f + gap / (0.035f * t + 0.5f));
            if (light <= 0) { light = 0; break; }
            t += step;
        }
        moonmap[j * n + i] = (u8)(clamp1(light) * 255);
    }
}
INLINE float moon_at(float x, float y) {
    const u8 *moonmap = moonmaps[(i32)(U[ROLLING] + 0.5f)];
    if (!moonmap) return 1;
    float half = mapA.half, res = 2 * half / (float)nMoon, fx = (x + half) / res - 0.5f, fy = (y + half) / res - 0.5f;
    if (fx < 0 || fy < 0 || fx >= (float)(nMoon - 1) || fy >= (float)(nMoon - 1)) return 1;
    i32 xi = (i32)fx, yi = (i32)fy;
    float u = fx - (float)xi, v = fy - (float)yi;
    const u8 *p = moonmap + yi * nMoon + xi;
    return lerp(lerp(p[0], p[1], u), lerp(p[nMoon], p[nMoon + 1], u), v) / 255.0f;
}

// Tiles of fine relief: rock and snow. Slopes as bytes, and a shade of the color.
#define TILE 512
typedef struct { u32 *m[9]; } Tile;             // slope x, slope y, shade, height
static Tile rockTile, snowTile, clothTile;
/** `fine` is how much finer the steps of the slope are: 4 for a soft thing, so that it has no terraces. */
static void tile_make(Tile *T, const float *h, float period, const float *shade, float fine) {
    for (i32 l = 0; l < 9; l++) T->m[l] = alloc((u32)((TILE >> l) * (TILE >> l)) * 4);
    float res = period / TILE;
    for (i32 j = 0; j < TILE; j++) for (i32 i = 0; i < TILE; i++) {
        float gx = (h[j * TILE + ((i + 1) & 511)] - h[j * TILE + ((i - 1) & 511)]) / (2 * res), gy = (h[((j + 1) & 511) * TILE + i] - h[((j - 1) & 511) * TILE + i]) / (2 * res);
        T->m[0][j * TILE + i] = pack_m(gx * fine, gy * fine, shade[j * TILE + i], clamp1(h[j * TILE + i] * 2 + 0.5f));
    }
    for (i32 l = 1; l < 9; l++) {
        i32 n = TILE >> l, N = n * 2;
        for (i32 j = 0; j < n; j++) for (i32 i = 0; i < n; i++) {
            const u32 *p = T->m[l - 1] + 2 * j * N + 2 * i;
            u32 out = 0;
            for (i32 c = 0; c < 32; c += 8) out |= ((((p[0] >> c) & 255) + ((p[1] >> c) & 255) + ((p[N] >> c) & 255) + ((p[N + 1] >> c) & 255) + 2) >> 2) << c;
            T->m[l][j * n + i] = out;
        }
    }
}
API(bake_tiles) void bake_tiles(void) {
    float *h = alloc(TILE * TILE * 4), *s = alloc(TILE * TILE * 4);
    // Rock: broken faces that lean, seams, and grain. The period is 6 m.
    for (i32 j = 0; j < TILE; j++) for (i32 i = 0; i < TILE; i++) {
        float x = (float)i / TILE, y = (float)j / TILE, out = 0, tone = 0, edge0 = 0;
        for (i32 size = 0; size < 2; size++) {
            float n = size ? 26 : 9, d1 = 9, d2 = 9, ox0 = 0, oy0 = 0, id = 0;
            i32 ni = (i32)n;
            float qx = x * n + 0.55f * noise2p(x * 10, y * 10, 10, 5 + size) + 0.2f * noise2p(x * 32, y * 32, 32, 15 + size), qy = y * n + 0.55f * noise2p(x * 10, y * 10, 10, 9 + size) + 0.2f * noise2p(x * 32, y * 32, 32, 19 + size);
            i32 cx = ifloor(qx), cy = ifloor(qy);
            for (i32 b = -1; b <= 1; b++) for (i32 a = -1; a <= 1; a++) {
                i32 ux = (cx + a + ni * 100) % ni, uy = (cy + b + ni * 100) % ni;
                float ox = (float)(cx + a) + hashf(ux + size * 40, uy), oy = (float)(cy + b) + hashf(ux + 99, uy + size * 60), d = (ox - qx) * (ox - qx) + (oy - qy) * (oy - qy);
                if (d < d1) { d2 = d1; d1 = d; id = hashf(ux * 3 + 1, uy * 7 + size); ox0 = qx - ox; oy0 = qy - oy; } else if (d < d2) d2 = d;
            }
            float edge = smooth(0, 0.35f, fsqrt(d2) - fsqrt(d1)), lx = (hashf((i32)(id * 9999), 3) - 0.5f), ly = (hashf((i32)(id * 9999), 8) - 0.5f);
            float k = size ? 0.028f : 0.085f;
            out += k * (edge * 2.2f * (lx * ox0 + ly * oy0) + edge * 0.7f * (id - 0.5f) + 0.2f * edge);
            tone += (size ? 0.12f : 0.2f) * (id - 0.5f);
            edge0 += (1 - edge) * (size ? 0.1f : 0.14f);
        }
        float v = 0, a = 1;
        for (i32 k = 0, p = 12; k < 5; k++, p *= 2) { v += a * noise2p(x * (float)p, y * (float)p, p, 60 + k); a *= 0.55f; }
        h[j * TILE + i] = out + 0.026f * v;
        s[j * TILE + i] = clamp1(0.52f + tone + 0.17f * v - edge0);
    }
    tile_make(&rockTile, h, 6, s, 1);
    // Snow: soft ripples of the wind, and grain.
    for (i32 j = 0; j < TILE; j++) for (i32 i = 0; i < TILE; i++) {
        float x = (float)i / TILE, y = (float)j / TILE, w = noise2p(x * 5, y * 5, 5, 31) * 0.35f, v = 0, a = 1;
        float q = noise2q((x + w * 0.12f) * 9, (y + w * 0.1f) * 4, 9, 4, 77);
        for (i32 k = 0, p = 24; k < 4; k++, p *= 2) { v += a * noise2p(x * (float)p, y * (float)p, p, 160 + k); a *= 0.6f; }
        h[j * TILE + i] = 0.05f * noise2p(x * 4, y * 4, 4, 13) + 0.03f * q + 0.0075f * v;
        s[j * TILE + i] = clamp1(0.5f + 0.12f * noise2p(x * 6, y * 6, 6, 15) + 0.12f * v);
    }
    tile_make(&snowTile, h, 6, s, 4);
    // Cloth: threads, creases and wear. The period is 0.64 m.
    for (i32 j = 0; j < TILE; j++) for (i32 i = 0; i < TILE; i++) {
        float x = (float)i / TILE, y = (float)j / TILE;
        float wx = x + 0.05f * noise2p(x * 5, y * 5, 5, 301), wy = y + 0.05f * noise2p(x * 5, y * 5, 5, 311);
        float n1 = noise2q(wx * 6 + 0.35f * noise2p(x * 14, y * 14, 14, 381), wy * 9, 6, 9, 321), n2 = noise2q(wx * 23, wy * 27, 23, 27, 331), c3 = noise2p(x * 40, y * 40, 40, 341);
        // A crease is round: its top has no edge.
        float c1 = 1.2f - fsqrt(n1 * n1 + 0.035f), c2 = 1.15f - fsqrt(n2 * n2 + 0.02f);
        float threads = ((i & 3) < 2 ? 1 : -1) * ((j & 3) < 2 ? 1 : -1) * 0.35f;
        h[j * TILE + i] = 0.016f * c1 * c1 * c1 * c1 + 0.003f * c2 * c2 * c2 + 0.0011f * c3;
        s[j * TILE + i] = clamp1(0.55f + 0.2f * noise2p(x * 6, y * 6, 6, 361) + 0.16f * noise2p(x * 22, y * 22, 22, 371) + 0.1f * c3 - 0.12f * c1 * c1 + 0.08f * threads);
    }
    tile_make(&clothTile, h, 0.64f, s, 4);
}
INLINE void texel4(u32 a, u32 b, u32 c, u32 d, float u, float v, float *out) {
    v128_t w = wasm_i32x4_make((i32)a, (i32)b, (i32)c, (i32)d);
    // Bytes of four texels, mixed as four channels.
    float wa = (1 - u) * (1 - v), wb = u * (1 - v), wc = (1 - u) * v, wd = u * v;
    v128_t lo = wasm_u16x8_extend_low_u8x16(w), hi = wasm_u16x8_extend_high_u8x16(w);
    v128_t A = wasm_f32x4_convert_u32x4(wasm_u32x4_extend_low_u16x8(lo)), B = wasm_f32x4_convert_u32x4(wasm_u32x4_extend_high_u16x8(lo));
    v128_t C = wasm_f32x4_convert_u32x4(wasm_u32x4_extend_low_u16x8(hi)), D = wasm_f32x4_convert_u32x4(wasm_u32x4_extend_high_u16x8(hi));
    v128_t s = wasm_f32x4_add(wasm_f32x4_add(wasm_f32x4_mul(A, wasm_f32x4_splat(wa)), wasm_f32x4_mul(B, wasm_f32x4_splat(wb))), wasm_f32x4_add(wasm_f32x4_mul(C, wasm_f32x4_splat(wc)), wasm_f32x4_mul(D, wasm_f32x4_splat(wd))));
    wasm_v128_store(out, s);
}
INLINE void tile_at(const Tile *T, float x, float y, float period, float foot, float *out) {
    float lv = flog2(foot / (period / TILE));
    i32 l = lv < 0.35f ? 0 : lv > 7.4f ? 8 : (i32)(lv + 0.65f);
    i32 n = TILE >> l, mask = n - 1;
    float fx = x / period * (float)n, fy = y / period * (float)n;
    i32 xi = ifloor(fx), yi = ifloor(fy);
    float u = fx - (float)xi, v = fy - (float)yi;
    const u32 *p = T->m[l];
    i32 x0 = xi & mask, x1 = (xi + 1) & mask, y0 = (yi & mask) * n, y1 = ((yi + 1) & mask) * n;
    texel4(p[y0 + x0], p[y0 + x1], p[y1 + x0], p[y1 + x1], u, v, out);
}
INLINE void map_m(const Map *M, float x, float y, float foot, float *out) {
    float lv = flog2(foot / M->res);
    lv = lv < 0 ? 0 : lv > (float)(M->levels - 1) ? (float)(M->levels - 1) : lv;
    i32 l = (i32)lv;
    float t = lv - (float)l;
    for (i32 k = 0; k < 2; k++) {
        i32 ll = l + k < M->levels ? l + k : M->levels - 1, n = M->n >> ll;
        float res = M->res * (float)(1 << ll), fx = (x + M->half) / res - 0.5f, fy = (y + M->half) / res - 0.5f;
        i32 xi = ifloor(fx), yi = ifloor(fy);
        xi = xi < 0 ? 0 : xi > n - 2 ? n - 2 : xi; yi = yi < 0 ? 0 : yi > n - 2 ? n - 2 : yi;
        float u = clamp1(fx - (float)xi), v = clamp1(fy - (float)yi);
        const u32 *p = M->m[ll] + yi * n + xi;
        float q[4];
        texel4(p[0], p[1], p[n], p[n + 1], u, v, k ? q : out);
        if (k) for (i32 c = 0; c < 4; c++) out[c] = lerp(out[c], q[c], t);
        if (t < 0.02f) break;
    }
}

// ── Buffers of a frame ──────────────────────────────────────────────────────

static i32 W, H, SS, SW, SH;
static float *zb;                               // One over the depth, for each sample.
static u32 *gb;                                 // 0 for land. Else material, and the direction of the surface.
static u8 *tb;                                  // A shade of the color for solids.
static float *hdr;                              // Light of each pixel: r, g, b, and how much of the distance is open.
static u8 *rgba;
static i32 VW, VH;
static float *vol, *volz;                       // Fog at a quarter of the size: light, and what comes through.
static float *bl[6];
static i32 blw[6], blh[6];
#define CUBE 896
static float *cube;                             // Six faces, seen from the lamp: the distance along the axis of the face.
#define SMAP 1024
static float *smap;                             // Solids seen from the moon.
static float smHalf = 4;
static v3 smAt, smX, smY, smZ;
#define PATCH 1024
static float *patch;                            // Prints in the snow near the subject: height.
static float patchX, patchY;
static const float PATCH_RES = 0.025f;
static i32 patchOn = 0;
#define LMAP 1024
static float *lmap;                             // The light of many small lamps on the land.
static float lmapHalf = 1024;

API(frame_size) u8 *frame_size(i32 w, i32 h, i32 ss) {
    W = w; H = h; SS = ss; SW = w * ss; SH = h * ss;
    zb = alloc((u32)(SW * SH) * 4); gb = alloc((u32)(SW * SH) * 4); tb = alloc((u32)(SW * SH));
    hdr = alloc((u32)(W * H) * 16); rgba = alloc((u32)(W * H) * 4);
    VW = (w + 3) / 4; VH = (h + 3) / 4;
    vol = alloc((u32)(VW * VH) * 16); volz = alloc((u32)(VW * VH) * 4);
    for (i32 k = 0, a = W / 2, b = H / 2; k < 6; k++, a = (a + 1) / 2, b = (b + 1) / 2) { blw[k] = a; blh[k] = b; bl[k] = alloc((u32)(a * b) * 16); }
    cube = alloc(6 * CUBE * CUBE * 4); smap = alloc(SMAP * SMAP * 4); patch = alloc(PATCH * PATCH * 4); lmap = alloc(LMAP * LMAP * 12);
    return rgba;
}

// ── Triangles ───────────────────────────────────────────────────────────────

typedef struct { float x, y, iz, nx, ny, nz, t, u, v; } Vert;

INLINE void tri_land(const Vert *a, const Vert *b, const Vert *c) {
    float area = (b->x - a->x) * (c->y - a->y) - (c->x - a->x) * (b->y - a->y);
    if (area <= 1e-6f) return;
    float y0 = fmin1(a->y, fmin1(b->y, c->y)), y1 = fmax1(a->y, fmax1(b->y, c->y));
    i32 iy0 = (i32)__builtin_ceilf(y0 - 0.5f), iy1 = (i32)__builtin_ceilf(y1 - 0.5f) - 1;
    if (iy0 < 0) iy0 = 0;
    if (iy1 >= SH) iy1 = SH - 1;
    if (iy0 > iy1) return;
    float x0 = fmin1(a->x, fmin1(b->x, c->x)), x1 = fmax1(a->x, fmax1(b->x, c->x));
    if (x1 < 0 || x0 >= (float)SW) return;
    float inv = 1 / area;
    float dzx = ((b->iz - a->iz) * (c->y - a->y) - (c->iz - a->iz) * (b->y - a->y)) * inv;
    float dzy = ((c->iz - a->iz) * (b->x - a->x) - (b->iz - a->iz) * (c->x - a->x)) * inv;
    const Vert *v[4] = {a, b, c, a};
    for (i32 y = iy0; y <= iy1; y++) {
        float yy = (float)y + 0.5f, l = x0, r = x1;
        for (i32 e = 0; e < 3; e++) {
            const Vert *p = v[e], *q = v[e + 1];
            float dy = q->y - p->y, dx = q->x - p->x;
            // Inside is where dx * (yy - py) - dy * (x - px) >= 0.
            if (dy > 0) r = fmin1(r, p->x + dx * (yy - p->y) / dy);
            else if (dy < 0) l = fmax1(l, p->x + dx * (yy - p->y) / dy);
            else if (dx * (yy - p->y) < 0) { r = l - 1; break; }
        }
        i32 xa = (i32)__builtin_ceilf(l - 0.5f), xb = (i32)__builtin_ceilf(r - 0.5f) - 1;
        if (xa < 0) xa = 0;
        if (xb >= SW) xb = SW - 1;
        if (xa > xb) continue;
        float z = a->iz + dzx * ((float)xa + 0.5f - a->x) + dzy * (yy - a->y);
        float *d = zb + y * SW + xa;
        u32 *g = gb + y * SW + xa;
        for (i32 n = xb - xa + 1; n > 0; n--, d++, g++, z += dzx) if (z > *d) { *d = z; *g = 0; }
    }
}
static float MAT[64 * 12];
static void tri_solid(const Vert *a, const Vert *b, const Vert *c, u32 mat, i32 twoSided) {
    float area = (b->x - a->x) * (c->y - a->y) - (c->x - a->x) * (b->y - a->y), flip = 1;
    if (area < 0) { if (!twoSided) return; const Vert *t = b; b = c; c = t; area = -area; flip = -1; }
    if (area <= 1e-7f) return;
    float y0 = fmin1(a->y, fmin1(b->y, c->y)), y1 = fmax1(a->y, fmax1(b->y, c->y)), x0 = fmin1(a->x, fmin1(b->x, c->x)), x1 = fmax1(a->x, fmax1(b->x, c->x));
    i32 iy0 = (i32)__builtin_ceilf(y0 - 0.5f), iy1 = (i32)__builtin_ceilf(y1 - 0.5f) - 1;
    if (iy0 < 0) iy0 = 0;
    if (iy1 >= SH) iy1 = SH - 1;
    if (iy0 > iy1 || x1 < 0 || x0 >= (float)SW) return;
    float inv = 1 / area;
#define DX(f) (((b->f - a->f) * (c->y - a->y) - (c->f - a->f) * (b->y - a->y)) * inv)
#define DY(f) (((c->f - a->f) * (b->x - a->x) - (b->f - a->f) * (c->x - a->x)) * inv)
    float zx = DX(iz), zy = DY(iz), ax = DX(nx), ay = DY(nx), bx = DX(ny), by = DY(ny), cx = DX(nz), cy = DY(nz), tx = DX(t), ty = DY(t), ux = DX(u), uy = DY(u), vx = DX(v), vy = DY(v), bump = MAT[mat * 12 + 11];
    const Vert *v[4] = {a, b, c, a};
    for (i32 y = iy0; y <= iy1; y++) {
        float yy = (float)y + 0.5f, l = x0, r = x1;
        for (i32 e = 0; e < 3; e++) {
            const Vert *p = v[e], *q = v[e + 1];
            float dy = q->y - p->y, dx = q->x - p->x;
            if (dy > 0) r = fmin1(r, p->x + dx * (yy - p->y) / dy);
            else if (dy < 0) l = fmax1(l, p->x + dx * (yy - p->y) / dy);
            else if (dx * (yy - p->y) < 0) { r = l - 1; break; }
        }
        i32 xa = (i32)__builtin_ceilf(l - 0.5f), xb = (i32)__builtin_ceilf(r - 0.5f) - 1;
        if (xa < 0) xa = 0;
        if (xb >= SW) xb = SW - 1;
        float ex = (float)xa + 0.5f - a->x, ey = yy - a->y;
        float z = a->iz + zx * ex + zy * ey, n0 = a->nx + ax * ex + ay * ey, n1 = a->ny + bx * ex + by * ey, n2 = a->nz + cx * ex + cy * ey, t = a->t + tx * ex + ty * ey, tu = a->u + ux * ex + uy * ey, tv = a->v + vx * ex + vy * ey;
        i32 o = y * SW + xa;
        for (i32 x = xa; x <= xb; x++, o++, z += zx, n0 += ax, n1 += bx, n2 += cx, t += tx, tu += ux, tv += vx) {
            if (z <= zb[o]) continue;
            zb[o] = z;
            float m0 = n0 * flip, m1 = n1 * flip, m2 = n2 * flip, tint = 1;
            if (bump > 0) {
                float w[4], k = 1 / fsqrt(m0 * m0 + m1 * m1 + m2 * m2 + 1e-12f), d = 1 / z;
                v3 N = V(m0 * k, m1 * k, m2 * k), A = fabs1(N.z) < 0.9f ? unit(V(-N.y, N.x, 0)) : V(1, 0, 0), B = V(N.y * A.z - N.z * A.y, N.z * A.x - N.x * A.z, N.x * A.y - N.y * A.x);
                tile_at(&clothTile, tu * d, tv * d, 0.64f, 1.6f * d / (U[FOCAL] * (float)SS), w);
                float gx = (w[0] - 127.5f) * SLOPE * 0.25f * bump, gy = (w[1] - 127.5f) * SLOPE * 0.25f * bump;
                m0 = N.x - A.x * gx - B.x * gy; m1 = N.y - A.y * gx - B.y * gy; m2 = N.z - A.z * gx - B.z * gy;
                tint = 0.55f + 0.8f * w[2] / 255;
            }
            float s = 1 / (fabs1(m0) + fabs1(m1) + fabs1(m2) + 1e-9f), p = m0 * s, q = m1 * s;
            if (m2 < 0) { float pp = (1 - fabs1(q)) * (p >= 0 ? 1 : -1), qq = (1 - fabs1(p)) * (q >= 0 ? 1 : -1); p = pp; q = qq; }
            u32 ip = (u32)((p * 0.5f + 0.5f) * 4095 + 0.5f), iq = (u32)((q * 0.5f + 0.5f) * 4095 + 0.5f);
            gb[o] = mat << 24 | ip << 12 | iq;
            float tt = t / z * tint;
            tb[o] = (u8)(tt < 0 ? 0 : tt > 1 ? 255 : tt * 255);
        }
    }
}
INLINE v3 unoct(u32 g) {
    float p = (float)((g >> 12) & 4095) / 4095 * 2 - 1, q = (float)(g & 4095) / 4095 * 2 - 1, r = 1 - fabs1(p) - fabs1(q);
    if (r < 0) { float pp = (1 - fabs1(q)) * (p >= 0 ? 1 : -1), qq = (1 - fabs1(p)) * (q >= 0 ? 1 : -1); p = pp; q = qq; }
    return unit(V(p, q, r));
}

// Materials: r, g, b, rough, shine, metal, wrap, glow, fuzz, snow cap.
API(materials) float *materials(void) { return MAT; }

static Vert *vbuf;
static u32 vcap = 0;
static void need_verts(u32 n) { if (n > vcap) { vcap = n + n / 2 + 4096; vbuf = alloc(vcap * sizeof(Vert)); } }

/** Solids: p, n and an optional shade for each point, i for each corner, m is a 3 x 4 place. flags: 1 two sides, 2 not in the picture, 4 no shadow of the lamp, 8 no shadow of the moon. */
static void cube_mesh(const float *p, const u32 *idx, u32 ni, u32 nv, const float *m);
static void smap_mesh(const float *p, const u32 *idx, u32 ni, u32 nv, const float *m);
API(draw) void draw(const float *p, const float *n, const float *shade, const float *uv, u32 nv, const u32 *idx, u32 ni, const float *m, u32 mat, u32 flags) {
    need_verts(nv);
    if (!(flags & 4) && U[LAMP_I] > 0) cube_mesh(p, idx, ni, nv, m);
    if (!(flags & 8) && U[MOON_I] > 0) smap_mesh(p, idx, ni, nv, m);
    if (flags & 2) return;
    v3 eye = UV(EYE), R = UV(RIGHT), Up = UV(UP), F = UV(FWD);
    float f = U[FOCAL] * (float)SS, cx = ((float)W * 0.5f + U[CX]) * (float)SS, cy = ((float)H * 0.5f + U[CY]) * (float)SS;
    // The turn of a direction, for a place with no shear.
    for (u32 k = 0; k < nv; k++) {
        float x = p[k * 3], y = p[k * 3 + 1], z = p[k * 3 + 2];
        v3 w = V(m[0] * x + m[1] * y + m[2] * z + m[3] - eye.x, m[4] * x + m[5] * y + m[6] * z + m[7] - eye.y, m[8] * x + m[9] * y + m[10] * z + m[11] - eye.z);
        float d = dot(w, F);
        Vert *o = vbuf + k;
        if (d < 0.04f) { o->iz = -1; continue; }
        o->iz = 1 / d;
        o->x = cx + dot(w, R) * f * o->iz; o->y = cy - dot(w, Up) * f * o->iz;
        float a = n[k * 3], b = n[k * 3 + 1], c = n[k * 3 + 2];
        o->nx = (m[0] * a + m[1] * b + m[2] * c) * o->iz; o->ny = (m[4] * a + m[5] * b + m[6] * c) * o->iz; o->nz = (m[8] * a + m[9] * b + m[10] * c) * o->iz;
        o->t = (shade ? shade[k] : 1) * o->iz;
        o->u = uv ? uv[k * 2] * o->iz : 0; o->v = uv ? uv[k * 2 + 1] * o->iz : 0;
    }
    for (u32 k = 0; k < ni; k += 3) {
        const Vert *a = vbuf + idx[k], *b = vbuf + idx[k + 1], *c = vbuf + idx[k + 2];
        if (a->iz < 0 || b->iz < 0 || c->iz < 0) continue;
        tri_solid(a, c, b, mat, (i32)(flags & 1));
    }
}

// ── Shadow of the lamp ──────────────────────────────────────────────────────

INLINE void cube_axes(i32 face, v3 d, float *s, float *t, float *r) {
    switch (face) {
        case 0: *r = d.x; *s = d.y; *t = d.z; break;
        case 1: *r = -d.x; *s = d.y; *t = d.z; break;
        case 2: *r = d.y; *s = d.x; *t = d.z; break;
        case 3: *r = -d.y; *s = d.x; *t = d.z; break;
        case 4: *r = d.z; *s = d.x; *t = d.y; break;
        default: *r = -d.z; *s = d.x; *t = d.y; break;
    }
}
#define CNEAR 0.015f
static float *cw;
static u32 ccap = 0;
static void cube_mesh(const float *p, const u32 *idx, u32 ni, u32 nv, const float *m) {
    if (nv > ccap) { ccap = nv + nv / 2 + 4096; cw = alloc(ccap * 12); }
    v3 L = UV(LAMP);
    float far2 = 0, lo[3] = {1e9f, 1e9f, 1e9f}, hi[3] = {-1e9f, -1e9f, -1e9f};
    for (u32 k = 0; k < nv; k++) {
        float x = p[k * 3], y = p[k * 3 + 1], z = p[k * 3 + 2];
        for (i32 c = 0; c < 3; c++) {
            float q = m[c * 4] * x + m[c * 4 + 1] * y + m[c * 4 + 2] * z + m[c * 4 + 3] - (c == 0 ? L.x : c == 1 ? L.y : L.z);
            cw[k * 3 + c] = q;
            if (q < lo[c]) lo[c] = q;
            if (q > hi[c]) hi[c] = q;
        }
    }
    (void)far2;
    for (i32 c = 0; c < 3; c++) if (lo[c] > 14 || hi[c] < -14) return;
    for (i32 face = 0; face < 6; face++) {
        i32 axis = face >> 1;
        if ((face & 1) == 0 ? hi[axis] < CNEAR : lo[axis] > -CNEAR) continue;
        float *buf = cube + face * CUBE * CUBE;
        for (u32 k = 0; k < ni; k += 3) {
            float sx[3], sy[3], iz[3];
            i32 ok = 1;
            for (i32 c = 0; c < 3; c++) {
                const float *q = cw + idx[k + (u32)c] * 3;
                float s, t, r;
                cube_axes(face, V(q[0], q[1], q[2]), &s, &t, &r);
                if (r < CNEAR) { ok = 0; break; }
                iz[c] = 1 / r; sx[c] = (s * iz[c] * 0.5f + 0.5f) * CUBE; sy[c] = (t * iz[c] * 0.5f + 0.5f) * CUBE;
            }
            if (!ok) continue;
            float y0 = fmin1(sy[0], fmin1(sy[1], sy[2])), y1 = fmax1(sy[0], fmax1(sy[1], sy[2])), x0 = fmin1(sx[0], fmin1(sx[1], sx[2])), x1 = fmax1(sx[0], fmax1(sx[1], sx[2]));
            if (y1 < 0 || x1 < 0 || y0 >= CUBE || x0 >= CUBE) continue;
            float area = (sx[1] - sx[0]) * (sy[2] - sy[0]) - (sx[2] - sx[0]) * (sy[1] - sy[0]);
            if (fabs1(area) < 1e-6f) continue;
            i32 o1 = 1, o2 = 2;
            if (area < 0) { o1 = 2; o2 = 1; area = -area; }
            float inv = 1 / area, dzx = ((iz[o1] - iz[0]) * (sy[o2] - sy[0]) - (iz[o2] - iz[0]) * (sy[o1] - sy[0])) * inv, dzy = ((iz[o2] - iz[0]) * (sx[o1] - sx[0]) - (iz[o1] - iz[0]) * (sx[o2] - sx[0])) * inv;
            float px[4] = {sx[0], sx[o1], sx[o2], sx[0]}, py[4] = {sy[0], sy[o1], sy[o2], sy[0]};
            i32 iy0 = (i32)__builtin_ceilf(y0 - 0.5f), iy1 = (i32)__builtin_ceilf(y1 - 0.5f) - 1;
            if (iy0 < 0) iy0 = 0;
            if (iy1 >= CUBE) iy1 = CUBE - 1;
            for (i32 y = iy0; y <= iy1; y++) {
                float yy = (float)y + 0.5f, l = x0, r = x1;
                for (i32 e = 0; e < 3; e++) {
                    float dy = py[e + 1] - py[e], dx = px[e + 1] - px[e];
                    if (dy > 0) r = fmin1(r, px[e] + dx * (yy - py[e]) / dy);
                    else if (dy < 0) l = fmax1(l, px[e] + dx * (yy - py[e]) / dy);
                    else if (dx * (yy - py[e]) < 0) { r = l - 1; break; }
                }
                i32 xa = (i32)__builtin_ceilf(l - 0.5f), xb = (i32)__builtin_ceilf(r - 0.5f) - 1;
                if (xa < 0) xa = 0;
                if (xb >= CUBE) xb = CUBE - 1;
                float z = iz[0] + dzx * ((float)xa + 0.5f - px[0]) + dzy * (yy - py[0]);
                for (i32 x = xa; x <= xb; x++, z += dzx) if (z > buf[y * CUBE + x]) buf[y * CUBE + x] = z;
            }
        }
    }
}
INLINE i32 cube_face(v3 d, float *s, float *t, float *r) {
    float ax = fabs1(d.x), ay = fabs1(d.y), az = fabs1(d.z);
    i32 face = ax >= ay && ax >= az ? (d.x > 0 ? 0 : 1) : ay >= az ? (d.y > 0 ? 2 : 3) : (d.z > 0 ? 4 : 5);
    cube_axes(face, d, s, t, r);
    return face;
}
/** How much of the lamp a place sees, 0 to 1. d is from the lamp to the place. */
INLINE float lamp_seen(v3 d, float bias) {
    float s, t, r;
    i32 face = cube_face(d, &s, &t, &r);
    float ir = 1 / r, fx = (s * ir * 0.5f + 0.5f) * CUBE - 0.5f, fy = (t * ir * 0.5f + 0.5f) * CUBE - 0.5f;
    i32 xi = ifloor(fx), yi = ifloor(fy);
    float u = fx - (float)xi, v = fy - (float)yi, ref = 1 / (r - bias), q[4];
    const float *buf = cube + face * CUBE * CUBE;
    for (i32 k = 0; k < 4; k++) {
        i32 x = xi + (k & 1), y = yi + (k >> 1);
        x = x < 0 ? 0 : x >= CUBE ? CUBE - 1 : x; y = y < 0 ? 0 : y >= CUBE ? CUBE - 1 : y;
        q[k] = buf[y * CUBE + x] > ref ? 0 : 1;
    }
    return lerp(lerp(q[0], q[1], u), lerp(q[2], q[3], u), v);
}
/** The same for fog: the bars of the cage take only a part of the light, so that they make rays and no hard bands. */
INLINE float lamp_fog(v3 d, float bias) {
    float s, t, r;
    i32 face = cube_face(d, &s, &t, &r);
    float ir = 1 / r;
    i32 x = (i32)((s * ir * 0.5f + 0.5f) * CUBE), y = (i32)((t * ir * 0.5f + 0.5f) * CUBE);
    x = x < 0 ? 0 : x >= CUBE ? CUBE - 1 : x; y = y < 0 ? 0 : y >= CUBE ? CUBE - 1 : y;
    float o = cube[(face * CUBE + y) * CUBE + x];
    return o > 1 / (r - bias) ? (o > 6 ? 0.72f : 0) : 1;
}
INLINE float lamp_seen1(v3 d, float bias) {
    float s, t, r;
    i32 face = cube_face(d, &s, &t, &r);
    float ir = 1 / r;
    i32 x = (i32)((s * ir * 0.5f + 0.5f) * CUBE), y = (i32)((t * ir * 0.5f + 0.5f) * CUBE);
    x = x < 0 ? 0 : x >= CUBE ? CUBE - 1 : x; y = y < 0 ? 0 : y >= CUBE ? CUBE - 1 : y;
    return cube[(face * CUBE + y) * CUBE + x] > 1 / (r - bias) ? 0 : 1;
}
static const float PX[8] = {-0.94f, 0.94f, -0.1f, 0.34f, -0.5f, 0.55f, -0.38f, 0.1f}, PY[8] = {-0.4f, -0.77f, -0.93f, 0.29f, 0.86f, 0.8f, 0.1f, -0.25f};
static float jitC = 1, jitS = 0;
/** The same, for a flame that is not a point: the shadow is softer where it is far from what throws it. */
INLINE float lamp_soft(v3 d, float bias, float size) {
    float l2 = dot(d, d), l = fsqrt(l2);
    v3 n = mul(d, 1 / l), a = fabs1(n.z) < 0.8f ? unit(V(-n.y, n.x, 0)) : unit(V(0, -n.z, n.y));
    v3 b = V(n.y * a.z - n.z * a.y, n.z * a.x - n.x * a.z, n.x * a.y - n.y * a.x);
    float k = size * l, s = 0;
    // Most places see all of the flame, or none of it: five looks say so.
    float first = lamp_seen1(d, bias);
    i32 same = 1;
    for (i32 i = 0; i < 4 && same; i++) same = lamp_seen1(add(add(d, a, (PX[i] * jitC - PY[i] * jitS) * k * 1.15f), b, (PX[i] * jitS + PY[i] * jitC) * k * 1.15f), bias) == first;
    if (same) return first;
    for (i32 i = 0; i < 8; i++) s += lamp_seen(add(add(d, a, (PX[i] * jitC - PY[i] * jitS) * k), b, (PX[i] * jitS + PY[i] * jitC) * k), bias);
    return s * 0.125f;
}

// ── Shadow of solids in the moon ────────────────────────────────────────────

static void smap_mesh(const float *p, const u32 *idx, u32 ni, u32 nv, const float *m) {
    if (nv > ccap) { ccap = nv + nv / 2 + 4096; cw = alloc(ccap * 12); }
    float k = SMAP / (2 * smHalf), lo = 1e9f, hi = -1e9f;
    for (u32 i = 0; i < nv; i++) {
        float x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2];
        v3 w = sub(V(m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]), smAt);
        float a = (dot(w, smX) + smHalf) * k;
        cw[i * 3] = a; cw[i * 3 + 1] = (dot(w, smY) + smHalf) * k; cw[i * 3 + 2] = dot(w, smZ);
        if (a < lo) lo = a;
        if (a > hi) hi = a;
    }
    if (hi < 0 || lo > SMAP) return;
    for (u32 t = 0; t < ni; t += 3) {
        const float *a = cw + idx[t] * 3, *b = cw + idx[t + 1] * 3, *c = cw + idx[t + 2] * 3;
        float area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
        if (fabs1(area) < 1e-6f) continue;
        if (area < 0) { const float *q = b; b = c; c = q; area = -area; }
        float y0 = fmin1(a[1], fmin1(b[1], c[1])), y1 = fmax1(a[1], fmax1(b[1], c[1])), x0 = fmin1(a[0], fmin1(b[0], c[0])), x1 = fmax1(a[0], fmax1(b[0], c[0]));
        if (y1 < 0 || x1 < 0 || y0 >= SMAP || x0 >= SMAP) continue;
        float inv = 1 / area, dzx = ((b[2] - a[2]) * (c[1] - a[1]) - (c[2] - a[2]) * (b[1] - a[1])) * inv, dzy = ((c[2] - a[2]) * (b[0] - a[0]) - (b[2] - a[2]) * (c[0] - a[0])) * inv;
        const float *v[4] = {a, b, c, a};
        i32 iy0 = (i32)__builtin_ceilf(y0 - 0.5f), iy1 = (i32)__builtin_ceilf(y1 - 0.5f) - 1;
        if (iy0 < 0) iy0 = 0;
        if (iy1 >= SMAP) iy1 = SMAP - 1;
        for (i32 y = iy0; y <= iy1; y++) {
            float yy = (float)y + 0.5f, l = x0, r = x1;
            for (i32 e = 0; e < 3; e++) {
                float dy = v[e + 1][1] - v[e][1], dx = v[e + 1][0] - v[e][0];
                if (dy > 0) r = fmin1(r, v[e][0] + dx * (yy - v[e][1]) / dy);
                else if (dy < 0) l = fmax1(l, v[e][0] + dx * (yy - v[e][1]) / dy);
                else if (dx * (yy - v[e][1]) < 0) { r = l - 1; break; }
            }
            i32 xa = (i32)__builtin_ceilf(l - 0.5f), xb = (i32)__builtin_ceilf(r - 0.5f) - 1;
            if (xa < 0) xa = 0;
            if (xb >= SMAP) xb = SMAP - 1;
            float z = a[2] + dzx * ((float)xa + 0.5f - a[0]) + dzy * (yy - a[1]);
            for (i32 x = xa; x <= xb; x++, z += dzx) if (z > smap[y * SMAP + x]) smap[y * SMAP + x] = z;
        }
    }
}
INLINE float moon_solids(v3 P, float bias) {
    v3 w = sub(P, smAt);
    float k = SMAP / (2 * smHalf), fx = (dot(w, smX) + smHalf) * k - 0.5f, fy = (dot(w, smY) + smHalf) * k - 0.5f, z = dot(w, smZ) + bias;
    if (fx < 2 || fy < 2 || fx > SMAP - 4 || fy > SMAP - 4) return 1;
    float s = 0;
    for (i32 i = 0; i < 8; i++) {
        float x = fx + PX[i] * 2.6f, y = fy + PY[i] * 2.6f;
        s += smap[(i32)y * SMAP + (i32)x] > z ? 0 : 1;
    }
    return s * 0.125f;
}

// ── Start of a frame ────────────────────────────────────────────────────────

API(begin) void begin(float fx, float fy, float fz, float reach) {
    for (i32 k = 0; k < SW * SH; k++) zb[k] = 0;
    memset(gb, 0, (unsigned long)(SW * SH) * 4);
    if (U[LAMP_I] > 0) memset(cube, 0, 6 * CUBE * CUBE * 4);
    smHalf = reach;
    smAt = V(fx, fy, fz);
    smZ = unit(UV(MOON));
    smX = unit(V(-smZ.y, smZ.x, 0));
    smY = V(smZ.y * smX.z - smZ.z * smX.y, smZ.z * smX.x - smZ.x * smX.z, smZ.x * smX.y - smZ.y * smX.x);
    if (U[MOON_I] > 0) for (i32 k = 0; k < SMAP * SMAP; k++) smap[k] = -1e9f;
    sinkNow = U[MORPH];
    patchOn = 0;
}

/** Prints in the snow: x, y, heading, long, wide, deep for each. */
API(prints) void prints(const float *q, i32 count, float cx, float cy) {
    patchOn = 1;
    patchX = cx - PATCH * PATCH_RES * 0.5f; patchY = cy - PATCH * PATCH_RES * 0.5f;
    memset(patch, 0, PATCH * PATCH * 4);
    for (i32 k = 0; k < count; k++, q += 6) {
        // cos and sin come in q[2] and q[3] as a direction; q[4] is half of the length, q[5] is the depth.
        float px = (q[0] - patchX) / PATCH_RES, py = (q[1] - patchY) / PATCH_RES, c = q[2], s = q[3], L = q[4], deep = q[5], R = L * 2.4f / PATCH_RES;
        i32 x0 = (i32)(px - R), x1 = (i32)(px + R), y0 = (i32)(py - R), y1 = (i32)(py + R);
        if (x0 < 1) x0 = 1; if (y0 < 1) y0 = 1; if (x1 > PATCH - 2) x1 = PATCH - 2; if (y1 > PATCH - 2) y1 = PATCH - 2;
        for (i32 y = y0; y <= y1; y++) for (i32 x = x0; x <= x1; x++) {
            float dx = ((float)x - px) * PATCH_RES, dy = ((float)y - py) * PATCH_RES, u = (dx * c + dy * s) / L, v = (-dx * s + dy * c) / (L * 0.42f);
            // A sole: round at the toe and at the heel, and narrow in the middle.
            float w = 1 - 0.28f * fexp(-(u + 0.1f) * (u + 0.1f) * 9), e = fsqrt(u * u * u * u + v * v / (w * w));
            float in = smooth(1.06f, 0.86f, e), rim = fexp(-(e - 1.28f) * (e - 1.28f) * 14);
            float tread = in * 0.14f * (u * 5 - __builtin_floorf(u * 5) < 0.4f ? 1 : 0);
            float h = -deep * in * (1 - tread) + deep * 0.22f * rim, *o = patch + y * PATCH + x;
            if (h < *o || (h > 0 && *o > -deep * 0.1f)) *o = h < 0 ? fmin1(*o, h) : fmax1(*o, h);
        }
    }
}
INLINE float patch_at(float x, float y) {
    float fx = (x - patchX) / PATCH_RES, fy = (y - patchY) / PATCH_RES;
    if (fx < 2 || fy < 2 || fx > PATCH - 4 || fy > PATCH - 4) return 0;
    i32 xi = (i32)fx, yi = (i32)fy;
    float u = fx - (float)xi, v = fy - (float)yi;
    const float *p = patch + yi * PATCH + xi;
    return lerp(lerp(p[0], p[1], u), lerp(p[PATCH], p[PATCH + 1], u), v);
}

/** The land as triangles: fans around the eye, so that each one is about the same size in the picture. */
API(draw_land) void draw_land(float q, float ratio, float maxR) {
    v3 eye = UV(EYE), R = UV(RIGHT), Up = UV(UP), F = UV(FWD);
    float f = U[FOCAL] * (float)SS, cx = ((float)W * 0.5f + U[CX]) * (float)SS, cy = ((float)H * 0.5f + U[CY]) * (float)SS;
    float high = eye.z - ground_lod(eye.x, eye.y, 0.1f);
    if (high < 0.3f) high = 0.3f;
    // The part of the circle that the picture can see.
    float yaw, range;
    float fl = fsqrt(F.x * F.x + F.y * F.y), hw = ((float)W * 0.5f + fabs1(U[CX])) / U[FOCAL], hh = ((float)H * 0.5f + fabs1(U[CY])) / U[FOCAL];
    float pitch = fatan(F.z / fmax1(fl, 1e-4f)), reach = fatan(fsqrt(hw * hw + hh * hh));
    i32 full = fl < 1e-3f || -pitch + reach > 1.45f;
    float yx = fl > 1e-3f ? F.x / fl : 1, yy = fl > 1e-3f ? F.y / fl : 0;
    yaw = 0;
    range = full ? PI : fmin1(PI, reach / fmax1(0.12f, (fabs1(pitch) + reach < 1.5f ? __builtin_fmaxf(0.12f, 1 - 0.55f * (fabs1(pitch) + hh)) : 0.12f)));
    (void)yaw;
    i32 cols = (i32)(2 * range / (q / U[FOCAL])) + 2;
    if (cols > 2600) cols = 2600;
    static Vert *rows[2];
    static float *dirs;
    if (!rows[0]) { rows[0] = alloc(2604 * sizeof(Vert)); rows[1] = alloc(2604 * sizeof(Vert)); dirs = alloc(2604 * 8); }
    for (i32 k = 0; k <= cols; k++) {
        float a = -range + 2 * range * (float)k / (float)cols;
        // cos and sin with a series: the angle is at most pi.
        float h = a * 0.25f, s2 = h * h, sn = h * (1 - s2 / 6 * (1 - s2 / 20 * (1 - s2 / 42))), cs = 1 - s2 / 2 * (1 - s2 / 12 * (1 - s2 / 30));
        for (i32 d = 0; d < 2; d++) { float s = 2 * sn * cs; cs = cs * cs - sn * sn; sn = s; }
        dirs[k * 2] = yx * cs - yy * sn; dirs[k * 2 + 1] = yx * sn + yy * cs;
    }
    float r = 0, step = fmax1(0.02f, high * (ratio - 1));
    i32 cur = 0, first = 1;
    while (r < maxR) {
        Vert *row = rows[cur], *old = rows[1 - cur];
        float dist = fsqrt(r * r + high * high), cell = fmax1(dist * q / U[FOCAL], step * 0.7f);
        i32 any = 0;
        for (i32 k = 0; k <= cols; k++) {
            float x = eye.x + dirs[k * 2] * r, y = eye.y + dirs[k * 2 + 1] * r;
            Vert *o = row + k;
            // A place far outside of the picture needs no height.
            v3 w = V(x - eye.x, y - eye.y, -high);
            float d0 = dot(w, F);
            if (r > 4 * high + 30 && d0 < -60) { o->iz = -1; continue; }
            float z = ground_lod(x, y, cell);
            w.z = z - eye.z;
            float d = dot(w, F);
            if (d < 0.03f) { o->iz = -1; continue; }
            o->iz = 1 / d;
            o->x = cx + dot(w, R) * f * o->iz; o->y = cy - dot(w, Up) * f * o->iz;
            any = 1;
        }
        if (!first && any) for (i32 k = 0; k < cols; k++) {
            const Vert *a = old + k, *b = old + k + 1, *c = row + k + 1, *d = row + k;
            if (a->iz < 0 || b->iz < 0 || c->iz < 0 || d->iz < 0) continue;
            float xl = fmin1(fmin1(a->x, b->x), fmin1(c->x, d->x)), xh = fmax1(fmax1(a->x, b->x), fmax1(c->x, d->x));
            if (xh < 0 || xl > (float)SW) continue;
            float yl = fmin1(fmin1(a->y, b->y), fmin1(c->y, d->y)), yh = fmax1(fmax1(a->y, b->y), fmax1(c->y, d->y));
            if (yh < 0 || yl > (float)SH) continue;
            // Seen from over it, the land goes to the left as the angle grows.
            tri_land(a, b, c); tri_land(a, c, d);
            tri_land(a, c, b); tri_land(a, d, c);
        }
        first = 0;
        cur = 1 - cur;
        step = fmax1(0.02f, fmin1(dist * (ratio - 1), 0.02f + r * 0.09f + high * 0.02f));
        r += step;
    }
}

// ── Light of a place ────────────────────────────────────────────────────────

INLINE float sky_phase(float c) { float g = U[PHASE]; float d = 1 + g * g - 2 * g * c; return (1 - g * g) / (d * fsqrt(d)); }
INLINE v3 blades(v3 P, float foot) {
    v3 out = V(0, 0, 0);
    i32 n = (i32)U[BLADES];
    for (i32 k = 0; k < n; k++) {
        const float *b = U + BLADE0 + k * 8;
        float dx = b[2] - b[0], dy = b[3] - b[1], l2 = dx * dx + dy * dy;
        if (l2 < 1e-6f) continue;
        float t = ((P.x - b[0]) * dx + (P.y - b[1]) * dy) / l2, q = clamp1(t), ex = P.x - b[0] - dx * q, ey = P.y - b[1] - dy * q;
        float w = fmax1(b[4] * (1 - 0.5f * q), foot * 0.8f), d2 = ex * ex + ey * ey;
        float k2 = fexp(-d2 / (w * w)) + 0.12f * fexp(-d2 / (w * w * 30));
        out.x += b[5] * k2; out.y += b[6] * k2; out.z += b[7] * k2;
    }
    return out;
}
INLINE v3 lightmap_at(float x, float y) {
    float fx = (x + lmapHalf) / (2 * lmapHalf) * LMAP - 0.5f, fy = (y + lmapHalf) / (2 * lmapHalf) * LMAP - 0.5f;
    if (fx < 0 || fy < 0 || fx > LMAP - 2 || fy > LMAP - 2) return V(0, 0, 0);
    i32 xi = (i32)fx, yi = (i32)fy;
    float u = fx - (float)xi, v = fy - (float)yi;
    const float *p = lmap + (yi * LMAP + xi) * 3, *q = p + LMAP * 3;
    return V(lerp(lerp(p[0], p[3], u), lerp(q[0], q[3], u), v), lerp(lerp(p[1], p[4], u), lerp(q[1], q[4], u), v), lerp(lerp(p[2], p[5], u), lerp(q[2], q[5], u), v));
}

static v3 shade_land(v3 P, v3 view, float dist, float px, float pz) {
    (void)pz;
    float foot = dist * px, m[4], snow, open, gx, gy;
    float far = smooth(mapA.half - 24, mapA.half - 4, fmax1(fabs1(P.x), fabs1(P.y)));
    if (far < 1) map_m(&mapA, P.x, P.y, foot * 1.4f, m);
    if (far > 0) { float q[4]; map_m(&mapB, P.x, P.y, foot * 1.4f, q); if (far < 1) for (i32 c = 0; c < 4; c++) m[c] = lerp(m[c], q[c], far); else for (i32 c = 0; c < 4; c++) m[c] = q[c]; }
    gx = (m[0] - 127) * SLOPE; gy = (m[1] - 127) * SLOPE; snow = m[2] / 255; open = m[3] / 255;
    float shadeTone = 0.5f, rough = 0, sn = clamp1(snow * U[SNOW]);
    v3 N = unit(V(-gx, -gy, 1)), bumpV = V(0, 0, 0);
    if (foot < 2.2f) {
        float fade = smooth(2.2f, 0.4f, foot), near = smooth(0.5f, 0.12f, foot), a[4], b[4];
        if (sn < 0.995f) {
            // The rock is drawn on the three planes of space, and each surface takes the ones that it faces.
            float wx = N.x * N.x, wy = N.y * N.y, wz = N.z * N.z, ws = 0, tone = 0, hh = 0;
            wx *= wx; wy *= wy; wz *= wz;
            float most = fmax1(wx, fmax1(wy, wz));
            for (i32 k = 0; k < 3; k++) {
                float w = k == 0 ? wx : k == 1 ? wy : wz;
                if (w < most * 0.12f) continue;
                float u = k == 0 ? P.y : P.x, v = k == 2 ? P.y : P.z;
                tile_at(&rockTile, u, v, 6, foot, a);
                tile_at(&rockTile, v * 0.98f + 3.1f, u * 1.02f + 1.3f, 1.17f, foot, b);
                float su = (a[0] - 127) * SLOPE + (b[1] - 127) * SLOPE * 0.5f * near, sv = (a[1] - 127) * SLOPE + (b[0] - 127) * SLOPE * 0.5f * near;
                if (k == 0) bumpV = add(bumpV, V(0, -su, -sv), w); else if (k == 1) bumpV = add(bumpV, V(-su, 0, -sv), w); else bumpV = add(bumpV, V(-su, -sv, 0), w);
                tone += w * lerp(a[2], 0.6f * a[2] + 0.4f * b[2], near); hh += w * a[3]; ws += w;
            }
            tone /= ws * 255; hh /= ws * 255;
            bumpV = mul(bumpV, 1 / ws);
            // Snow lies in the low places of the rock, with an edge.
            float snd = sn + (0.5f - hh) * 0.9f * fade + (0.5f - tone) * 0.25f * near;
            sn = lerp(sn, smooth(0.5f - 0.1f - 0.4f * (1 - fade), 0.5f + 0.1f + 0.4f * (1 - fade), snd), fade);
            float r = (1 - sn) * fade;
            bumpV = mul(bumpV, r * 1.15f);
            shadeTone = lerp(shadeTone, tone, r);
            rough = r;
        }
        if (sn > 0.01f) {
            tile_at(&snowTile, P.x, P.y, 6, foot, a);
            tile_at(&snowTile, P.y * 0.97f + 1.7f, P.x * 1.01f, 0.93f, foot, b);
            float r = sn * fade;
            bumpV = add(bumpV, V(-((a[0] - 127.5f) * SLOPE * 0.3f + (b[0] - 127.5f) * SLOPE * 0.09f), -((a[1] - 127.5f) * SLOPE * 0.3f + (b[1] - 127.5f) * SLOPE * 0.09f), 0), r);
            shadeTone = lerp(shadeTone, 0.5f * a[2] / 255 + 0.5f * b[2] / 255, r);
        }
    }
    float printDark = 1;
    if (patchOn && foot < 0.06f) {
        float e = 0.02f, h = patch_at(P.x, P.y), hx = (patch_at(P.x + e, P.y) - patch_at(P.x - e, P.y)) / (2 * e), hy = (patch_at(P.x, P.y + e) - patch_at(P.x, P.y - e)) / (2 * e), k = smooth(0.06f, 0.02f, foot) * (0.35f + 0.65f * sn);
        bumpV = add(bumpV, V(-hx, -hy, 0), 1.2f * k);
        printDark = 1 - clamp1(-h * 9) * 0.5f * k;
    }
    N = unit(add(N, bumpV, 1));
    v3 rock = mix3(V(0.085f, 0.08f, 0.078f), V(0.25f, 0.225f, 0.2f), shadeTone);
    v3 white = mul(mix3(V(0.66f, 0.71f, 0.8f), V(0.86f, 0.89f, 0.94f), shadeTone), printDark);
    v3 C = mix3(rock, white, sn);
    // The sky and the moon.
    float hemi = 0.5f + 0.5f * N.z;
    v3 light = mul(mix3(UV(AMB_LOW), UV(AMB_TOP), hemi), open * (1 - 0.35f * rough * (1 - shadeTone)));
    v3 M = UV(MOON);
    float nm = dot(N, M);
    if (U[MOON_I] > 0 && nm > -0.25f) {
        float seen = far < 1 ? lerp(1, moon_at(P.x, P.y), U[MOON_SHADE] * (1 - far)) : 1;
        if (seen > 0.01f) seen *= moon_solids(P, 0.06f);
        float d = sn > 0.5f ? clamp1((nm + 0.12f) / 1.12f) : clamp1(nm);
        light = add(light, UV(MOON_C), U[MOON_I] * d * seen);
        if (seen > 0.1f && U[SPARKLE] > 0 && sn > 0.4f) {
            v3 h = unit(sub(M, view));
            float s = fmax1(0, dot(N, h));
            light = add(light, UV(MOON_C), U[MOON_I] * 0.35f * fpow(s, 22) * seen);
        }
    }
    v3 out = mulv(C, light);
    if (U[LAMP_I] > 0) {
        v3 d = sub(P, UV(LAMP));
        float l2 = dot(d, d);
        if (l2 < 2200) {
            float l = fsqrt(l2), nl = -dot(N, d) / l, wrap = lerp(0.05f, 0.22f, sn), lit = (nl + wrap) / (1 + wrap);
            if (lit > 0) {
                float seen = 1;
                if (U[LAMP_SHADE] > 0) {
                    seen = l < 13 ? lamp_soft(d, 0.02f + 0.004f * l, 0.012f) : 1;
                    // The land hides the lamp too.
                    if (seen > 0.02f && l > 1.2f) {
                        v3 L = UV(LAMP);
                        float gap = 1;
                        for (i32 k = 1; k <= 7; k++) {
                            float t = (float)k / 8, x = lerp(P.x, L.x, t), y = lerp(P.y, L.y, t), z = lerp(P.z, L.z, t);
                            float h = fmax1(fabs1(x), fabs1(y)) < mapA.half - 8 ? map_z(&mapA, l > 14 ? 2 : 1, x, y) : map_z(&mapB, 0, x, y);
                            if (sinkNow != 0) h += sinkNow * sink0(x, y);
                            gap = fmin1(gap, 0.5f + (z - h + 0.12f * t) / (0.10f * l * t + 0.08f));
                        }
                        seen *= clamp1(gap);
                    }
                }
                float I = U[LAMP_I] / (l2 + 0.2f) * seen;
                v3 Lc = UV(LAMP_C);
                out = add(out, mulv(C, Lc), I * lit * (0.6f + 0.4f * open));
                // Snow lets some light through it, which comes out warmer.
                if (sn > 0.1f) out = add(out, mulv(V(0.5f, 0.36f, 0.26f), Lc), I * sn * 0.09f);
                v3 h = unit(sub(mul(d, -1 / l), view));
                float s = fmax1(0, dot(N, h));
                out = add(out, Lc, I * lit * (sn * 0.1f * fpow(s, 14) + (1 - sn) * 0.09f * fpow(s, 26)));
                if (U[SPARKLE] > 0 && sn > 0.5f && foot < 0.012f) {
                    // Crystals that face the right way for this eye.
                    i32 ix = ifloor(P.x * 70), iy = ifloor(P.y * 70);
                    float r1 = hashf(ix, iy), r2 = hashf(ix + 71, iy - 13), ox = P.x * 70 - (float)ix - 0.2f - 0.6f * hashf(ix, iy + 5), oy = P.y * 70 - (float)iy - 0.2f - 0.6f * hashf(ix + 5, iy);
                    v3 fn = unit(V(N.x + (r1 - 0.5f) * 1.2f, N.y + (r2 - 0.5f) * 1.2f, N.z));
                    float g = fpow(fmax1(0, dot(fn, h)), 220) * fexp(-(ox * ox + oy * oy) * 22) * smooth(0.012f, 0.003f, foot);
                    out = add(out, V(1, 0.9f, 0.75f), I * g * 9 * U[SPARKLE]);
                }
            }
        }
    }
    // Lines of light through the places of equal height, which are places of equal loss.
    if (U[CONT] > 0 && far < 1) {
        float step = U[CONT_STEP], k = __builtin_floorf(P.z / step + 0.5f), h = k * step;
        if (h >= U[CONT_LO] && h <= U[CONT_HI] + 0.01f) {
            float g = fsqrt(gx * gx + gy * gy), d = fabs1(P.z - h) / (g + 0.06f), w = fmax1(U[CONT_W], foot * 0.8f), edge = smooth(U[CONT_R] * 1.15f, U[CONT_R] * 0.85f, fsqrt(P.x * P.x + (P.y + 50) * (P.y + 50)));
            float i = (fexp(-d * d / (w * w)) + 0.1f * fexp(-d * d / (w * w * 26))) * U[CONT] * edge, t = clamp1((h - U[CONT_LO]) / fmax1(U[CONT_HI] - U[CONT_LO], 0.01f));
            out = add(out, mix3(UV(CONT_LOW), UV(CONT_TOP), t), i * (0.5f + 0.5f * sn));
        }
    }
    if (U[BLADES] > 0) { v3 b = blades(P, foot); out = add(out, mulv(b, mix3(V(0.5f, 0.5f, 0.5f), V(1, 1, 1), sn)), 0.55f + 0.45f * clamp1(N.z)); }
    if (U[LIGHTMAP] > 0) out = add(out, mulv(C, lightmap_at(P.x, P.y)), U[LIGHTMAP] * (0.4f + 0.6f * N.z));
    return out;
}
/** The relief of rock on the planes of space, and its tone and height. */
static v3 rock_relief(v3 P, v3 N, float foot, float *toneOut, float *highOut) {
    float wx = N.x * N.x, wy = N.y * N.y, wz = N.z * N.z, ws = 0, tone = 0, hh = 0, a[4], b[4], near = smooth(0.5f, 0.12f, foot);
    v3 out = V(0, 0, 0);
    wx *= wx; wy *= wy; wz *= wz;
    float most = fmax1(wx, fmax1(wy, wz));
    for (i32 k = 0; k < 3; k++) {
        float w = k == 0 ? wx : k == 1 ? wy : wz;
        if (w < most * 0.12f) continue;
        float u = k == 0 ? P.y : P.x, v = k == 2 ? P.y : P.z;
        tile_at(&rockTile, u, v, 6, foot, a);
        tile_at(&rockTile, v * 0.98f + 3.1f, u * 1.02f + 1.3f, 1.17f, foot, b);
        float su = (a[0] - 127) * SLOPE + (b[1] - 127) * SLOPE * 0.5f * near, sv = (a[1] - 127) * SLOPE + (b[0] - 127) * SLOPE * 0.5f * near;
        if (k == 0) out = add(out, V(0, -su, -sv), w); else if (k == 1) out = add(out, V(-su, 0, -sv), w); else out = add(out, V(-su, -sv, 0), w);
        tone += w * lerp(a[2], 0.6f * a[2] + 0.4f * b[2], near); hh += w * a[3]; ws += w;
    }
    *toneOut = tone / (ws * 255); *highOut = hh / (ws * 255);
    return mul(out, 1 / ws);
}
static v3 shade_solid(v3 P, v3 view, float dist, u32 g, u32 tone) {
    const float *m = MAT + (g >> 24) * 12;
    v3 N = unoct(g), C = V(m[0], m[1], m[2]);
    float shade = (float)tone / 255, shine = m[4], gloss = 2 + 140 * (1 - m[3]) * (1 - m[3]), wrap = m[6], fuzz = m[8], snowHigh = 0.5f, rockTone = 0.5f, sn = 0;
    v3 relief = V(0, 0, 0);
    if (m[10] > 0) relief = rock_relief(P, N, dist / U[FOCAL], &rockTone, &snowHigh);
    if (m[9] > 0) { float e = m[10] > 0 ? 0.07f : 0.12f; sn = smooth(0.62f - e, 0.62f + e, N.z + 0.25f * (shade - 0.6f) + (m[10] > 0 ? (0.5f - snowHigh) * 0.8f : 0)) * m[9]; }
    if (m[10] > 0) { N = unit(add(N, relief, m[10] * (1 - 0.85f * sn))); C = mul(C, 0.5f + rockTone); }
    C = mul(C, shade);
    C = mix3(C, V(0.78f, 0.82f, 0.9f), sn);
    float hemi = 0.5f + 0.5f * N.z;
    v3 amb = mix3(UV(AMB_LOW), UV(AMB_TOP), hemi), out = mulv(C, mul(amb, 0.55f + 0.45f * shade));
    float rim = 1 + dot(N, view);
    rim = clamp1(rim);
    v3 M = UV(MOON);
    if (U[MOON_I] > 0) {
        float nm = (dot(N, M) + wrap) / (1 + wrap);
        if (nm > 0) {
            float seen = moon_solids(P, 0.035f);
            if (fmax1(fabs1(P.x), fabs1(P.y)) < mapA.half - 8) seen *= lerp(1, moon_at(P.x, P.y), U[MOON_SHADE]);
            v3 h = unit(sub(M, view));
            out = add(out, mulv(C, UV(MOON_C)), U[MOON_I] * nm * seen);
            out = add(out, UV(MOON_C), U[MOON_I] * nm * seen * shine * fpow(fmax1(0, dot(N, h)), gloss) * (1 + gloss * 0.06f));
            if (fuzz > 0) out = add(out, UV(MOON_C), U[MOON_I] * seen * fuzz * rim * rim * rim * clamp1(nm + 0.3f) * 0.6f);
        }
    }
    if (U[LAMP_I] > 0) {
        v3 d = sub(P, UV(LAMP));
        float l2 = dot(d, d), l = fsqrt(l2), nl = (-dot(N, d) / l + wrap) / (1 + wrap);
        if (nl > 0) {
            float seen = U[LAMP_SHADE] > 0 && l < 13 ? lamp_soft(d, 0.018f + 0.006f * l, 0.01f) : 1, I = 0.62f * U[LAMP_I] / (l2 + 0.34f) * seen;
            v3 h = unit(sub(mul(d, -1 / l), view)), Lc = UV(LAMP_C);
            out = add(out, mulv(C, Lc), I * nl * (1 - 0.6f * m[5]));
            v3 sc = m[5] > 0.5f ? mulv(C, Lc) : Lc;
            out = add(out, sc, I * nl * shine * fpow(fmax1(0, dot(N, h)), gloss) * (1 + gloss * 0.06f));
            if (fuzz > 0) out = add(out, mulv(Lc, mix3(C, V(0.3f, 0.3f, 0.3f), 0.5f)), I * fuzz * rim * rim * rim * 0.8f);
        }
    }
    if (U[LIGHTMAP] > 0) out = add(out, mulv(C, lightmap_at(P.x, P.y)), U[LIGHTMAP] * 0.6f);
    if (m[7] > 0) out = add(out, V(m[0], m[1], m[2]), m[7]);
    return out;
}

// ── The sky ─────────────────────────────────────────────────────────────────

static v3 sky_at(v3 d) {
    float e = d.z, t = clamp1(e * 1.15f + 0.02f), k = fpow(1 - t, 3.2f);
    v3 c = mix3(UV(ZENITH), UV(HORIZON), k);
    v3 M = UV(MOON);
    float mu = dot(d, M);
    if (U[DISC_I] > 0) {
        float size = U[DISC], ang = fsqrt(fmax1(0, 2 - 2 * mu)), edge = size * 0.05f + 0.0006f;
        float disc = smooth(size + edge, size - edge, ang);
        c = add(c, UV(MOON_C), U[DISC_I] * (0.022f * fexp(-ang * 5) + 0.07f * fexp(-ang * 22)));
        if (disc > 0) {
            // Seas on the moon.
            v3 r = unit(V(-M.y, M.x, 0)), u = V(M.y * r.z - M.z * r.y, M.z * r.x - M.x * r.z, M.x * r.y - M.y * r.x);
            float px = dot(d, r) / size, py = dot(d, u) / size, limb = fsqrt(fmax1(0, 1 - px * px - py * py));
            float sea = U[SUNNY] > 0 ? 1 : 1 - 0.42f * smooth(-0.1f, 0.3f, fbm(px * 1.3f + 4.1f, py * 1.3f + 1.2f, 3, 8));
            c = add(c, mix3(UV(MOON_C), V(1, 0.97f, 0.9f), 0.6f), U[DISC_I] * (U[SUNNY] > 0 ? 1 : 0.46f) * disc * sea * (0.35f + 0.65f * limb));
        }
    }
    if (U[STARS] > 0 && e > -0.05f) {
        // Stars turn around a pole that is high in the north.
        float X = 0, Y = 0, z = 0;
        v3 stars = V(0, 0, 0);
        for (i32 trail = 0; trail < 1; trail++) {
        float turn = U[STAR_TURN], cs, sn;
        { float h = turn * 0.0625f, s2 = h * h; sn = h * (1 - s2 / 6 * (1 - s2 / 20)); cs = 1 - s2 / 2 * (1 - s2 / 12); for (i32 q = 0; q < 4; q++) { float s = 2 * sn * cs; cs = cs * cs - sn * sn; sn = s; } }
        v3 p = unit(V(0.15f, 0.72f, 0.68f)), a = unit(V(-p.y, p.x, 0)), b = V(p.y * a.z - p.z * a.y, p.z * a.x - p.x * a.z, p.x * a.y - p.y * a.x);
        float x = dot(d, a), y = dot(d, b);
        z = dot(d, p); X = x * cs - y * sn; Y = x * sn + y * cs;
        // The faces of a cube, with a grid of cells. A cell has one star at most.
        float ax = fabs1(X), ay = fabs1(Y), az = fabs1(z), s, q, f;
        i32 face;
        if (ax >= ay && ax >= az) { face = X > 0 ? 0 : 1; s = Y / ax; q = z / ax; f = ax; } else if (ay >= az) { face = Y > 0 ? 2 : 3; s = X / ay; q = z / ay; f = ay; } else { face = z > 0 ? 4 : 5; s = X / az; q = Y / az; f = az; }
        (void)f;
        for (i32 layer = 0; layer < 2; layer++) {
            float n = layer ? 42 : 96, u = s * n, v = q * n;
            i32 ci = ifloor(u), cj = ifloor(v), id = face * 4000 + layer * 900;
            float h = hashf(ci + id, cj - id), keep = (layer ? 0.13f : 0.2f) * (1 + 3.4f * U[WARM]);
            if (h < keep) {
                float ox = u - (float)ci - 0.15f - 0.7f * hashf(ci + id + 7, cj), oy = v - (float)cj - 0.15f - 0.7f * hashf(ci + id, cj + 11), m = h / keep;
                float r = n * (layer ? 0.00075f : 0.00058f), g = fexp(-(ox * ox + oy * oy) / (r * r * 2.2f));
                float twinkle = 0.75f + 0.25f * noise2(U[TIME] * 1.7f + h * 900, h * 77, 3), power = (layer ? 2.6f : 0.6f) * (0.07f + 0.93f * m * m * m * m) * twinkle;
                v3 col = mix3(V(0.75f, 0.85f, 1), V(1, 0.88f, 0.72f), hashf(ci - 3 + id, cj + 29));
                // The stars that come last have the color of a lamp.
                if (h > (layer ? 0.13f : 0.2f)) { float m2 = hashf(ci + 31, cj + id); m = 0.55f + 0.45f * m2; power = (layer ? 2.6f : 0.6f) * (0.1f + 0.9f * m2 * m2 * m2) * twinkle * 0.8f; col = V(1, 0.62f, 0.26f); }
                v3 l = mul(col, g * power * U[STARS] * smooth(-0.02f, 0.14f, e) * (trail ? 0.55f * (1 - (float)trail / 15) : 1));
                stars = V(fmax1(stars.x, l.x), fmax1(stars.y, l.y), fmax1(stars.z, l.z));
            }
        }
        }
        float L = U[STAR_TRAIL];
        c = add(c, stars, L > 0 ? clamp1(1 - L * 6) : 1);
        if (L > 0) {
            // A long exposure: each star is an arc around the pole, with its own distance from it.
            float rad = fsqrt(fmax1(1e-6f, 1 - z * z)), th = PI / 2 - fatan(z / rad), ph = Y == 0 && X == 0 ? 0 : 2 * fatan(Y / (fsqrt(X * X + Y * Y) + X + 1e-6f)) + PI, RW = 0.0085f;
            i32 row = ifloor(th / RW), cells = (i32)(rad * 46) + 3;
            float cw = 2 * PI / (float)cells;
            for (i32 dr = -1; dr <= 1; dr++) {
                i32 r = row + dr, j = ifloor(ph / cw), far2 = (i32)(L / cw) + 1;
                for (i32 k = 0; k <= far2; k++) {
                    i32 q = ((j + k) % cells + cells) % cells;
                    float h = hashf(r * 7 + 3, q + r * 131);
                    if (h > 0.3f) continue;
                    float m = h / 0.3f, at = ((float)(j + k) + hashf(q + 5, r)) * cw - ph, off = (th - ((float)r + 0.2f + 0.6f * hashf(r, q + 9)) * RW) / 0.0009f;
                    if (at < 0 || at > L) continue;
                    float b = fexp(-off * off) * (0.12f + 0.88f * m * m * m * m) * (0.35f + 0.65f * (1 - at / L));
                    c = add(c, mix3(V(0.75f, 0.85f, 1), V(1, 0.86f, 0.68f), hashf(q - 3, r + 29)), b * 1.5f * U[STARS] * clamp1(L * 5) * smooth(-0.02f, 0.14f, e));
                }
            }
        }
        // The band of the Milky Way.
        float band = fexp(-(X * 0.8f + z * 0.6f) * (X * 0.8f + z * 0.6f) * 9);
        if (band > 0.02f) c = add(c, V(0.5f, 0.6f, 0.85f), U[STARS] * 0.006f * band * (0.5f + 0.8f * fbm(X * 5, Y * 5 + z * 3, 4, 200)));
    }
    if (U[CLOUDS] > 0 && e > 0.02f) {
        float k2 = 1 / (e + 0.12f), x = d.x * k2 + U[TIME] * 0.004f, y = d.y * k2;
        float n = fbm(x * 1.1f, y * 2.2f, 5, 61) + 0.5f * fbm(x * 3.1f + 5, y * 5, 3, 77), a = smooth(0.02f, 0.6f, n) * U[CLOUDS] * smooth(0.02f, 0.2f, e);
        v3 lit = add(mul(mix3(UV(HORIZON), UV(ZENITH), 0.4f), 1.4f), UV(MOON_C), U[DISC_I] * (0.012f + 0.1f * fpow(clamp1(mu), 24)));
        c = mix3(c, lit, a);
    }
    return c;
}

// ── Fog ─────────────────────────────────────────────────────────────────────

INLINE float fog_density(v3 p, float lod, float *topOut, i32 fast) {
    float tz = U[FOG_TOP], soft = U[FOG_SOFT], d = 0;
    if (U[FOG_BUMP] > 0) tz += U[FOG_BUMP] * (noise2(p.x * 0.006f + U[TIME] * 0.004f, p.y * 0.006f, 5) + 0.5f * noise2(p.x * 0.017f - U[TIME] * 0.006f, p.y * 0.017f, 25));
    *topOut = tz;
    if (p.z < tz + soft) {
        d = U[FOG_D] * smooth(tz + soft, tz - soft, p.z);
        if (d > 0 && U[FOG_NOISE] > 0 && lod < 1) {
            float k = U[FOG_SCALE], wx = U[WIND] * U[TIME], wy = U[WIND + 1] * U[TIME];
            float n = fog3((p.x - wx) * k, (p.y - wy) * k, p.z * k * 1.6f), v = n;
            if (!fast) v = 0.68f * n + 0.32f * fog3((p.x - wx * 1.7f) * k * 3.1f, (p.y - wy * 1.7f) * k * 3.1f, p.z * k * 3.7f - U[TIME] * 0.01f);
            d *= lerp(1, clamp1(v * v * 2.6f + 0.06f), U[FOG_NOISE] * (1 - lod));
        }
    }
    return d + U[HAZE_D] * fexp(-fmax1(0, p.z - tz) / U[HAZE_H]);
}
static const float BAYER[16] = {0.03f, 0.53f, 0.16f, 0.66f, 0.78f, 0.28f, 0.91f, 0.41f, 0.22f, 0.72f, 0.09f, 0.59f, 0.97f, 0.47f, 0.84f, 0.34f};
INLINE v3 ray_of(float x, float y) {
    float a = (x - (float)W * 0.5f - U[CX]) / U[FOCAL], b = ((float)H * 0.5f + U[CY] - y) / U[FOCAL];
    return V(U[FWD] + U[RIGHT] * a + U[UP] * b, U[FWD + 1] + U[RIGHT + 1] * a + U[UP + 1] * b, U[FWD + 2] + U[RIGHT + 2] * a + U[UP + 2] * b);
}
API(draw_fog) void draw_fog(i32 steps, i32 lampSteps, float maxDist) {
    v3 eye = UV(EYE), L = UV(LAMP), M = UV(MOON), fogC = UV(FOG_C), moonC = UV(MOON_C), lampC = UV(LAMP_C);
    i32 lampOn = U[LAMP_I] > 0 && U[VOL] > 0 && (U[FOG_D] > 0 || U[HAZE_D] > 0);
    for (i32 j = 0; j < VH; j++) for (i32 i = 0; i < VW; i++) {
        // The farthest of some samples in the block, so that fog is in front of what is far, and an edge is mixed later.
        float nearest = 0;
        i32 sx = (i * 4 + 2) * SS, sy = (j * 4 + 2) * SS;
        if (sx >= SW) sx = SW - 1; if (sy >= SH) sy = SH - 1;
        nearest = zb[sy * SW + sx];
        v3 r = ray_of((float)(i * 4 + 2), (float)(j * 4 + 2));
        float len = fsqrt(dot(r, r)), depth = nearest > 0 ? 1 / nearest : 1e9f, D = depth < 1e8f ? depth * len : maxDist * 4;
        v3 d = mul(r, 1 / len);
        volz[j * VW + i] = nearest;
        float end = fmin1(D, maxDist), jit = BAYER[(j & 3) * 4 + (i & 3)], T = 1;
        v3 S = V(0, 0, 0);
        float mu = dot(d, M), ph = 0.6f + 0.4f * sky_phase(mu);
        // Steps that grow with the distance.
        float start = 0.15f, g = fpow(fmax1(end, start * 1.01f) / start, 1.0f / (float)steps), t = start;
        for (i32 k = 0; k < steps && T > 0.004f; k++) {
            float t1 = t * g, dt = t1 - t, tm = t + dt * jit;
            v3 p = add(eye, d, tm);
            float tz, lod = smooth(14, 160, dt), rho = fog_density(p, lod * 0.75f, &tz, lod > 0.25f);
            if (rho > 0) {
                // The moon lights the top of the fog, and goes out below it.
                float sunk = fmax1(0, tz - p.z), up = fexp(-sunk * U[FOG_D] * 1.1f);
                float relief = 1;
                if (U[FOG_MOON] > 0 && lod < 1) { float tz2, q = fog_density(add(p, M, 5 + dt * 0.35f), lod * 0.75f, &tz2, 1); relief = fexp(-q * (9 + dt * 0.3f)); }
                float a = fexp(-rho * dt), w = (1 - a) * T;
                S = add(S, fogC, w * (0.35f + 0.65f * up));
                if (U[FOG_MOON] > 0) S = add(S, moonC, w * U[FOG_MOON] * up * relief * ph);
                if (U[FOG_GLOW] > 0) { float m = fmax1(fabs1(p.x), fabs1(p.y)), g = m < mapA.half - 8 ? map_z(&mapA, 4, p.x, p.y) : map_z(&mapB, 1, p.x, p.y), up2 = fmax1(0, p.z - g); if (sinkNow != 0) up2 = fmax1(0, up2 - sinkNow * sink0(p.x, p.y)); v3 q = lightmap_at(p.x, p.y); S = add(S, q, w * U[FOG_GLOW] * (fexp(-up2 * 0.16f) + 0.12f * fexp(-up2 * 0.03f))); }
                T *= a;
            }
            t = t1;
        }
        if (D > maxDist) {
            // What is past the last step: a haze to the edge of the world.
            float a = fexp(-U[HAZE_D] * fmin1(D - maxDist, 4000) * 0.5f * fexp(-fmax1(0, eye.z + d.z * maxDist - U[FOG_TOP]) / U[HAZE_H]));
            S = add(S, fogC, (1 - a) * T);
            S = add(S, moonC, (1 - a) * T * U[FOG_MOON] * 0.5f * ph);
            T *= a;
        }
        if (lampOn) {
            // Samples at even angles around the lamp, which is where its light is.
            v3 q = sub(L, eye);
            float tc = dot(q, d), h2 = fmax1(dot(q, q) - tc * tc, 1e-4f), h = fsqrt(h2), range = 34;
            float ta = fmax1(0.05f, tc - range), tb2 = fmin1(end, tc + range);
            if (tb2 > ta && h < range) {
                float aa = fatan((ta - tc) / h), ab = fatan((tb2 - tc) / h), da = (ab - aa) / (float)lampSteps;
                for (i32 k = 0; k < lampSteps; k++) {
                    float an = aa + da * ((float)k + jit), c, s;
                    // tan of an angle within a quarter of a turn.
                    { float y = an * 0.5f, y2 = y * y; s = y * (1 - y2 / 6 * (1 - y2 / 20 * (1 - y2 / 42))); c = 1 - y2 / 2 * (1 - y2 / 12 * (1 - y2 / 30)); float s2 = 2 * s * c; c = c * c - s * s; s = s2; }
                    float tm = tc + h * s / fmax1(c, 1e-3f);
                    v3 p = add(eye, d, tm), dl = sub(p, L);
                    float l2 = dot(dl, dl), tz, rho = fog_density(p, 0, &tz, 1);
                    if (rho <= 0) continue;
                    float l = fsqrt(l2), seen = U[LAMP_SHADE] > 0 && l > 0.2f && l < 13 ? lamp_fog(dl, 0.03f) : 1;
                    if (seen <= 0) continue;
                    float cosv = -dot(dl, d) / fmax1(l, 1e-3f), gph = 0.35f, den = 1 + gph * gph - 2 * gph * cosv, pf = (1 - gph * gph) / (den * fsqrt(den));
                    // The weight of a sample at even angles is (h^2 + t^2) / h, which takes away the fall of the light.
                    float w = da * (l2 + 1e-6f) / h / (l2 + 0.012f) * fexp(-rho * (tm * 0.8f + l * 0.6f)) * smooth(range, range * 0.5f, l);
                    S = add(S, lampC, U[LAMP_I] * U[VOL] * rho * w * pf * 0.16f);
                }
            }
        }
        float *o = vol + (j * VW + i) * 4;
        o[0] = S.x; o[1] = S.y; o[2] = S.z; o[3] = T;
    }
    // Take away the pattern of the steps: a small blur that stays on one side of an edge.
    static float *tmp;
    if (!tmp) tmp = alloc((u32)(VW * VH) * 16);
    for (i32 pass = 0; pass < 2; pass++) {
        for (i32 j = 0; j < VH; j++) for (i32 i = 0; i < VW; i++) {
            float z0 = volz[j * VW + i], ws = 0, a[4] = {0, 0, 0, 0};
            for (i32 k = -2; k <= 2; k++) {
                i32 x = pass ? i : i + k, y = pass ? j + k : j;
                if (x < 0 || y < 0 || x >= VW || y >= VH) continue;
                float z = volz[y * VW + x], dz = fabs1(z - z0) / (fmax1(z, z0) + 1e-4f), w = (k == 2 || k == -2 ? 0.5f : 1) * fexp(-dz * 9);
                const float *p = vol + (y * VW + x) * 4;
                for (i32 c = 0; c < 4; c++) a[c] += p[c] * w;
                ws += w;
            }
            float *o = tmp + (j * VW + i) * 4;
            for (i32 c = 0; c < 4; c++) o[c] = a[c] / ws;
        }
        float *t = vol; vol = tmp; tmp = t;
    }
}

// ── The picture ─────────────────────────────────────────────────────────────

INLINE void fog_at(i32 x, i32 y, float z, float *out) {
    float fx = ((float)x - 1.5f) * 0.25f, fy = ((float)y - 1.5f) * 0.25f;
    i32 xi = ifloor(fx), yi = ifloor(fy);
    float u = fx - (float)xi, v = fy - (float)yi, ws = 0;
    out[0] = out[1] = out[2] = out[3] = 0;
    for (i32 k = 0; k < 4; k++) {
        i32 a = xi + (k & 1), b = yi + (k >> 1);
        a = a < 0 ? 0 : a >= VW ? VW - 1 : a; b = b < 0 ? 0 : b >= VH ? VH - 1 : b;
        float w = ((k & 1) ? u : 1 - u) * ((k >> 1) ? v : 1 - v) + 0.001f, zz = volz[b * VW + a], dz = fabs1(zz - z) / (fmax1(zz, z) + 1e-4f);
        w *= 1 / (1 + dz * dz * 400);
        w += 1e-6f;
        const float *p = vol + (b * VW + a) * 4;
        for (i32 c = 0; c < 4; c++) out[c] += p[c] * w;
        ws += w;
    }
    for (i32 c = 0; c < 4; c++) out[c] /= ws;
}
static v3 shade_sample(float x, float y, float z, u32 g, u32 tone, const float *fg) {
    if (fg[3] < 0.003f) return V(fg[0], fg[1], fg[2]);
    v3 r = ray_of(x, y), c;
    float len = fsqrt(dot(r, r));
    if (z <= 0) c = sky_at(mul(r, 1 / len));
    else {
        float depth = 1 / z;
        v3 P = add(UV(EYE), r, depth), view = mul(r, 1 / len);
        c = g ? shade_solid(P, view, depth * len, g, tone) : shade_land(P, view, depth * len, len / U[FOCAL], z);
    }
    return V(c.x * fg[3] + fg[0], c.y * fg[3] + fg[1], c.z * fg[3] + fg[2]);
}
API(shade) void shade(void) {
    float inv = 1.0f / (float)SS;
    i32 n = SS * SS;
    for (i32 y = 0; y < H; y++) for (i32 x = 0; x < W; x++) {
        { float a = hashf(x, y + 7) * 1.5708f, a2 = a * a; jitC = 1 - a2 / 2 * (1 - a2 / 12); jitS = a * (1 - a2 / 6 * (1 - a2 / 20)); }
        // The samples of a pixel. Those that are the same thing get one light.
        i32 idx[16], done[16];
        i32 k = 0;
        for (i32 b = 0; b < SS; b++) for (i32 a = 0; a < SS; a++, k++) { idx[k] = (y * SS + b) * SW + x * SS + a; done[k] = 0; }
        float R = 0, G = 0, B = 0, zmax = 0;
        for (k = 0; k < n; k++) {
            if (done[k]) continue;
            float z = zb[idx[k]], count = 1;
            u32 g = gb[idx[k]], mat = g >> 24;
            float ox = (float)(k % SS), oy = (float)(k / SS);
            for (i32 q = k + 1; q < n; q++) {
                if (done[q]) continue;
                float zz = zb[idx[q]];
                u32 gg = gb[idx[q]];
                if ((gg >> 24) != mat || (g != 0) != (gg != 0)) continue;
                if (fabs1(zz - z) > 0.03f * (zz + z) * 0.5f + 1e-7f) continue;
                done[q] = 1;
                count += 1; ox += (float)(q % SS); oy += (float)(q / SS);
            }
            float px = (float)x + (ox / count + 0.5f) * inv, py = (float)y + (oy / count + 0.5f) * inv, fg[4];
            // The depth of the middle of the group.
            float zc = z;
            if (count > 1.5f && z > 0) { float sum = 0; i32 c2 = 0; for (i32 q = k; q < n; q++) { float zz = zb[idx[q]]; if (fabs1(zz - z) <= 0.03f * (zz + z) * 0.5f + 1e-7f && (gb[idx[q]] >> 24) == mat) { sum += zz; c2++; } } zc = sum / (float)c2; }
            fog_at(x, y, zc, fg);
            v3 c = shade_sample(px, py, zc, g, tb[idx[k]], fg);
            // A pixel at an edge must not be one very bright sample.
            R += c.x * count; G += c.y * count; B += c.z * count;
            if (z > zmax) zmax = z;
        }
        float *o = hdr + (y * W + x) * 4, kk = 1.0f / (float)n;
        o[0] = R * kk; o[1] = G * kk; o[2] = B * kk; o[3] = zmax;
    }
}

/** Points of light: x, y, z, size in metres, r, g, b, least size in pixels, for each. */
API(glows) void glows(const float *q, i32 count, float soft) {
    v3 eye = UV(EYE), R = UV(RIGHT), Up = UV(UP), F = UV(FWD);
    for (i32 k = 0; k < count; k++, q += 8) {
        v3 w = V(q[0] - eye.x, q[1] - eye.y, q[2] - eye.z);
        float d = dot(w, F);
        if (d < 0.1f) continue;
        float f = U[FOCAL] / d, x = (float)W * 0.5f + U[CX] + dot(w, R) * f, y = (float)H * 0.5f + U[CY] - dot(w, Up) * f, s = q[3] * f, e = 1;
        if (s < q[7]) { e = fmax1(s / q[7], 0.3f); s = q[7]; }
        float reach = s * 3.2f;
        if (x < -reach || y < -reach || x > (float)W + reach || y > (float)H + reach) continue;
        // How much of it is in front of the land: some looks around its middle.
        float see = 0, iz = 1 / (d - soft);
        for (i32 i = 0; i < 8; i++) {
            i32 sx = (i32)((x + PX[i] * fmax1(1, s * 0.5f)) * (float)SS), sy = (i32)((y + PY[i] * fmax1(1, s * 0.5f)) * (float)SS);
            if (sx < 0 || sy < 0 || sx >= SW || sy >= SH) { see += 1; continue; }
            see += zb[sy * SW + sx] > iz ? 0 : 1;
        }
        if (see <= 0) continue;
        float fg[4] = {0, 0, 0, 1};
        i32 vx = (i32)(x * 0.25f), vy = (i32)(y * 0.25f);
        vx = vx < 0 ? 0 : vx >= VW ? VW - 1 : vx; vy = vy < 0 ? 0 : vy >= VH ? VH - 1 : vy;
        (void)fg; (void)vx; (void)vy;
        // Fog on the way: in the fog all of the way, or only for the part that is under its top.
        float len = fsqrt(dot(w, w)), top2 = U[FOG_TOP], under = 1;
        if (eye.z > top2 && q[2] < top2) under = (top2 - q[2]) / fmax1(eye.z - q[2], 0.01f);
        else if (eye.z > top2) under = 0;
        else if (q[2] > top2) under = (top2 - eye.z) / fmax1(q[2] - eye.z, 0.01f);
        float T = fexp(-(U[FOG_D] * 0.55f * under + U[HAZE_D]) * len) * see * 0.125f * e;
        if (T < 0.0005f) continue;
        i32 x0 = (i32)(x - reach), x1 = (i32)(x + reach) + 1, y0 = (i32)(y - reach), y1 = (i32)(y + reach) + 1;
        if (x0 < 0) x0 = 0; if (y0 < 0) y0 = 0; if (x1 >= W) x1 = W - 1; if (y1 >= H) y1 = H - 1;
        float is = 1 / (s * s);
        for (i32 b = y0; b <= y1; b++) for (i32 a = x0; a <= x1; a++) {
            float dx = (float)a + 0.5f - x, dy = (float)b + 0.5f - y, g = fexp(-(dx * dx + dy * dy) * is * 0.9f) - 0.0001f;
            if (g <= 0) continue;
            float *o = hdr + (b * W + a) * 4;
            g *= T;
            o[0] += q[4] * g; o[1] += q[5] * g; o[2] += q[6] * g;
        }
    }
}
/** The light of many small lamps on the land: x, y, reach, r, g, b for each. */
API(lamps) void lamps(const float *q, i32 count, float half) {
    lmapHalf = half;
    memset(lmap, 0, LMAP * LMAP * 12);
    float k = LMAP / (2 * half);
    for (i32 i = 0; i < count; i++, q += 6) {
        float x = (q[0] + half) * k, y = (q[1] + half) * k, r = fmax1(q[2] * k, 0.8f), reach = r * 3;
        i32 x0 = (i32)(x - reach), x1 = (i32)(x + reach) + 1, y0 = (i32)(y - reach), y1 = (i32)(y + reach) + 1;
        if (x0 < 0) x0 = 0; if (y0 < 0) y0 = 0; if (x1 >= LMAP) x1 = LMAP - 1; if (y1 >= LMAP) y1 = LMAP - 1;
        for (i32 b = y0; b <= y1; b++) for (i32 a = x0; a <= x1; a++) {
            float dx = (float)a - x, dy = (float)b - y, g = 1 / (1 + (dx * dx + dy * dy) / (r * r) * 2) - 0.055f;
            if (g <= 0) continue;
            float *o = lmap + (b * LMAP + a) * 3;
            o[0] += q[3] * g; o[1] += q[4] * g; o[2] += q[5] * g;
        }
    }
}

INLINE float film1(float x) { return clamp1((x * (2.51f * x + 0.03f)) / (x * (2.43f * x + 0.59f) + 0.14f)); }
static float dofR(float z) {
    float d = z > 0 ? 1 / z : 1e6f, f = U[FOCUS];
    float c = U[DOF] * fabs1(d - f) / fmax1(d, 0.05f);
    return c > 16 ? 16 : c;
}
static float SRGB[4098];
API(finish) void finish(void) {
    if (SRGB[4096] == 0) for (i32 i = 0; i < 4098; i++) { float v = (float)i / 4096; v *= v; SRGB[i] = v <= 0.0031308f ? v * 12.92f : 1.055f * fpow(v, 0.4166667f) - 0.055f; }
    // Out of focus: a gather over a disc, for pixels that need it.
    if (U[DOF] > 0.01f) {
        static float *src;
        if (!src) src = alloc((u32)(W * H) * 16);
        memcpy(src, hdr, (unsigned long)(W * H) * 16);
        for (i32 y = 0; y < H; y++) for (i32 x = 0; x < W; x++) {
            const float *c = src + (y * W + x) * 4;
            float r = dofR(c[3]), big = r;
            // A near thing that is out of focus spreads over what is sharp behind it.
            for (i32 k = 0; k < 8; k++) { i32 a = x + (i32)(PX[k] * 10), b = y + (i32)(PY[k] * 10); if (a < 0 || b < 0 || a >= W || b >= H) continue; const float *p = src + (b * W + a) * 4; if (p[3] > c[3] * 1.02f) { float q = dofR(p[3]); if (q > big) big = q; } }
            if (big < 0.6f) continue;
            float s0 = c[0], s1 = c[1], s2 = c[2], ws = 1, jit = hashf(x, y) * 6.2832f;
            i32 taps = big < 3 ? 12 : 28;
            for (i32 k = 0; k < taps; k++) {
                float rad = big * fsqrt(((float)k + 0.6f) / (float)taps), an = jit + (float)k * 2.39996f, sn, cs;
                { float t = an - 6.2831853f * __builtin_floorf(an / 6.2831853f) - PI, y0 = t * 0.25f, y2 = y0 * y0; sn = y0 * (1 - y2 / 6 * (1 - y2 / 20 * (1 - y2 / 42))); cs = 1 - y2 / 2 * (1 - y2 / 12 * (1 - y2 / 30)); for (i32 q = 0; q < 2; q++) { float s = 2 * sn * cs; cs = cs * cs - sn * sn; sn = s; } }
                i32 a = x + (i32)(cs * rad + (cs > 0 ? 0.5f : -0.5f)), b = y + (i32)(sn * rad + (sn > 0 ? 0.5f : -0.5f));
                if (a < 0 || b < 0 || a >= W || b >= H) continue;
                const float *p = src + (b * W + a) * 4;
                float own = dofR(p[3]), w = p[3] > c[3] ? smooth(rad - 1.5f, rad + 0.5f, own) : smooth(rad - 1.5f, rad + 0.5f, fmin1(own, r) + 0.01f);
                s0 += p[0] * w; s1 += p[1] * w; s2 += p[2] * w; ws += w;
            }
            float *o = hdr + (y * W + x) * 4;
            o[0] = s0 / ws; o[1] = s1 / ws; o[2] = s2 / ws;
        }
    }
    // Light that spreads in the lens.
    for (i32 k = 0; k < 6; k++) {
        i32 w = blw[k], h = blh[k], pw = k ? blw[k - 1] : W, ph = k ? blh[k - 1] : H;
        const float *s = k ? bl[k - 1] : hdr;
        for (i32 y = 0; y < h; y++) for (i32 x = 0; x < w; x++) {
            float a[3] = {0, 0, 0}, ws = 0;
            for (i32 b = -1; b <= 2; b++) for (i32 c = -1; c <= 2; c++) {
                i32 sx = x * 2 + c, sy = y * 2 + b;
                if (sx < 0 || sy < 0 || sx >= pw || sy >= ph) continue;
                const float *p = s + (sy * pw + sx) * 4;
                float wt = (b == 0 || b == 1 ? 3 : 1) * (c == 0 || c == 1 ? 3 : 1);
                if (k == 0) { float m = fmax1(p[0], fmax1(p[1], p[2])); wt /= 1 + m * 0.12f; }
                for (i32 q = 0; q < 3; q++) a[q] += p[q] * wt;
                ws += wt;
            }
            float *o = bl[k] + (y * w + x) * 4;
            for (i32 q = 0; q < 3; q++) o[q] = ws > 0 ? a[q] / ws : 0;
        }
    }
    static const float BW[6] = {0.10f, 0.16f, 0.2f, 0.22f, 0.2f, 0.16f};
    for (i32 k = 4; k >= 0; k--) {
        i32 w = blw[k], h = blh[k], pw = blw[k + 1], ph = blh[k + 1];
        for (i32 y = 0; y < h; y++) for (i32 x = 0; x < w; x++) {
            float fx = ((float)x - 0.5f) * 0.5f, fy = ((float)y - 0.5f) * 0.5f;
            i32 xi = ifloor(fx), yi = ifloor(fy);
            float u = fx - (float)xi, v = fy - (float)yi;
            i32 x0 = xi < 0 ? 0 : xi, x1 = xi + 1 >= pw ? pw - 1 : xi + 1, y0 = yi < 0 ? 0 : yi, y1 = yi + 1 >= ph ? ph - 1 : yi + 1;
            float *o = bl[k] + (y * w + x) * 4;
            for (i32 q = 0; q < 3; q++) {
                float b = lerp(lerp(bl[k + 1][(y0 * pw + x0) * 4 + q], bl[k + 1][(y0 * pw + x1) * 4 + q], u), lerp(bl[k + 1][(y1 * pw + x0) * 4 + q], bl[k + 1][(y1 * pw + x1) * 4 + q], u), v);
                o[q] = o[q] * BW[k] + b * (k == 4 ? BW[5] : 1);
            }
        }
    }
    float bloom = U[BLOOM], ex = U[EXPOSURE], sat = U[SATURATION], con = U[CONTRAST], vig = U[VIGNETTE], grain = U[GRAIN];
    v3 low = UV(TINT_LOW), high = UV(TINT_HIGH);
    i32 pw = blw[0], ph = blh[0];
    i32 seed = (i32)(U[TIME] * 60 + 0.5f);
    for (i32 y = 0; y < H; y++) for (i32 x = 0; x < W; x++) {
        const float *o = hdr + (y * W + x) * 4;
        float fx = ((float)x - 0.5f) * 0.5f, fy = ((float)y - 0.5f) * 0.5f;
        i32 xi = ifloor(fx), yi = ifloor(fy);
        float u = fx - (float)xi, v = fy - (float)yi, c[3];
        i32 x0 = xi < 0 ? 0 : xi, x1 = xi + 1 >= pw ? pw - 1 : xi + 1, y0 = yi < 0 ? 0 : yi, y1 = yi + 1 >= ph ? ph - 1 : yi + 1;
        float nx = ((float)x + 0.5f) / (float)W * 2 - 1, ny = ((float)y + 0.5f) / (float)H * 2 - 1, vg = 1 - vig * smooth(0.35f, 1.5f, nx * nx + ny * ny * 0.75f);
        for (i32 q = 0; q < 3; q++) {
            float b = lerp(lerp(bl[0][(y0 * pw + x0) * 4 + q], bl[0][(y0 * pw + x1) * 4 + q], u), lerp(bl[0][(y1 * pw + x0) * 4 + q], bl[0][(y1 * pw + x1) * 4 + q], u), v);
            c[q] = (o[q] + b * bloom) * ex * vg;
        }
        float most = fmax1(c[0], fmax1(c[1], c[2])), keep = most > 1e-5f ? film1(most) / most : 0, hk = 0.5f;
        float r = lerp(film1(c[0]), c[0] * keep, hk), g = lerp(film1(c[1]), c[1] * keep, hk), b = lerp(film1(c[2]), c[2] * keep, hk), lum = 0.25f * r + 0.65f * g + 0.1f * b;
        r = lerp(lum, r, sat); g = lerp(lum, g, sat); b = lerp(lum, b, sat);
        float k = clamp1(lum * 1.6f);
        r *= lerp(low.x, high.x, k); g *= lerp(low.y, high.y, k); b *= lerp(low.z, high.z, k);
        // To the screen.
        float out[3] = {r, g, b}, gn = (hashf(x + seed * 131, y - seed * 71) - 0.5f) * grain + (hashf(x - seed * 17, y + seed * 29) - 0.5f) * 0.004f;
        u8 *p = rgba + (y * W + x) * 4;
        for (i32 q = 0; q < 3; q++) {
            float e = fsqrt(clamp1(out[q])) * 4096;
            i32 ei = (i32)e;
            float s = SRGB[ei] + (SRGB[ei + 1] - SRGB[ei]) * (e - (float)ei);
            s = lerp(s, s * s * (3 - 2 * s), con) + gn;
            p[q] = (u8)(clamp1(s) * 255 + 0.5f);
        }
        p[3] = 255;
    }
}
/** The depth of a place of the picture, for a label or a line that the land may hide. */
API(depth_at) float depth_at(float x, float y) {
    i32 sx = (i32)((x + (float)W * 0.5f) * (float)SS), sy = (i32)((y + (float)H * 0.5f) * (float)SS);
    if (sx < 0 || sy < 0 || sx >= SW || sy >= SH) return 0;
    float z = zb[sy * SW + sx];
    return z > 0 ? 1 / z : 1e9f;
}
