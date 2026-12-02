import { film, group } from 'vizmatic/stage'
import { power } from '../../kit'
import { KEPT, shareOf } from './lib/data'
import { eightsState } from './lib/state'
import { TURN, wide } from './lib/small'
import { takeOut } from './lib/wreck'
// The pipe of ten meters, over what is left. The poster is a designed picture, and not a frame of the film.
export default film({ fps: 30, bloom: 0.1, background: '#050505' }, (s) => {
    s.add(wide('poster', { samples: 24, fall: () => 9.3, state: () => takeOut(eightsState(KEPT, { share: shareOf(5) }), 9.3), camera: () => ({ ...TURN, eye: [0.9, -15.5, 1.3], target: [0.3, 4, 4.3] }) as never }))
    s.add(group(power('NEEDED BY', -930, -330, 100, '#ff6a4a', 'left'), power('THE NEXT', -930, -220, 100, '#f6ead0', 'left')))
    s.wait(1)
})
