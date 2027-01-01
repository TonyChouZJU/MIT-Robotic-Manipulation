// Columns are vectors. Keep full precision throughout the calculation.
export type Matrix = number[][]
export type Pair = [number, number]
export const col = (...v: number[]) => v.map((x) => [x])
export const tr = (a: Matrix) => a[0].map((_, i) => a.map((row) => row[i]))
export function times(a: Matrix, b: Matrix) {
  if (a[0].length !== b.length) throw new RangeError('不匹配的矩阵维数')
  return a.map((row) => tr(b).map((column) => row.reduce((s, x, i) => s + x * column[i], 0)))
}
function mul(name: string, left: Matrix, right: Matrix) {
  return { name, left, right, product: times(left, right) }
}
export function inverse2([[a, b], [c, d]]: Matrix) {
  const det = a * d - b * c
  if (Math.abs(det) < 1e-12) throw new RangeError('奇异矩阵')
  return [
    [d / det, -b / det],
    [-c / det, a / det],
  ]
}
function subtract(a: Matrix, b: Matrix) {
  return a.map((row, i) => row.map((x, j) => x - b[i][j]))
}
const rad = (x: number) => (x * Math.PI) / 180,
  cos = (x: number) => Math.cos(rad(x)),
  sin = (x: number) => Math.sin(rad(x))
