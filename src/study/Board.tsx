import { useState } from 'react'
import { ArrowRight, Grid3X3, RotateCcw } from 'lucide-react'
import { boards, compute, defaults, format, type Matrix } from './models'
import { study } from './index'

type Model = ReturnType<typeof compute>
const dimensions: Record<number, string[][]> = {
  1: [
    ['闭环矩阵 F', '初始状态', '下一状态'],
    ['输入矩阵 B', '增益 K', '外积 BK'],
  ],
  2: [['成功率 S', '任务权重', '策略得分']],
  3: [
    ['B 到 A', 'C 到 B', 'C 到 A'],
    ['C 到 A', 'C 系点 P', 'A 系点 P'],
  ],
  4: [['雅可比 J', '关节角速度', '末端速度']],
  5: [
    ['H⁻¹', 'Jᵀe', '最优增量'],
    ['雅可比 J', '约束解', '末端位移'],
    ['雅可比 J', '截断解', '末端位移'],
  ],
  6: [['差向量 D', '转置 Dᵀ', '格拉姆矩阵']],
  7: [['抓取矩阵 G', '接触力', '合力与力矩']],
  8: [['动作与速度', '后验概率', '条件均值']],
  9: [['世界到手爪', '世界系轨迹', '局部轨迹']],
  10: [
    ['(I − γP)⁻¹', '即时奖励', '价值 V'],
    ['转移矩阵 P', '价值 V', '下一步期望'],
  ],
  11: [['两种目标项', '旧概率', '期望目标']],
  12: [['特征矩阵 F', '模型概率', '特征均值']],
  13: [['候选动作 U', '归一化权重', '均值序列']],
  14: [['状态转移', '初始误差状态', '当前误差状态']],
  15: [['转置 Jᵀ', '末端力 F', '任务力矩']],
  16: [
    ['逆内参 K⁻¹', '像素向量 × Z', '空间点'],
    ['内参 K', '空间点', '像素向量 × Z'],
  ],
  17: [
    ['去中心 Y', '去中心 Xᵀ', '互协方差和 H'],
    ['拟合旋转 R', '模型点', '旋转后坐标'],
  ],
  18: [
    ['物体目标', '抓取逆变换', '手腕目标'],
    ['手腕目标', '抓取变换', '物体目标'],
  ],
}
const factor = (v: number) => (Number(format(v)) < 0 ? '(' + format(v) + ')' : format(v))
const ink = ['var(--green)', 'var(--amber)', 'var(--sky)', 'var(--purple)', 'var(--txt)']
const tick = (v: number) => (Math.abs(v) < 1e-8 ? '0' : String(+v.toPrecision(3)))
function Chart({ model }: { model: Model }) {
  const { series, axes, equal } = model
  const all = series.flatMap((s) => s.pts)
  function bounds(points: number[]) {
    const min = Math.min(...points),
      max = Math.max(...points)
    return [(min + max) / 2, (max - min || 0.4) * 1.16]
  }
  const [cx, dx] = bounds(all.map((p) => p[0])),
    [cy, dy] = bounds(all.map((p) => p[1]))
  const width = 445,
    height = 200
  const sx = width / dx,
    sy = height / dy
  const x = (v: number) => 72 + width / 2 + (v - cx) * (equal ? Math.min(sx, sy) : sx)
  const y = (v: number) => 17 + height / 2 - (v - cy) * (equal ? Math.min(sx, sy) : sy)
  const xspan = width / (equal ? Math.min(sx, sy) : sx),
    yspan = height / (equal ? Math.min(sx, sy) : sy)
  return (
    <div className="study-plot">
      <div className="legend">
        {series.map((s, i) => (
          <span key={i}>
            <i style={{ background: ink[i] }} />
            {s.name}
          </span>
        ))}
      </div>
      <svg role="img" aria-label={axes.join('，')} viewBox="0 0 538 273">
        <g fontSize="13" fill="var(--muted)" textAnchor="middle">
          {Array.from({ length: 5 }, (_, i) => {
            const X = 72 + (width * i) / 4,
              Y = 17 + (height * i) / 4
            return (
              <g key={i}>
                <path
                  d={`M${X} 17v200 M72 ${Y}h445`}
                  stroke="var(--track)"
                  fill="none"
                  strokeWidth="1"
                  strokeDasharray={i % 4 ? '3 3' : undefined}
                />
                <text x={X} y="237">
                  {tick(cx + ((i - 2) * xspan) / 4)}
                </text>
                <text x="63" y={Y + 4} textAnchor="end">
                  {tick(cy + ((2 - i) * yspan) / 4)}
                </text>
              </g>
            )
          })}
          <text x="294" y="263" fill="var(--body)">
            {axes[0]}
          </text>
          <text transform="translate(13 117) rotate(-90)" fill="var(--body)">
            {axes[1]}
          </text>
        </g>
        {series.map(({ style, pts, name }, i) => {
          const [a, b] = pts[pts.length - 1],
            [u, v] = pts[0]
          const X = x(a),
            Y = y(b),
            theta = (Math.atan2(Y - y(v), X - x(u)) * 180) / Math.PI
          const points = pts.map(([px, py]) => [x(px), y(py)])
          return (
            <g key={i} color={ink[i]}>
              {style !== 'dots' && (
                <polyline
                  points={points.map((p) => p.join(',')).join(' ')}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={style === 'dash' ? 2 : 2.8}
                  strokeDasharray={style === 'dash' ? '6 5' : undefined}
                  strokeLinejoin="round"
                />
              )}
              {(style === 'dots' || pts.length <= 4) &&
                points.map(([px, py], j) => (
                  <circle
                    key={j}
                    cx={px}
                    cy={py}
                    r={style === 'dots' ? 5.4 : 3}
                    stroke="var(--board)"
                    fill="currentColor"
                  />
                ))}
              {name === 'A → B → C' &&
                points.map(([px, py], k) => (
                  <text key={k} x={px + 7} y={py + 12} fill="var(--txt)" fontSize="13">
                    {'ABC'[k]}
                  </text>
                ))}
              {name === 'P' && (
                <text x={X + 10} y={Y - 1} fill="currentColor" fontSize="13">
                  P
                </text>
              )}
              {style === 'vector' && (a !== u || b !== v) && (
                <path
                  d="M0 0L-12 5L-12 -5Z"
                  transform={`translate(${X} ${Y}) rotate(${theta})`}
                  fill="currentColor"
                />
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

type Select = (i: number, j: number) => void
function ArrayGrid({
  label,
  m,
  role,
  row,
  column,
  select,
}: {
  label: string
  m: Matrix
  role: number
  row: number
  column: number
  select: Select
}) {
  return (
    <div className="array-object">
      <small>
        {label} · {m.length} × {m[0].length}
      </small>
      <div className="array-grid" style={{ gridTemplateColumns: `repeat(${m[0].length},minmax(36px,1fr))` }}>
        {m.map((r, i) =>
          r.map((v, j) => {
            const active = role === 0 ? i === row : role === 1 ? j === column : i === row && j === column
            const name = `${label}第 ${i + 1} 行第 ${j + 1} 列，${format(v)}`
            return (
              <button
                className={'element e' + role}
                key={`${i}-${j}`}
                aria-label={name}
                title={name}
                aria-pressed={active}
                onClick={() => select(role === 1 ? row : i, role === 0 ? column : j)}
              >
                {Number(v.toFixed(4))}
              </button>
            )
          }),
        )}
      </div>
    </div>
  )
}

export function Board({ n, back }: { n: number; back: () => void }) {
  const [title, params] = boards[n]
  const [values, setValues] = useState(() => defaults(n))
  const [which, choose] = useState(0)
  const initialCell = n === 3 ? [1, 3] : n === 6 ? [1, 1] : n === 18 ? [2, 3] : [0, 0]
  const [[i, j], setCell] = useState(initialCell)
  const model = compute(n, values)
  const { left, right, product } = model.products[which]
  function change(index: number) {
    choose(index)
    setCell([0, 0])
  }
  const terms = left[i].map((v, k) => [v, right[k][j]])
  return (
    <div className="matrix-board">
      <div className="matrix-title">
        <Grid3X3 />
        <h2>{title}</h2>
        <button
          className="restart"
          onClick={() => {
            setValues(defaults(n))
            choose(0)
            setCell(initialCell)
          }}
        >
          <RotateCcw size={15} />
          还原算例
        </button>
      </div>
      <div className="board-shell">
        <div className="board-top">
          <Chart model={model} />
          <div className="dials">
            {params.map(([name, unit, min, max, step], k) => (
              <label key={name}>
                <span>
                  {name}
                  <b>
                    {values[k]} {unit}
                  </b>
                </span>
                <input
                  type="range"
                  aria-label={name}
                  value={values[k]}
                  min={min}
                  max={max}
                  step={step}
                  onChange={(e) => setValues(values.map((v, r) => (k === r ? Number(e.target.value) : v)))}
                />
              </label>
            ))}
          </div>
        </div>
        <div className="metrics">
          {model.stats.map(([name, value, unit]) => (
            <div key={name}>
              <span>{name}</span>
              <b>
                {format(value)} <small>{unit}</small>
              </b>
            </div>
          ))}
        </div>
      </div>
      <div className="product-switch">
        {model.products.map((p, k) => (
          <button
            key={k}
            aria-pressed={k === which}
            disabled={model.products.length === 1}
            onClick={() => change(k)}
          >
            {p.name}
          </button>
        ))}
      </div>
      <div className="matrix-area">
        <div className="matrix-equation">
          {[left, right, product].map((m, k) => (
            <div className="operand" key={k}>
              {k > 0 && <span className="op">{k === 1 ? '×' : '='}</span>}
              <ArrayGrid
                m={m}
                label={dimensions[n][which][k]}
                row={i}
                column={j}
                role={k}
                select={(r, c) => setCell([r, c])}
              />
            </div>
          ))}
        </div>
        <div className="dot-inspect">
          <span>
            第 {i + 1} 行 × 第 {j + 1} 列
          </span>
          <div className="terms" aria-live="polite">
            {terms.map(([l, r], k) => (
              <span key={k}>
                {k > 0 && ' + '}
                <b>{factor(l)}</b> × <em>{factor(r)}</em>
              </span>
            ))}
            <strong> ≈ {format(product[i][j])}</strong>
          </div>
        </div>
        <p>点击结果中的任一元素，追踪对应的行和列。显示值经过舍入，计算保留原始精度。</p>
      </div>
      <aside>
        <b>试着改变一个条件</b>
        {study[n - 1].guide}
        <button onClick={back}>
          回到逐步推导 <ArrowRight size={16} />
        </button>
      </aside>
    </div>
  )
}
