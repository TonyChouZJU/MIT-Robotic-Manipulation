// SI units. Column vectors, z up. Joint origins from the Panda MJCF.
const pi = Math.PI
export const origins: [number, number, number, number][] = [
  [0, 0, 0, 0],
  [0, 0, 0.333, 0],
  [0, 0, 0, -pi / 2],
  [0, -0.316, 0, pi / 2],
  [0.0825, 0, 0, pi / 2],
  [-0.0825, 0.384, 0, -pi / 2],
  [0, 0, 0, pi / 2],
  [0.088, 0, 0, pi / 2],
]
export const pick = [0.47, -0.025, 0.035]
export const place = [0.565, 0.4, 0.035]
export const duration = 10
export const phases = ['接近物体', '闭合夹爪', '提起物体', '移动至目标', '放置物体', '松开夹爪', '撤回']
const times = [0, 2, 2.8, 4.3, 7, 8.3, 9, 10]
const smooth = (u: number) => u * u * (3 - 2 * u)
export function path(u: number, lift: number) {
  const z = lift + 0.035 * Math.sin(Math.PI * u) ** 2
  return [pick[0] + (place[0] - pick[0]) * u, pick[1] + (place[1] - pick[1]) * u, z]
}
export function sample(t: number, lift = 0.205) {
  const stage = Math.min(6, times.filter((v) => v <= t).length - 1)
  const u = smooth((t - times[stage]) / (times[stage + 1] - times[stage]))
  const tcp = stage === 3 ? path(u, lift) : [...(stage < 3 ? pick : place)]
  if (stage === 0) tcp[2] += 0.218 * (1 - u)
  if (stage === 2) tcp[2] += (lift - 0.035) * u
  if (stage === 4) tcp[2] += (lift - 0.035) * (1 - u)
  if (stage === 6) tcp[2] += 0.15 * u
  const opening = [1, 1 - u, 0, 0, 0, u, 1][stage]
  return {
    tcp,
    stage,
    cube: stage < 2 ? pick : stage > 4 ? place : tcp,
    gap: 0.035 + 0.005 * opening,
    q: solvePanda(tcp),
  }
}
// Planar subproblem in the vertical plane at azimuth q1. q3=q5=0,
// hand points down and the jaws close parallel to the world x axis.
export function solvePanda([x, y, z]: number[]) {
  const q1 = Math.atan2(y, x)
  const a = Math.hypot(0.316, 0.0825),
    b = Math.hypot(0.384, 0.0825)
  const r = Math.hypot(x, y) - 0.088,
    h = z + 0.103 + 0.107 - 0.333
  const bend = Math.acos((r * r + h * h - a * a - b * b) / (2 * a * b))
  const q2 =
    Math.atan2(r, h) - Math.atan2(b * Math.sin(bend), a + b * Math.cos(bend)) - Math.atan2(0.0825, 0.316)
  const q4 = -bend - Math.atan2(0.0825, 0.316) - Math.atan2(0.0825, 0.384)
  return [q1, q2, 0, q4, 0, q2 - q4, q1 - pi / 4]
}