const softmax = (logits: number[]) => {
  const p = logits.map((v) => Math.exp(v - Math.max(...logits)))
  const z = p.reduce((a, b) => a + b)
  return p.map((v) => v / z)
}
const jac = (a: number, b: number, q: number) => [
  [-b * sin(q), -b * sin(q)],
  [a + b * cos(q), b * cos(q)],
]
export const format = (v: number) => Number(v.toFixed(5)).toString()
type Control = [string, string, number, number, number, number]
export const boards: Record<number, [string, Control[]]> = {
  1: [
    '把反馈接入离散系统',
    [
      ['位置增益', 's⁻²', 0, 20, 0.5, 4],
      ['速度增益', 's⁻¹', 0, 10, 0.5, 2],
      ['初始位置偏差', 'cm', -10, 10, 0.5, -4],
    ],
  ],
  2: [
    '两种策略的分层评估',
    [
      ['简单任务占比', '%', 0, 100, 1, 70],
      ['A 的困难任务成功率', '%', 10, 90, 1, 40],
    ],
  ],
  3: [
    '两次刚体变换的复合',
    [
      ['B 绕 z 轴', '°', -180, 180, 5, 90],
      ['C 绕 B 的 x 轴', '°', -180, 180, 5, 90],
      ['沿 B 的 x 轴平移', 'm', 0, 2, 0.1, 1],
    ],
  ],
  4: [
    '末端速度的来源',
    [
      ['肘角', '°', -180, 180, 1, 90],
      ['肩角速度', 'rad/s', -1, 1, 0.05, 0.2],
      ['肘角速度', 'rad/s', -1, 1, 0.05, 0.5],
    ],
  ],
  5: [
    '阻尼与关节约束',
    [
      ['阻尼 λ', 'm/rad', 0, 1, 0.05, 0.5],
      ['第一关节上界', 'mrad', 0, 60, 1, 12],
      ['横向误差', 'mm', 20, 80, 1, 60],
    ],
  ],
  6: [
    'RRT 的一次扩展',
    [
      ['样本横坐标', 'm', -1, 4, 0.1, 1],
      ['样本纵坐标', 'm', -3, 3, 0.1, 1],
      ['最大步长', 'm', 0.2, 5, 0.1, 2],
    ],
  ],
  7: [
    '抓取矩阵与偏心负载',
    [
      ['质心偏移', 'mm', -40, 40, 1, 10],
      ['单指压力', 'N', 1, 20, 0.5, 10],
      ['静摩擦系数', '', 0.1, 0.9, 0.05, 0.5],
    ],
  ],
  8: [
    '两峰动作的条件速度场',
    [
      ['插值时刻 t', '', 0, 0.9, 0.05, 0.5],
      ['当前插值位置', '', -2, 2, 0.05, 0.25],
      ['右侧先验', '%', 5, 95, 5, 50],
    ],
  ],
  9: [
    '把动作块变到手爪局部系',
    [
      ['手爪朝向', '°', -180, 180, 5, 90],
      ['末点横坐标', 'm', 0, 2, 0.1, 0.5],
    ],
  ],
  10: [
    '两个状态的贝尔曼方程',
    [
      ['每步成功概率', '', 0.05, 0.95, 0.05, 0.5],
      ['折扣因子', '', 0, 0.95, 0.05, 0.8],
      ['迭代次数', '次', 1, 30, 1, 5],
    ],
  ],
  11: [
    '剪切前后的策略收益',
    [
      ['新策略选取动作一', '%', 5, 95, 1, 60],
      ['旧策略选取动作一', '%', 10, 90, 5, 40],
      ['剪切半宽', '', 0.05, 0.45, 0.05, 0.2],
    ],
  ],
  12: [
    '从示范反推奖励',
    [
      ['第一项权重的指数', '', 0.1, 5, 0.1, 2],
      ['第二项权重的指数', '', 0.1, 5, 0.1, 1],
      ['梯度步长', '', 0.1, 2, 0.1, 1],
    ],
  ],
  13: [
    'MPPI 的一次采样更新',
    [
      ['温度', '', 0.1, 4, 0.1, 1],
      ['目标位置', '', 0, 3, 0.1, 2],
      ['控制成本系数', '', 0, 1, 0.1, 0.5],
    ],
  ],
  14: [
    '误差状态的精确转移',
    [
      ['比例增益', 'N·m/rad', 4, 64, 1, 25],
      ['微分增益', 'N·m·s/rad', 0, 24, 0.5, 10],
      ['采样时刻', 's', 0, 4, 0.05, 0.2],
    ],
  ],
  15: [
    '从末端力到关节力矩',
    [
      ['肘角', '°', -180, 180, 1, 90],
      ['水平力', 'N', -10, 10, 0.5, 2],
      ['竖直力', 'N', -10, 10, 0.5, 5],
    ],
  ],
  16: [
    '双目测深与反投影',
    [
      ['左图横坐标', 'px', 180, 460, 1, 360],
      ['视差', 'px', 4, 80, 1, 20],
      ['双目基线', 'mm', 50, 200, 5, 100],
    ],
  ],
  17: [
    '最小二乘配准与离群点',
    [
      ['实际旋转角', '°', -180, 180, 5, 90],
      ['第 3 点水平噪声', 'cm', -2, 2, 0.1, 0],
      ['第 3 点纵向噪声', 'cm', -2, 2, 0.1, 0],
    ],
  ],
  18: [
    '从放置目标反求手腕位姿',
    [
      ['物体偏航角', '°', -180, 180, 5, 0],
      ['手腕到物体中心', 'mm', 80, 160, 1, 103],
      ['通道净高', 'mm', 160, 400, 5, 250],
    ],
  ],
}
export function defaults(n: number) {
  return boards[n][1].map((p) => p[5])
}
function trace(name: string, pts: number[][], style: 'line' | 'dots' | 'vector' | 'dash' = 'line') {
  return { name, pts, style }
}
function curve(name: string, start: number, end: number, f: (x: number) => number, count = 100) {
  return trace(
    name,
    Array.from({ length: count + 1 }, (_, i) => {
      const x = start + ((end - start) * i) / count
      return [x, f(x)]
    }),
  )
}
export function closedLoop(kp: number, kd: number) {
  const A = [
      [1, 0.1],
      [0, 1],
    ],
    B = col(0.005, 0.1),
    K = [[kp, kd]]
  return { A, B, K, F: subtract(A, times(B, K)) }
}
export function response(kp: number, kd: number, t: number) {
  const h = kd / 2,
    w = Math.sqrt(Math.abs(h * h - kp)),
    e = Math.exp(-h * t)
  const C = w === 0 ? 1 : h * h > kp ? Math.cosh(w * t) : Math.cos(w * t)
  const S = w === 0 ? t : (h * h > kp ? Math.sinh(w * t) : Math.sin(w * t)) / w
  return [
    [e * (C + h * S), e * S],
    [-e * kp * S, e * (C - h * S)],
  ]
}
type Data = {
  products: ReturnType<typeof mul>[]
  stats: [string, number, string][]
  axes: PairNames
  series: ReturnType<typeof trace>[]
  equal?: boolean
}
type PairNames = [string, string]
// Axonometric display only. The actual calculation is in 3D.
const project = ([x, y, z]: number[]) => [
  x * cos(28) - y * sin(28),
  z * cos(22) - (x * sin(28) + y * cos(28)) * sin(22),
]
function frame(T: Matrix, len: number) {
  const origin = T.slice(0, 3).map((r) => r[3])
  return ['x', 'y', 'z'].map((name, j) =>
    trace(name + ' 轴', [project(origin), project(origin.map((x, k) => x + len * T[k][j]))], 'vector'),
  )
}
export function compute(n: number, [a, b, c]: number[]): Data {
  switch (n) {
    case 1: {
      const { B, K, F } = closedLoop(a, b),
        x = col(c / 100, 0)
      const pts = [[0, c]]
      let state = x
      for (let i = 1; i <= 60; i++) {
        state = times(F, state)
        pts.push([i * 0.1, state[0][0] * 100])
      }
      return {
        products: [mul('下一步状态', F, x), mul('反馈项 BK', B, K)],
        stats: [
          ['一步后偏差', pts[1][1], 'cm'],
          ['6 秒后偏差', pts[60][1], 'cm'],
        ],
        axes: ['时间 / s', '偏差 / cm'],
        series: [
          trace('闭环', pts),
          trace(
            '目标',
            [
              [0, 0],
              [6, 0],
            ],
            'dash',
          ),
        ],
      }
    }
    case 2: {
      const S = [
          [0.9, b / 100],
          [0.75, 0.65],
        ],
        w = col(a / 100, 1 - a / 100),
        result = mul('分层加权', S, w)
      const [[p], [q]] = result.product
      return {
        products: [result],
        stats: [
          ['策略 A', 100 * p, '%'],
          ['策略 B', 100 * q, '%'],
          ['差值', 100 * (p - q), '百分点'],
        ],
        axes: ['简单任务 / %', '成功率 / %'],
        series: [
          ...S.map(([x, y], i) => curve(i ? '策略 B' : '策略 A', 0, 100, (t) => t * x + (100 - t) * y)),
          trace(
            '当前配比',
            [
              [a, 100 * p],
              [a, 100 * q],
            ],
            'dots',
          ),
        ],
      }
    }
    case 3: {
      const A = [
        [cos(a), -sin(a), 0, 2],
        [sin(a), cos(a), 0, 1],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
      ]
      const B = [
        [1, 0, 0, c],
        [0, cos(b), -sin(b), 0],
        [0, sin(b), cos(b), 1],
        [0, 0, 0, 1],
      ]
      const T = mul('复合位姿', A, B),
        p = mul('变换局部点', T.product, col(0, 1, 0, 1))
      return {
        products: [T, p],
        stats: [
          ['点 P 的 x', p.product[0][0], 'm'],
          ['y', p.product[1][0], 'm'],
          ['z', p.product[2][0], 'm'],
        ],
        equal: true,
        axes: ['轴测投影 / m', '投影高度 / m'],
        series: [
          ...frame(T.product, 1),
          trace('A → B → C', [[0, 0, 0], [2, 1, 0], T.product.map((r) => r[3])].map(project), 'dash'),
          trace('P', [project(p.product.flat())], 'dots'),
        ],
      }
    }
    case 4:
    case 15: {
      const v = n === 4,
        l1 = v ? 1 : 0.4,
        l2 = v ? 0.8 : 0.3,
        J = jac(l1, l2, a)
      const M = mul(v ? '速度映射' : '力矩映射', v ? J : tr(J), col(b, c))
      const [[x], [y]] = M.product
      const tip = [l1 + l2 * cos(a), l2 * sin(a)]
      const d = v ? [x * 0.4, y * 0.4] : [b * 0.04, c * 0.04]
      return {
        products: [M],
        stats: v
          ? [
              ['水平速度', x, 'm/s'],
              ['竖直速度', y, 'm/s'],
              ['det J', l1 * l2 * sin(a), 'm²/rad²'],
            ]
          : [
              ['肩力矩', x, 'N·m'],
              ['肘力矩', y, 'N·m'],
              ['机械功率', 0.2 * x - 0.5 * y, 'W'],
            ],
        equal: true,
        axes: ['x / m', 'y / m'],
        series: [
          trace('两连杆', [[0, 0], [l1, 0], tip]),
          trace(v ? '速度 × 0.4 s' : '力 × 0.04 m/N', [tip, [tip[0] + d[0], tip[1] + d[1]]], 'vector'),
          trace('关节', [[0, 0], [l1, 0], tip], 'dots'),
        ],
      }
    }
    case 5: {
      const J = [
          [1, 1],
          [0, 1],
        ],
        H = [
          [1 + a * a, 1],
          [1, 2 + a * a],
        ],
        g = col(c, c + 20)
      const first = mul('无约束解', inverse2(H), g),
        [[u], [v]] = first.product
      const x = Math.min(u, b),
        y = (c + 20 - x) / H[1][1],
        actual = mul('受限位移', J, col(x, y))
      return {
        products: [first, actual, mul('逐项截断', J, col(x, v))],
        stats: [
          ['受限 Δq₁', x, 'mrad'],
          ['受限 Δq₂', y, 'mrad'],
          ['末端残差', Math.hypot(x + y - c, y - 20), 'mm'],
        ],
        axes: ['Δq₁ / mrad', 'Δq₂ / mrad'],
        series: [
          curve('最优第二维', 0, 70, (t) => (c + 20 - t) / H[1][1]),
          trace(
            '上界',
            [
              [b, 0],
              [b, 50],
            ],
            'dash',
          ),
          trace('无约束', [[u, v]], 'dots'),
          trace('截断', [[x, v]], 'dots'),
          trace('受限解', [[x, y]], 'dots'),
        ],
      }
    }
    case 6: {
      const nodes = [
          [-4, 0],
          [-2, 2],
          [-2, -1],
        ],
        D = nodes.map(([x, y]) => [a - x, b - y])
      const gram = mul('距离平方在对角线', D, tr(D))
      const lengths = gram.product.map((row, i) => Math.sqrt(row[i]))
      const d = Math.min(...lengths),
        j = lengths.indexOf(d),
        q = nodes[j],
        dir = D[j].map((v) => v / d),
        len = Math.min(c, d)
      const travel = (s: number) => q.map((x, i) => x + s * dir[i])
      const end = travel(len),
        near = travel(Math.max(0, Math.min(len, -q[0] * dir[0] - q[1] * dir[1])))
      const gap = Math.hypot(...near) - 1.4
      return {
        products: [gram],
        stats: [
          ['最近节点', j + 1, '号'],
          ['扩展距离', len, 'm'],
          ['安全间隙', gap, 'm'],
        ],
        equal: true,
        axes: ['x / m', 'y / m'],
        series: [
          trace('树', [nodes[1], nodes[0], nodes[2]]),
          trace(
            '膨胀障碍',
            Array.from({ length: 81 }, (_, k) => [1.4 * cos(k * 4.5), 1.4 * sin(k * 4.5)]),
          ),
          trace('样本', [[a, b]], 'dots'),
          trace('最近点', [near], 'dots'),
          trace(gap > 0 ? '接受' : '拒绝', [q, end], 'vector'),
        ],
      }
    }
    case 7: {
      const w = 0.8 * 9.81,
        l = (w * (1 - a / 40)) / 2,
        r = w - l
      const G = [
        [1, 0, 1, 0],
        [0, 1, 0, 1],
        [0, -0.04, 0, 0.04],
      ]
      return {
        products: [mul('接触合力与力矩', G, col(b, l, -b, r))],
        stats: [
          ['左指余量', b * c - l, 'N'],
          ['右指余量', b * c - r, 'N'],
          ['力矩', 0.04 * (r - l), 'N·m'],
        ],
        axes: ['质心偏移 / mm', '所需摩擦 / N'],
        series: [
          curve('左指', -40, 40, (x) => (w * (1 - x / 40)) / 2),
          curve('右指', -40, 40, (x) => (w * (1 + x / 40)) / 2),
          trace(
            '上限',
            [
              [-40, b * c],
              [40, b * c],
            ],
            'dash',
          ),
          trace(
            '当前需求',
            [
              [a, l],
              [a, r],
            ],
            'dots',
          ),
        ],
      }
    }
    case 8: {
      const p = (x: number) => 1 / (1 + ((100 - c) / c) * Math.exp((-4 * a * x) / (1 - a) ** 2))
      const v = (x: number) => (4 * p(x) - 2 - x) / (1 - a)
      const mix = mul(
        '后验加权',
        [
          [-2, 2],
          [(-2 - b) / (1 - a), (2 - b) / (1 - a)],
        ],
        col(1 - p(b), p(b)),
      )
      return {
        products: [mix],
        stats: [
          ['向右后验概率', p(b) * 100, '%'],
          ['条件动作', mix.product[0][0], ''],
          ['条件速度', v(b), ''],
        ],
        axes: ['插值位置', '速度'],
        series: [curve('条件速度', -2, 2, v, 400), trace('当前值', [[b, v(b)]], 'dots')],
      }
    }
    case 9: {
      const T = [
        [cos(a), sin(a), -cos(a) - 2 * sin(a)],
        [-sin(a), cos(a), sin(a) - 2 * cos(a)],
        [0, 0, 1],
      ]
      const poses = [
          [1, 1, b],
          [2, 3, 3],
          [1, 1, 1],
        ],
        result = mul('变换整段位置', T, poses)
      return {
        products: [result],
        stats: [
          ['末点局部 x', result.product[0][2], 'm'],
          ['局部 y', result.product[1][2], 'm'],
        ],
        equal: true,
        axes: ['x / m', 'y / m'],
        series: [
          trace('世界坐标', tr(poses)),
          trace('局部坐标', tr(result.product)),
          trace('局部路径点', tr(result.product), 'dots'),
        ],
      }
    }
    case 10: {
      const P = [
          [1 - a, a],
          [0, 1],
        ],
        S = [
          [1 - b * (1 - a), -b * a],
          [0, 1 - b],
        ]
      const result = mul('解线性方程', inverse2(S), col(0, 1))
      let z = col(0, 0)
      const pts = [[0, 0]]
      for (let i = 1; i <= 30; i++) {
        const [[x], [y]] = times(P, z)
        z = col(b * x, 1 + b * y)
        pts.push([i, z[0][0]])
      }
      return {
        products: [result, mul('一步期望', P, result.product)],
        stats: [
          ['未抓取价值', result.product[0][0], ''],
          ['已抓取价值', result.product[1][0], ''],
          ['迭代估计', pts[c][1], ''],
        ],
        axes: ['迭代次数', '未抓取价值'],
        series: [
          trace('迭代', pts),
          trace(
            '解析解',
            [
              [0, result.product[0][0]],
              [30, result.product[0][0]],
            ],
            'dash',
          ),
          trace('当前值', [pts[c]], 'dots'),
        ],
      }
    }
    case 11: {
      const p = b / 100,
        clip = (v: number) => Math.min(1 + c, Math.max(1 - c, v))
      const objective = (t: number) => {
        const r = t / 100 / p,
          s = (1 - t / 100) / (1 - p)
        return mul(
          '旧策略加权期望',
          [
            [r, -s],
            [Math.min(r, clip(r)), -Math.max(s, clip(s))],
          ],
          col(p, 1 - p),
        )
      }
      const obj = objective(a),
        [[x], [y]] = obj.product
      return {
        products: [obj],
        stats: [
          ['原始目标', x, ''],
          ['剪切目标', y, ''],
        ],
        axes: ['新策略概率 / %', '期望目标'],
        series: [
          curve('原始', 0, 100, (t) => t / 50 - 1),
          curve('剪切', 0, 100, (t) => objective(t).product[1][0]),
          trace(
            '当前值',
            [
              [a, x],
              [a, y],
            ],
            'dots',
          ),
        ],
      }
    }
    case 12: {
      const p = softmax([Math.log(a), Math.log(b), Math.log(a * b)])
      const M = mul(
        '模型特征均值',
        [
          [1, 0, 1],
          [0, 1, 1],
        ],
        col(...p),
      )
      const [x, y] = M.product.flat()
      return {
        products: [M],
        stats: [
          ['下一步 w₁', Math.log(a) + c * (0.9 - x), ''],
          ['下一步 w₂', Math.log(b) + c * (0.4 - y), ''],
        ],
        axes: ['特征 1', '特征 2'],
        equal: true,
        series: [
          trace(
            '轨迹特征',
            [
              [1, 0],
              [0, 1],
              [1, 1],
            ],
            'dots',
          ),
          trace('示范均值', [[0.9, 0.4]], 'dots'),
          trace(
            '梯度',
            [
              [x, y],
              [0.9, 0.4],
            ],
            'vector',
          ),
          trace('模型均值', [[x, y]], 'dots'),
        ],
      }
    }
    case 13: {
      const U = [
        [0, 1, 2],
        [1, 1, -1],
      ]
      const cost = tr(U).map(([x, y]) => (x + y - b) ** 2 + c * (x * x + y * y))
      const w = softmax(cost.map((j) => -j / a)),
        M = mul('动作序列更新', U, col(...w))
      const path = ([x, y]: number[]) => [
        [0, 0],
        [1, x],
        [2, x + y],
      ]
      return {
        products: [M],
        stats: cost.map((v, i) => ['成本 ' + (i + 1), v, '']),
        axes: ['时间步', '位置'],
        series: [
          ...tr(U).map((u, i) => trace('候选 ' + (i + 1), path(u), 'dash')),
          trace('更新后', path(M.product.flat())),
          trace('目标', [[2, b]], 'dots'),
        ],
      }
    }
    case 14: {
      const M = mul('状态转移', response(a, b, c), col(1, 0)),
        [[e], [v]] = M.product
      return {
        products: [M],
        stats: [
          ['位置误差', e, 'rad'],
          ['误差变化率', v, 'rad/s'],
          ['阻尼比', b / (2 * Math.sqrt(a)), ''],
        ],
        axes: ['时间 / s', '误差 / rad'],
        series: [
          curve('误差', 0, 4, (t) => response(a, b, t)[0][0], 200),
          trace('采样时刻', [[c, e]], 'dots'),
        ],
      }
    }
    case 16: {
      const z = (0.4 * c) / b,
        x = ((a - 320) * z) / 400,
        y = (20 * z) / 400,
        B = c / 1000
      const K = [
          [400, 0, 320],
          [0, 400, 240],
          [0, 0, 1],
        ],
        P = col(x, y, z)
      const inv = [
        [1 / 400, 0, -0.8],
        [0, 1 / 400, -0.6],
        [0, 0, 1],
      ]
      return {
        products: [mul('反投影', inv, col(z * a, z * 260, z)), mul('左侧投影', K, P)],
        stats: [
          ['右图横坐标', a - b, 'px'],
          ['深度', z, 'm'],
          ['视差增大 1 px 后', (0.4 * c) / (b + 1), 'm'],
        ],
        axes: ['X / m', 'Z / m'],
        series: [
          trace('左视线', [
            [0, 0],
            [x, z],
          ]),
          trace('右视线', [
            [B, 0],
            [x, z],
          ]),
          trace('空间点', [[x, z]], 'dots'),
        ],
      }
    }
    case 17: {
      const P = [
          [0, 2, 0],
          [0, 0, 1],
        ],
        Y = [
          [3, 3 + 2 * cos(a), 3 - sin(a) + b],
          [1, 1 + 2 * sin(a), 1 + cos(a) + c],
        ]
      const mean = (row: number[]) => row.reduce((s, x) => s + x) / row.length
      const centered = (x: Matrix) => x.map((r) => r.map((v) => v - mean(r)))
      const H = mul('互协方差和', centered(Y), tr(centered(P)))
      const [[h, j], [k, l]] = H.product,
        angle = (Math.atan2(k - j, h + l) * 180) / Math.PI
      const R = [
        [cos(angle), -sin(angle)],
        [sin(angle), cos(angle)],
      ]
      const rot = mul('旋转模型点', R, P)
      const t = Y.map((row, i) => mean(row) - mean(rot.product[i])),
        out = rot.product.map((row, i) => row.map((v) => v + t[i]))
      const rms = Math.hypot(...subtract(Y, out).flat()) / Math.sqrt(3)
      return {
        products: [H, rot],
        stats: [
          ['拟合角度', angle, '°'],
          ['平移 x', t[0], 'cm'],
          ['平移 y', t[1], 'cm'],
          ['RMSE', rms, 'cm'],
        ],
        axes: ['x / cm', 'y / cm'],
        equal: true,
        series: [trace('原模型', tr(P), 'dash'), trace('观测', tr(Y), 'dots'), trace('拟合结果', tr(out))],
      }
    }
    case 18: {
      const goal = [
        [cos(a), -sin(a), 0, 0.565],
        [sin(a), cos(a), 0, 0.4],
        [0, 0, 1, 0.035],
        [0, 0, 0, 1],
      ]
      const grip = [
        [0, 1, 0, 0],
        [1, 0, 0, 0],
        [0, 0, -1, b / 1000],
        [0, 0, 0, 1],
      ]
      const result = mul('手腕目标', goal, grip),
        back = mul('回代物体位姿', result.product, grip)
      return {
        products: [result, back],
        stats: [
          ['手腕高度', 35 + b, 'mm'],
          ['最高点余量', c - 240 - b, 'mm'],
        ],
        axes: ['搬运路径参数', '高度 / mm'],
        series: [
          curve('方块中心', 0, 1, (s) => 205 + 35 * Math.sin(Math.PI * s) ** 2),
          curve('手腕', 0, 1, (s) => 205 + b + 35 * Math.sin(Math.PI * s) ** 2),
          trace(
            '净高',
            [
              [0, c],
              [1, c],
            ],
            'dash',
          ),
          trace('腕部最高点', [[0.5, 240 + b]], 'dots'),
        ],
      }
    }
    default:
      throw Error('未知实验')
  }
}
