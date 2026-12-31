import { useState, useEffect, useRef } from 'react'
import {
  Box,
  RotateCcw,
  Pause,
  Play,
  Maximize,
  Minimize,
  SlidersHorizontal,
  ChevronDown,
  Mouse,
  Rotate3D,
  X,
  StepForward,
} from 'lucide-react'
import type { initScene, Settings, View } from './scene'
import { duration, sample, phases, pick, place, path } from './motion'

const format = (s: number) => '0:' + String(Math.floor(s)).padStart(2, '0')
const defaults = { time: 0, lift: 0.205, showPath: true, axes: false, labels: true }
const labels = ['机械臂', '末端执行器', '操作物体', '目标位置']
const help = [
  '七个转动关节协同决定夹爪的位置和朝向。',
  '两指平行夹爪通过接触施力。坐标系原点取在两指间的抓取中心。',
  '边长 70 mm 的方块。这里假设夹紧后无滑动，物体随夹爪刚性移动。',
  '释放时让方块底面回到桌面，中心对准虚线框。',
]
// Oblique projection for devices without WebGL 2, in the same coordinates as the rig.
function schematic(p: number[]) {
  return [90 + 540 * p[0] + 340 * p[1], 225 + 110 * p[0] - 190 * p[1] - 580 * p[2]]
}
export function Viewer({ light }: { light: boolean }) {
  const [s, set] = useState(defaults)
  const [loaded, ready] = useState(false)
  const [failed, fail] = useState(false)
  const [panel, toggle] = useState(false)
  const [focus, expand] = useState(false)
  const [playing, play] = useState(false)
  const [speed, rate] = useState(1)
  const [info, show] = useState<number>()
  const [angle, rotate] = useState<View>('默认视角')
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<ReturnType<typeof initScene> | null>(null)
  const state: Settings = { ...s, light }
  const patch = (v: Partial<typeof s>) => set((old) => ({ ...old, ...v }))
  useEffect(() => {
    let active = true
    import('./scene')
      .then((mod) => {
        if (!active) return
        scene.current = mod.initScene(
          host.current!,
          state,
          () => fail(true),
          () => ready(true),
        )
      })
      .catch(() => {
        if (active) fail(true)
      })
    return () => {
      active = false
      scene.current?.destroy()
    }
  }, [])
  useEffect(() => {
    scene.current?.update(state)
  }, [s, light, loaded])
  useEffect(() => {
    if (!playing) return
    let prev = performance.now(),
      id: number
    let t = s.time === duration ? 0 : s.time
    function frame(now: number) {
      t = Math.min(duration, t + (Math.max(0, now - prev) * speed) / 1000)
      prev = now
      patch({ time: t })
      if (t < duration) id = requestAnimationFrame(frame)
      else play(false)
    }
    id = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(id)
  }, [playing, speed])
  useEffect(() => {
    function close(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        expand(false)
        toggle(false)
        show(undefined)
      }
    }
    document.addEventListener('keydown', close)
    if (focus) document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', close)
      document.body.style.overflow = ''
    }
  }, [focus])
  function changeView(a: View) {
    rotate(a)
    scene.current?.view(a)
  }
  function reset() {
    set(defaults)
    changeView('默认视角')
    play(false)
    rate(1)
    show(undefined)
    toggle(false)
  }
  const { stage, tcp, q, cube } = sample(s.time, s.lift)
  const [tx, ty] = schematic(tcp),
    [cx, cy] = schematic(cube),
    [px, py] = schematic(place)
  return (
    <section className={'viewer' + (focus ? ' focus' : '')} aria-label="抓取与放置交互演示">
      <div className="world">
        <div
          ref={host}
          className="canvas"
          hidden={failed}
          onPointerDown={() => {
            toggle(false)
            show(undefined)
          }}
        >
          {labels.map((l, i) => (
            <button
              data-tag={i}
              className={'tag t' + i}
              key={l}
              hidden={!loaded}
              onClick={() => {
                play(false)
                show(i)
              }}
            >
              {l}
            </button>
          ))}
          <svg className="gizmo" viewBox="-45 -45 90 90" aria-label="世界坐标系">
            {['X', 'Y', 'Z'].map((a, i) => (
              <g key={a} color={['#ff6c72', '#68e5a2', '#60acff'][i]}>
                <line stroke="currentColor" strokeWidth="2" />
                <text
                  fontSize="12"
                  fontWeight="600"
                  fill="currentColor"
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {a}
                </text>
              </g>
            ))}
            <circle r="3" fill="#eee" />
          </svg>
        </div>
        {failed ? (
          <div className="fallback">
            <svg viewBox="0 0 600 325" aria-label="抓取轨迹简图">
              <g stroke="var(--green)" fill="none" strokeWidth="2">
                <polyline
                  points={[pick, ...Array.from({ length: 31 }, (_, i) => path(i / 30, s.lift)), place]
                    .map((p) => schematic(p).join(','))
                    .join(' ')}
                  strokeDasharray="6 5"
                />
                <rect x={px - 27} y={py - 18} width="54" height="36" />
                <rect x={cx - 16} y={cy - 16} width="32" height="32" fill="#ff8c40" stroke="none" />
                <path d={'M' + (tx - 21) + ' ' + ty + 'v-30h42v30'} stroke="var(--body)" strokeWidth="6" />
                <circle cx={tx} cy={ty} r="4" fill="var(--green)" />
              </g>
            </svg>
            <span>二维轨迹简图 · 抓取中心高度 {(tcp[2] * 100).toFixed(1)} cm</span>
          </div>
        ) : (
          !loaded && <div className="loading">正在加载机械臂…</div>
        )}
        <div className="world-top">
          <div className="scene-title">
            <Box size={17} />
            抓取与放置<span>Pick &amp; Place</span>
          </div>
          <div className="tools">
            {!failed && (
              <label className="viewMenu">
                <Rotate3D size={16} />
                <span>{angle}</span>
                <ChevronDown size={14} />
                <select
                  aria-label="相机视角"
                  value={angle}
                  onChange={(e) => changeView(e.target.value as View)}
                >
                  {['默认视角', '正视图', '俯视图', '侧视图'].map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
              </label>
            )}
            <button className="icon" title="重置演示" onClick={reset}>
              <RotateCcw />
            </button>
            <button className="icon" title={focus ? '退出全屏' : '全屏查看'} onClick={() => expand(!focus)}>
              {focus ? <Minimize /> : <Maximize />}
            </button>
          </div>
        </div>
        {!failed && (
          <div className="hint">
            <Mouse size={14} />
            拖动旋转<span>·</span>滚轮缩放
          </div>
        )}
        {panel && (
          <div className="floatPanel">
            <strong>
              演示设置
              <button className="icon" title="关闭设置" onClick={() => toggle(false)}>
                <X />
              </button>
            </strong>
            {!failed &&
              (
                [
                  ['labels', '部件标注'],
                  ['showPath', '运动轨迹'],
                  ['axes', '夹爪坐标系'],
                ] as const
              ).map(([k, v]) => (
                <label className={k} key={k}>
                  {v}
                  <input type="checkbox" checked={s[k]} onChange={() => patch({ [k]: !s[k] })} />
                </label>
              ))}
            <label htmlFor="height">
              搬运起始高度<b>{(s.lift * 100).toFixed(1)} cm</b>
            </label>
            <input
              id="height"
              type="range"
              min={0.105}
              max={0.305}
              step={0.005}
              value={s.lift}
              onChange={(e) => patch({ lift: +e.target.value })}
            />
            <small>抓取中心 (x, y, z) · m</small>
            <code>{tcp.map((x) => x.toFixed(3)).join('  ')}</code>
            <small>关节角 q₁ … q₇ · °</small>
            <code>{q.map((x) => Math.round((x * 180) / Math.PI)).join('  ')}</code>
          </div>
        )}
        {info !== undefined && (
          <div className="floatPanel callout">
            <strong>
              {labels[info]}
              <button className="icon" title="关闭说明" onClick={() => show(undefined)}>
                <X />
              </button>
            </strong>
            {help[info]}
          </div>
        )}
      </div>
      <div className="playbar">
        <button
          className="play"
          aria-label={playing ? '暂停' : '播放'}
          disabled={!loaded && !failed}
          onClick={() => {
            play(!playing)
            show(undefined)
          }}
        >
          {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        </button>
        <button
          className="icon step"
          title="下一阶段"
          onClick={() => {
            play(false)
            patch({ time: [2, 2.8, 4.3, 7, 8.3, 9, 10, 0][s.time === 10 ? 7 : stage] })
          }}
        >
          <StepForward size={17} />
        </button>
        <span className="clock">
          {format(s.time)} <i>/</i> {format(duration)}
        </span>
        <input
          type="range"
          min={0}
          max={duration}
          step=".01"
          aria-label="演示时间"
          value={s.time}
          style={{ background: 'linear-gradient(to right,var(--green) ' + s.time * 10 + '%,var(--track) 0)' }}
          onChange={(e) => {
            play(false)
            patch({ time: +e.target.value })
          }}
        />
        {s.time > 0 && <span className="phase">{s.time === duration ? '已完成' : phases[stage]}</span>}
        <label className="speed">
          {speed}× <ChevronDown size={14} />
          <select value={speed} aria-label="播放速度" onChange={(e) => rate(+e.target.value)}>
            {[0.25, 0.5, 1, 1.5, 2].map((n) => (
              <option key={n} value={n}>
                {n}×
              </option>
            ))}
          </select>
        </label>
        <button
          className={'settings' + (panel ? ' selected' : '')}
          onClick={() => {
            toggle(!panel)
            show(undefined)
          }}
          aria-label="演示设置"
        >
          <SlidersHorizontal size={16} />
          <span>参数设置</span>
        </button>
      </div>
    </section>
  )
}
