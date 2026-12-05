import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
let s=readFileSync('../transformer-2/lib/world.ts','utf8')
  .replaceAll("from './", "from '../transformer-2/lib/")
const a='vector(set, k, l).forEach', b='vec3 c_ = cellColor(v);'
assert(s.includes(a)&&s.includes(b))
s="import trace from './trace.json'\nimport continuation from '../transformer-2/data/panes.json'\n"+s.replace(a,
  "(k<5?trace[set==='main'?'comedian':'outlaw'].panels[2*l][k]:continuation.vectors[l][k]).forEach")
 .replace(b,'float z_=.5+.5*tanh(clamp(v*3.,-8.,8.));vec3 c_ = vec3(.008,.018,.04)+z_*z_*mix(vec3(.03,.5,.9),vec3(1.1,.79,.47),z_*z_);')
 .replace("(w.dot ? '·' : '') + w.text","w.text")
 .replace("namesOn > 0.01 && wide","namesOn > 0.01 && h.p.x>3.0 && wide")
 .replace("vec3(0.50, 0.018, 0.026) * on * (1.0 - 0.8 * sn)", "vec3(0.86,0.29,0.19) * on")
 .replace("sun_ = sunOn(p);","sun_ = namesOn > .99 && h.id < 1.5 && h.n.y < -.6 ? 0. : sunOn(p);")
 .replace("if (h.n.y < -0.6 && grain", "if (h.n.y < -0.6 && namesOn > 0.99) return Surface(vec3(.012,.009,.008),.95,0.,vec3(0.));\n        if (h.n.y < -0.6 && grain")
writeFileSync('tower-model.ts',s)
let hook=readFileSync('../transformer-2/lib/hook.ts','utf8')
  .replaceAll("from './", "from '../transformer-2/lib/")
  .replace("from '../transformer-2/lib/world'","from './tower-model'")
  .replace("text: '·Williams'","text: 'Williams'").replace("text: '·Hood'","text: 'Hood'")
  .replace("guess('guess: ·Hood'","guess('Hood'").replace('size: 0.40, amber','size: 0.55, amber')
writeFileSync('hook-clip.ts',hook)
