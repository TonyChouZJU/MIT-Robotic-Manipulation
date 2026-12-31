type Param = [name: string, unit: string, min: number, max: number, step: number, initial: number]
type Experiment = [name: string, params: Param[]]
export const experiments: Record<number, Experiment> = {
  2: [
    '多步任务成功率',
    [
      ['单步成功率', '%', 80, 100, 1, 98],
      ['连续步骤', '步', 1, 50, 1, 20],
    ],
  ],
  3: [
    '平面坐标变换',
    [
      ['旋转角 θ', '°', -180, 180, 1, 35],
      ['原点横坐标', 'm', 0, 3, 0.1, 2],
      ['原点纵坐标', 'm', 0, 2, 0.1, 1],
    ],
  ],
  4: [
    '二连杆正运动学',
    [
      ['肩角 q₁', '°', -180, 180, 1, 32],
      ['肘角 q₂', '°', -180, 180, 1, 52],
    ],
  ],
  5: [
    '奇异方向的关节增量',
    [
      ['奇异值 σ', 'm/rad', 0.01, 0.5, 0.01, 0.1],
      ['阻尼 λ', 'm/rad', 0.01, 0.4, 0.01, 0.1],
    ],
  ],
  6: [
    '构型空间与避障',
    [
      ['机器人半径', 'm', 0.1, 1, 0.05, 0.4],
      ['绕行点高度', 'm', 0, 3, 0.1, 2],
    ],
  ],
  7: [
    '双指夹持与摩擦锥',
    [
      ['静摩擦系数 μ', '', 0.1, 1, 0.05, 0.4],
      ['单指压力', 'N', 1, 12, 0.1, 7],
      ['物体质量', 'kg', 0.1, 1.5, 0.1, 0.5],
    ],
  ],
  8: [
    '多峰示范与均值',
    [
      ['向右的概率', '%', 0, 100, 1, 50],
      ['示范位移幅度', 'cm', 1, 6, 0.5, 4],
    ],
  ],
  9: [
    '闭环误差累积',
    [
      ['传递系数 k', '', 0.5, 1.2, 0.05, 1.05],
      ['单步偏差', 'mm', 0.1, 2, 0.1, 1],
    ],
  ],
  10: [
    '延迟奖励与折扣',
    [
      ['折扣因子 γ', '', 0, 1, 0.01, 0.9],
      ['奖励延迟', '步', 1, 20, 1, 5],
    ],
  ],
  11: [
    'PPO 剪切目标',
    [
      ['优势估计 A', '', -2, 2, 0.5, 1],
      ['剪切半宽 ε', '', 0.05, 0.5, 0.05, 0.2],
    ],
  ],
  12: [
    '滚动预测误差',
    [
      ['估计增益', '', 0.4, 1.2, 0.02, 0.95],
      ['每步推送量', 'cm', 0.5, 3, 0.1, 2],
    ],
  ],
  13: [
    '滚动时域控制',
    [
      ['预测时域 H', '步', 1, 10, 1, 3],
      ['动作惩罚 λ', '', 0, 5, 0.25, 1],
    ],
  ],
  14: [
    '单关节阶跃响应',
    [
      ['比例增益 Kₚ', 'N·m/rad', 4, 64, 1, 25],
      ['微分增益 Kd', 'N·m·s/rad', 0, 24, 0.5, 3],
    ],
  ],
  15: [
    '柔顺接触',
    [
      ['虚拟刚度', 'N/mm', 0.5, 10, 0.5, 2],
      ['环境刚度', 'N/mm', 0.5, 20, 0.5, 8],
      ['指令压入量', 'mm', 1, 10, 0.5, 5],
    ],
  ],
  16: [
    '针孔相机水平截面',
    [
      ['横向位置 X', 'm', -0.4, 0.4, 0.01, 0.2],
      ['光轴深度 Z', 'm', 0.5, 3, 0.05, 1],
    ],
  ],
  17: [
    '点集刚体配准',
    [
      ['旋转角', '°', -180, 180, 1, 50],
      ['横向平移', 'cm', -4, 4, 0.1, -1],
      ['纵向平移', 'cm', -2, 2, 0.1, 0],
    ],
  ],
}
export const rad = (a: number) => (a * Math.PI) / 180
export const stepResponse = (t: number, kp: number, kd: number) => {
  const h = kd / 2,
    w = Math.sqrt(Math.abs(h * h - kp))
  if (!w) return 1 - (1 + h * t) * Math.exp(-h * t)
  if (h * h > kp) return 1 - Math.exp(-h * t) * (Math.cosh(w * t) + (h / w) * Math.sinh(w * t))
  return 1 - Math.exp(-h * t) * (Math.cos(w * t) + (h / w) * Math.sin(w * t))
}
export function errorAfter(k: number, bias: number, t: number) {
  return bias * (k === 1 ? t : (1 - k ** t) / (1 - k))
}
export function clearance(radius: number, height: number) {
  // Two equal-length segments from (-4,0) via (0,h) to (4,0).
  return (4 * height) / Math.hypot(4, height) - 1 - radius
}
export function register(angle: number, x: number, y: number) {
  const points = [
    [-1.5, 1],
    [-1.5, 0],
    [-1.5, -1],
    [-0.5, -1],
    [0.5, -1],
    [1.5, -1],
    [1.5, 0],
  ]
  const rotate = (a: number, tx: number, ty: number) =>
    points.map(([u, v]) => [u * Math.cos(a) - v * Math.sin(a) + tx, u * Math.sin(a) + v * Math.cos(a) + ty])
  const model = rotate(rad(angle), x, y),
    obs = rotate(rad(25), 2, 0.5)
  const error = Math.sqrt(
    model.reduce((s, [u, v], i) => s + (u - obs[i][0]) ** 2 + (v - obs[i][1]) ** 2, 0) / points.length,
  )
  return { model, obs, error }
}
