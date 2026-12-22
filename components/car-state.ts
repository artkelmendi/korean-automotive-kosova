/** Everything GSAP may animate. */
export type CarState = { yaw: number; pitch: number; dist: number; lookX: number; lookY: number; shift: number; light: number; head: number; sweep: number; scan: number };
export const carState = (o: Partial<CarState> = {}): CarState => ({ yaw: 0.72, pitch: 0.13, dist: 8.4, lookX: 0, lookY: 0.62, shift: 0, light: 1, head: 1, sweep: 0, scan: 1, ...o });
