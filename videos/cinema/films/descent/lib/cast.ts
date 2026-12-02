// What all shots share: the land, the hiker, the stones. Each is made one time for each process that draws.
import { theNight } from './land'
import { Hiker } from './hiker'
import { Rocks } from './rocks'

const lazy = <T>(make: () => T) => { let made: T | undefined; return () => (made ??= make()) }
export const night = theNight
export const hiker = lazy(() => new Hiker(theNight()))
export const rocks = lazy(() => new Rocks(theNight()))
