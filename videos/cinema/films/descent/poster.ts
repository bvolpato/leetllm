// The poster: node ../../node_modules/vizmatic/dist/cli.js film poster.ts --out . --frame 0.5 --width 1920
import { film, type Vec3 } from 'vizmatic/stage'
import { FONT, text } from '../../kit'
import { night, rocks } from './lib/cast'
import { Walker } from './lib/hiker'
import { nightNode } from './lib/night'
import { person } from './lib/shot'
import { PALE, WARM } from './lib/words'
import { CRAG, CRAG_AIR, crag, cragTop } from './scenes/hook'

export default film({ width: 1920, height: 1080, fps: 30, background: '#04060c', bleed: true }, (s) => {
    const top = cragTop(), h = 0.12, spot = (f: number, r: number) => ({ x: CRAG.x + Math.cos(h) * f + Math.sin(h) * r, y: CRAG.y + Math.sin(h) * f - Math.cos(h) * r })
    const w = new Walker([{ ...spot(0.42, -0.14), t: -9, side: 0, yaw: h }, { ...spot(0.45, 0.14), t: -8, side: 1, yaw: h }, { ...spot(0.5, -0.13), t: -7, side: 0, yaw: h }], 0.5, () => 0, () => top)
    const eye: Vec3 = [CRAG.x + 2.75, CRAG.y - 1.55, top + 1.1]
    s.add(nightNode(night, () => person({
        act: (t) => w.act(t, { lamp: [0.3, 0.6, 1.36], nod: 0.06, look: -0.25, staffHand: [-0.4, 0.3, 1.1] }), air: { ...CRAG_AIR, lampFog: 0.7, moonPower: 0.5, exposure: 1.35 }, power: 0.72, stones: () => [crag()],
        camera: () => ({ eye, target: [CRAG.x + 0.6, CRAG.y - 0.05, top + 1.42], lens: 1750, center: [430, 10] }), flakes: 260, blur: () => ({ at: 2.3, amount: 3 }),
    })(3.2)))
    const line = (v: string, y: number, size: number, color: string) => text(v, { size, color, font: FONT.power, anchor: 'left', tracking: -0.02 }).at(-880, y)
    s.add(line('DOWNHILL', -210, 150, PALE), line('IN THE', -40, 150, PALE), line('DARK', 130, 150, WARM))
    void rocks
    s.wait(1)
})
