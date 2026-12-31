import { calculate } from './calculations'
import katex from 'katex'
import { useState, type ReactNode } from 'react'
import { RotateCcw, ChartSpline } from 'lucide-react'
import { experiments, rad, stepResponse, errorAfter, clearance, register } from './experiments'
const mint = 'var(--green)',
  gold = '#fa9955',
  gray = 'var(--muted)',
  blue = '#61a7fe'
const fmt = (n: number, d = 2) => (Math.abs(n) < 0.5 * 10 ** -d ? (0).toFixed(d) : n.toFixed(d))
const line = (x: number, y: number, u: number, v: number, color = mint, width = 2, dashed = false) => (
  <line
    x1={x}
    y1={y}
    x2={u}
    y2={v}
    stroke={color}
    strokeWidth={width}
    strokeDasharray={dashed ? '6 5' : ''}
    strokeLinecap="round"
  />
)
const dot = (x: number, y: number, color = mint, r = 5) => (
  <circle cx={x} cy={y} r={r} fill={color} stroke="var(--board)" strokeWidth="1.5" />
)
const txt = (x: number, y: number, text: string, color = 'var(--body)') => (
  <text x={x} y={y} fill={color} textAnchor="middle" fontSize="14">
    {text}
  </text>
)
const arrow = (x: number, y: number, u: number, v: number, color: string) => (
  <g>
    {line(x, y, u, v, color, 3)}
    <path
      transform={'translate(' + u + ' ' + v + ') rotate(' + (Math.atan2(v - y, u - x) * 180) / Math.PI + ')'}
      d="M0 0L-11 5L-11 -5Z"
      fill={color}
    />
  </g>
)
type Curve = [label: string, fn: (x: number) => number, color: string]
function plot(
  xmax: number,
  ymax: number,
  xlabel: string,
  ylabel: string,
  curves: Curve[],
  marker?: number,
  ymin = 0,
  xmin = 0,
) {
  const X = (x: number) => 68 + ((x - xmin) * 480) / (xmax - xmin),
    Y = (y: number) => 267 - ((y - ymin) * 207) / (ymax - ymin)
  const tick = (x: number) => String(+x.toFixed(3))
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => {
        const x = xmin + ((xmax - xmin) * i) / 4,
          y = ymin + ((ymax - ymin) * i) / 4
        return (
          <g key={i}>
            {line(68, Y(y), 548, Y(y), 'var(--track)', 1)}
            {line(X(x), 60, X(x), 267, 'var(--track)', 1)}
            {txt(36, Y(y) + 5, tick(y), gray)}
            {txt(X(x), 289, tick(x), gray)}
          </g>
        )
      })}
      {txt(309, 319, xlabel)}
      {txt(78, 26, ylabel)}
      {curves.map(([name, f, color], i) => (
        <g key={i}>
          {line(245 + 165 * i, 21, 269 + 165 * i, 21, color, 3)}
          {txt(323 + 165 * i, 26, name)}
          <polyline
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeLinejoin="round"
            points={Array.from({ length: 301 }, (_, j) => {
              const x = xmin + ((xmax - xmin) * j) / 300
              return X(x) + ',' + Y(f(x))
            }).join(' ')}
          />
          {marker !== undefined && (
            <>
              {line(X(marker), 267, X(marker), Y(f(marker)), color, 1.3, true)}
              {dot(X(marker), Y(f(marker)), color, 6)}
            </>
          )}
        </g>
      ))}
    </>
  )
}
function diagram(n: number, [a, b, c]: number[]): [ReactNode, string[]] {
  const cos = Math.cos(rad(a)),
    sin = Math.sin(rad(a))
  switch (n) {
    case 2:
      return [
        plot(50, 100, '连续步骤', '成功率 (%)', [['全部成功', (t) => 100 * (a / 100) ** t, mint]], b),
        ['任务成功率 ' + fmt(100 * (a / 100) ** b, 1) + '%', '条件成功率恒定'],
      ]
    case 3: {
      const x = 176 + 62 * b,
        y = 234 - 62 * c
      return [
        <>
          {arrow(65, 234, 524, 234, gray)}
          {arrow(176, 306, 176, 25, gray)}
          {txt(539, 239, 'xᴬ')}
          {txt(155, 28, 'yᴬ')}
          {line(176, 234, x, y, gold, 2, true)}
          {dot(176, 234, gray)}
          {txt(159, 258, 'A')}
          {arrow(x, y, x + 62 * cos, y - 62 * sin, mint)}
          {arrow(x, y, x - 62 * sin, y - 62 * cos, blue)}
          {txt(x - 78 * sin, y - 78 * cos + 4, 'yᴮ', blue)}
          {dot(x, y, gold)}
          {txt(x + 13, y + 18, 'B', gold)}
          {dot(x + 62 * cos, y - 62 * sin)}
          {txt(x + 78 * cos, y - 78 * sin + 4, 'P', mint)}
        </>,
        ['P 在 A 系 (' + fmt(b + cos) + ', ' + fmt(c + sin) + ') m', 'P 在 B 系 (1, 0) m'],
      ]
    }
    case 4: {
      const x = 295 + 82 * cos,
        y = 165 - 82 * sin,
        u = x + 65.6 * Math.cos(rad(a + b)),
        v = y - 65.6 * Math.sin(rad(a + b))
      return [
        <>
          {[147.6, 16.4].map((r) => (
            <circle key={r} cx="295" cy="165" r={r} fill="none" stroke={gray} strokeDasharray="4 6" />
          ))}
          {line(65, 165, 525, 165, gray, 1, true)}
          {line(295, 10, 295, 320, gray, 1, true)}
          {txt(542, 170, 'x')}
          {txt(278, 18, 'y')}
          {line(295, 165, x, y, blue, 14)}
          {line(x, y, u, v, mint, 12)}
          {dot(295, 165, gray, 10)}
          {dot(x, y, blue, 10)}
          {dot(u, v, gold, 8)}
          {txt(75, 34, '1.0 m', blue)}
          {txt(75, 56, '0.8 m', mint)}
        </>,
        [
          '末端 (' + fmt((u - 295) / 82) + ', ' + fmt((165 - v) / 82) + ') m',
          'det J = ' + fmt(0.8 * Math.sin(rad(b)), 3) + ' m²/rad²',
        ],
      ]
    }
    case 5: {
      const damp = (x: number) => (0.02 * x) / (x * x + b * b)
      return [
        plot(
          0.5,
          2,
          '奇异值 σ (m/rad)',
          '增量 (rad)',
          [
            ['无阻尼', (x) => 0.02 / x, gold],
            ['有阻尼', damp, mint],
          ],
          a,
          0,
          0.01,
        ),
        ['关节增量 ' + fmt(damp(a), 3) + ' rad', '残余误差 ' + fmt(20 - 1000 * a * damp(a), 2) + ' mm'],
      ]
    }
    case 6: {
      const d = clearance(a, b),
        y = 211 - 52 * b,
        color = d > 0 ? mint : gold
      return [
        <>
          <circle
            cx={295}
            cy={211}
            r={(1 + a) * 52}
            fill={gold}
            fillOpacity=".1"
            stroke={gold}
            strokeDasharray="6 5"
          />
          <circle cx={295} cy={211} r={52} fill="#a65830" stroke={gold} />
          {txt(295, 216, '障碍物', '#fff')}
          {line(87, 211, 503, 211, gray, 1, true)}
          {line(87, 211, 295, y, color, 3)}
          {line(295, y, 503, 211, color, 3)}
          <circle cx="87" cy="211" r={52 * a} fill={blue} fillOpacity=".24" stroke={blue} />
          {dot(87, 211, blue)}
          {dot(295, y, color)}
          {dot(503, 211)}
          {txt(87, 288, '起点')}
          {txt(503, 288, '目标')}
          {txt(295, y - 14, '绕行点')}
        </>,
        ['最小间隙 ' + fmt(d, 3) + ' m', d > 0 ? '路径安全' : '存在接触或碰撞'],
      ]
    }
    case 7: {
      const f = (c * 9.81) / 2,
        limit = a * b,
        color = f > limit ? gold : mint
      return [
        <>
          <rect x="240" y="85" width="110" height="110" rx="4" fill={gray} fillOpacity=".38" stroke={gray} />
          {[-1, 1].map((k) => {
            const x = 295 - k * 55
            return (
              <g key={k}>
                <path
                  d={'M' + x + ' 140 l' + k * 110 + ' ' + -110 * a + ' v' + 220 * a + ' Z'}
                  stroke={mint}
                  fill={mint}
                  fillOpacity=".15"
                  strokeDasharray="6 4"
                />
                {line(x, 140, x + 9 * b * k, 140, blue, 2, true)}
                {arrow(x, 140, x + 9 * b * k, 140 - 9 * f, color)}
                {dot(x, 140)}
                {txt(x - 54 * k, 145, 'N = ' + fmt(b, 1), blue)}
              </g>
            )
          })}
          {arrow(295, 157, 295, 157 + 17 * f, gold)}
          {txt(320, 169 + 17 * f, 'mg', gold)}
          {txt(295, 316, '青色区域为允许的接触力方向')}
        </>,
        ['单指摩擦余量 ' + fmt(limit - f) + ' N', f > limit ? '将发生滑移' : '满足静力平衡'],
      ]
    }
    case 8: {
      const mean = 308 + 40 * (a / 50 - 1) * b
      return [
        <>
          {plot(6, 100, '横向位移 (cm)', '示范占比 (%)', [], undefined, 0, -6)}
          {line(308 - 40 * b, 267, 308 - 40 * b, 267 - 2.07 * (100 - a), blue, 8)}
          {line(308 + 40 * b, 267, 308 + 40 * b, 267 - 2.07 * a, gold, 8)}
          {line(mean, 52, mean, 267, mint, 2, true)}
          {dot(mean, 267, mint)}
          {txt(226, 26, '向左 ' + (100 - a) + '%', blue)}
          {txt(353, 26, '向右 ' + a + '%', gold)}
          {txt(493, 26, '条件均值', mint)}
        </>,
        ['最优位移 ' + fmt((a / 50 - 1) * b) + ' cm', '平方损失下的条件均值'],
      ]
    }
    case 9:
      return [
        plot(
          20,
          Math.ceil(Math.max(b * 20, errorAfter(a, b, 20)) / 4) * 4,
          '时间步',
          '误差 (mm)',
          [
            ['无纠偏', (x) => b * x, gray],
            ['当前模型', (x) => errorAfter(a, b, x), mint],
          ],
          20,
        ),
        [
          '第 20 步 ' + fmt(errorAfter(a, b, 20)) + ' mm',
          a < 1 ? '有界累积' : a > 1 ? '指数放大' : '线性累积',
        ],
      ]
    case 10:
      return [
        plot(
          20,
          2,
          '奖励延迟（步）',
          '回报',
          [
            ['立即奖励', () => 1, gold],
            ['延迟奖励', (x) => 2 * a ** x, mint],
          ],
          b,
        ),
        ['延迟回报 ' + fmt(2 * a ** b, 3), '即时回报 1.00'],
      ]
    case 11:
      return [
        plot(
          2,
          4,
          '新旧策略概率比 ρ',
          '样本目标',
          [
            ['未剪切', (x) => a * x, gold],
            ['剪切后', (x) => Math.min(x * a, a * Math.max(1 - b, Math.min(1 + b, x))), mint],
          ],
          undefined,
          -4,
        ),
        [
          '剪切区间 [' + fmt(1 - b) + ', ' + fmt(1 + b) + ']',
          a > 0 ? '右侧进入平台' : a < 0 ? '左侧进入平台' : '零优势',
        ],
      ]
    case 12:
      return [
        plot(
          12,
          Math.ceil(3.6 * b) * 4,
          '时间步',
          '位置 (cm)',
          [
            ['真实增益 0.8', (x) => 0.8 * x * b, gold],
            ['模型预测', (x) => a * x * b, mint],
          ],
          12,
        ),
        ['12 步偏差 ' + fmt(12 * b * (a - 0.8)) + ' cm', '初始位置 0 cm'],
      ]
    case 13:
      return [
        plot(
          20,
          12,
          '时间步',
          '位置 (cm)',
          [
            ['目标', () => 12, gold],
            ['滚动控制', (x) => 12 * (1 - (1 - 1 / (a + b)) ** x), mint],
          ],
          1,
        ),
        ['首步位移 ' + fmt(12 / (a + b)) + ' cm', '目标 12 cm'],
      ]
    case 14: {
      const z = b / (2 * Math.sqrt(a))
      return [
        plot(5, 2, '时间 (s)', '关节角 (rad)', [
          ['目标', () => 1, gold],
          ['位置响应', (x) => stepResponse(x, a, b), mint],
        ]),
        ['阻尼比 ζ = ' + fmt(z), z < 1 ? '欠阻尼' : z === 1 ? '临界阻尼' : '过阻尼'],
      ]
    }
    case 15: {
      const force = (x: number) => (a * b * x) / (a + b)
      return [
        plot(
          10,
          Math.ceil(a * 2.5) * 4,
          '指令压入量 (mm)',
          '接触力 (N)',
          [
            ['刚性环境', (x) => a * x, gray],
            ['弹性环境', force, mint],
          ],
          c,
        ),
        ['接触力 ' + fmt(force(c)) + ' N', '环境压缩 ' + fmt(force(c) / b) + ' mm'],
      ]
    }
    case 16: {
      const u = 320 + (400 * a) / b,
        px = 85 + 140 * b,
        py = 163 - 140 * a
      return [
        <>
          {line(50, 163, 543, 163, gray, 1, true)}
          {txt(551, 168, 'Z')}
          {line(141, 118, 141, 208, blue, 4)}
          {line(85, 163, 141, 118, gray, 1, true)}
          {line(85, 163, 141, 208, gray, 1, true)}
          {line(85, 163, px, py, mint, 2)}
          {dot(85, 163, gray, 6)}
          {dot(px, py, mint, 7)}
          {dot(141, 163 - (56 * a) / b, gold)}
          {txt(70, 189, '光心')}
          {txt(141, 233, '像平面', blue)}
          {txt(px + 32, py - 14, 'P', mint)}
          {line(94, 287, 494, 287, gray)}
          {dot(94 + u * 0.625, 287, gold, 7)}
          {txt(94, 312, '0 px')}
          {txt(294, 312, '320 px')}
          {txt(494, 312, '640 px')}
        </>,
        ['像素 u = ' + fmt(u, 1) + ' px', '焦距 400 px'],
      ]
    }
    default: {
      const { model, obs, error } = register(a, b, c)
      return [
        <>
          {line(25, 165, 565, 165, gray, 1, true)}
          {line(295, 15, 295, 315, gray, 1, true)}
          {model.map(([x, y], i) => (
            <g key={i}>
              {line(295 + 36 * x, 165 - 36 * y, 295 + 36 * obs[i][0], 165 - 36 * obs[i][1], gray, 1, true)}
              {dot(295 + 36 * obs[i][0], 165 - 36 * obs[i][1], gold, 8)}
              {dot(295 + 36 * x, 165 - 36 * y, mint, 5)}
            </g>
          ))}
          {txt(83, 35, '模型点', mint)}
          {txt(502, 35, '观测点', gold)}
        </>,
        ['均方根误差 ' + fmt(error, 3) + ' cm', '7 对已知对应点'],
      ]
    }
  }
}
export function Lab({ n }: { n: number }) {
  const [title, params] = experiments[n],
    defaults = params.map((p) => p[5])
  const [values, set] = useState(defaults)
  const [drawing, result] = diagram(n, values)
  const [explain, tex] = calculate(n, values)
  return (
    <section className="lab">
      <div className="labheading">
        <ChartSpline size={19} />
        {title}
        <button className="icon" title="重置参数" onClick={() => set(defaults)}>
          <RotateCcw />
        </button>
      </div>
      <div className="labrow">
        <div className="plot">
          <svg viewBox="0 0 590 330" role="img" aria-label={title}>
            {drawing}
          </svg>
        </div>
        <div className="params">
          {params.map(([label, unit, min, max, step], i) => (
            <label key={label}>
              <span>
                {label}
                <b>
                  {values[i]} {unit}
                </b>
              </span>
              <input
                type="range"
                value={values[i]}
                min={min}
                max={max}
                step={step}
                onChange={(e) => set(values.map((v, j) => (j === i ? +e.target.value : v)))}
              />
            </label>
          ))}
          <output>
            {result[0]}
            <small>{result[1]}</small>
          </output>
        </div>
      </div>
      <details className="calculation" open={n === 3 || n === 4}>
        <summary>代入当前参数计算</summary>
        <div>
          <p>{explain}</p>
          <div
            className="calcmath"
            dangerouslySetInnerHTML={{
              __html: katex.renderToString(tex, { displayMode: true, strict: 'error' }),
            }}
          />
        </div>
      </details>
    </section>
  )
}
