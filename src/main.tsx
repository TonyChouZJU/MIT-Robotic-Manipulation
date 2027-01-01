import { useState, useEffect, useRef, useLayoutEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Grid3X3,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  BookOpenText,
  Check,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  ClipboardCheck,
  FileText,
  FlaskConical,
  Library,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
  X,
  Sigma,
  Target,
  Lightbulb,
  GraduationCap,
} from 'lucide-react'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import '@fontsource-variable/inter/index.css'
import './style.css'
import './study/learning.css'
import { Board } from './study/Board'
import { study } from './study/index'
import { boards } from './study/models'
import { Reading, Sources, Calculation } from './study/Reading'
import { Viewer } from './Viewer'
import { Lab } from './Lab'
import { experiments } from './experiments'
import { chapters, course, lessons, mit, numberOf, pdf, repo, files } from './course'

function read<T>(key: string, initial: T): T {
  try {
    return JSON.parse(localStorage.getItem('rm-' + key) ?? 'null') ?? initial
  } catch {
    return initial
  }
}
function stored<T>(key: string, initial: T) {
  const [value, set] = useState<T>(() => read(key, initial))
  useEffect(() => {
    try {
      localStorage.setItem('rm-' + key, JSON.stringify(value))
    } catch {}
  }, [key, value])
  return [value, set] as const
}
const toggle = (list: number[], n: number) => (list.includes(n) ? list.filter((v) => v !== n) : [...list, n])
const fmt = (v: string, displayMode = false) => ({
  __html: katex.renderToString(v, { displayMode, throwOnError: true, strict: 'error' }),
})
const link = (n: number) => '#/lesson/' + n
const pages = [
  ['lesson', '课程学习', BookOpen],
  ['labs', '交互实验', FlaskConical],
  ['library', '课程资料', Library],
] as const
const tabs = [
  ['核心讲解', BookOpenText],
  ['数学推导', Sigma],
  ['矩阵实验', Grid3X3],
  ['随堂练习', ClipboardCheck],
] as const

const segments = ['guide', 'math', 'matrix', 'quiz']
function Content({ n, part, complete }: { n: number; part?: string; complete: () => void }) {
  const tab = Math.max(0, segments.indexOf(part ?? ''))
  const [answer, choose] = useState<number>()
  const lesson = lessons[n - 1],
    chapter = study[n - 1],
    q = lesson.quiz
  const section = useRef<HTMLElement>(null)
  const jumpTo = (selector: string) =>
    section.current?.querySelector(selector)?.scrollIntoView({ block: 'start' })
  const switchTab = (i: number) => {
    const url = link(n) + '/' + segments[i]
    if (location.hash === url) section.current?.scrollIntoView()
    else location.hash = url
  }
  useLayoutEffect(() => {
    if (part) section.current?.scrollIntoView()
  }, [part])
  return (
    <section className="reading" ref={section}>
      <div className="tabs">
        {tabs.map(([label, Icon], i) => (
          <button
            key={label}
            aria-pressed={tab === i}
            className={tab === i ? 'active' : ''}
            onClick={() => switchTab(i)}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </div>
      <article>
        {tab < 2 && <Sources n={n} />}
        {tab === 0 ? (
          <>
            <h2>{n === 1 ? '什么是机器人操作？' : lesson.title}</h2>
            <p>{lesson.intro}</p>
            {n === 1 && (
              <div className="pipeline">
                {['感知', '规划', '控制', '执行'].map((v, i) => (
                  <div key={v}>
                    <b>{v}</b>
                    <small>{['估计物体位姿', '生成抓取轨迹', '计算关节指令', '动作与反馈'][i]}</small>
                  </div>
                ))}
              </div>
            )}
            <h2>{lesson.heading}</h2>
            {lesson.explanation.split('\n').map((p) => (
              <p key={p}>{p}</p>
            ))}
            <div className="topic-index">
              <span>本讲精读</span>
              <strong>{chapter.title}</strong>
              <button onClick={() => switchTab(1)}>
                查看推导
                <ArrowRight size={15} />
              </button>
            </div>
            <Reading body={chapter.core} numbered />
            <aside>
              <b>
                <Lightbulb size={18} />
                动手验证
              </b>
              {lesson.tryIt}
            </aside>
            <div className="links">
              {n < 18 && (
                <a href={pdf(n)} target="_blank" rel="noreferrer">
                  <FileText size={17} />
                  本讲课件
                  <ArrowUpRight size={14} />
                </a>
              )}
              {n >= 8 && n <= 13 && (
                <a href={pdf(n <= 9 ? 18 : 19)} target="_blank" rel="noreferrer">
                  <FileText size={17} />
                  专题讲义
                  <ArrowUpRight size={14} />
                </a>
              )}
              <a href={mit + lesson.book.replace(/(#|$)/, '.html$1')} target="_blank" rel="noreferrer">
                <BookOpen size={17} />
                MIT 在线教材
                <ArrowUpRight size={14} />
              </a>
            </div>
          </>
        ) : tab === 1 ? (
          <>
            <div className="proof-nav" aria-label="推导导航">
              <span>{chapter.title}</span>
              <button onClick={() => jumpTo('dl')}>符号表</button>
              <button onClick={() => jumpTo('.reading-text h3')}>分步推导</button>
              <button onClick={() => jumpTo('.worked-solution')}>数值算例</button>
            </div>
            <h2>{lesson.mathTitle}</h2>
            <div className="formula" dangerouslySetInnerHTML={fmt(lesson.formula, true)} />
            <h3>符号与单位</h3>
            <dl>
              {lesson.symbols.map(([name, def]) => (
                <div key={name}>
                  <dt dangerouslySetInnerHTML={fmt(name)} />
                  <dd>{def}</dd>
                </div>
              ))}
            </dl>
            <h3>公式解读</h3>
            <p>{lesson.reasoning}</p>
            <h2>{chapter.title}</h2>
            <Reading body={chapter.proof} numbered />
            <aside className="worked-solution">
              <Reading body={chapter.example} />
              <button onClick={() => switchTab(2)}>
                在矩阵实验中复算
                <ArrowRight size={16} />
              </button>
            </aside>
            <aside>
              <b>
                <Sigma size={18} />
                补充算例
              </b>
              {lesson.worked}
            </aside>
          </>
        ) : tab === 2 ? (
          <>
            <Board n={n} back={() => switchTab(1)} />
            <Reading body={chapter.example} />
            <Sources n={n} />
          </>
        ) : (
          <>
            <h2>检验理解</h2>
            <p>{q[0]}</p>
            {[1, 2, 3].map((a, i) => (
              <button
                className={'answer ' + (answer === i ? (i === q[4] ? 'right' : 'wrong') : '')}
                key={i}
                onClick={() => choose(i)}
              >
                <span>{'ABC'[i]}</span>
                {q[a]}
              </button>
            ))}
            {answer !== undefined && (
              <aside>
                <b>
                  <Target size={18} />
                  {answer === q[4] ? '回答正确' : '再想一想'}
                </b>
                {answer === q[4] ? q[5] : lesson.tryIt}
              </aside>
            )}
            <Calculation n={n} review={() => switchTab(2)} />
          </>
        )}
        <div className="foot">
          {n > 1 && (
            <a href={link(n - 1)}>
              <ArrowLeft size={17} />
              上一讲
            </a>
          )}
          {tab < 3 ? (
            <button onClick={() => switchTab(tab + 1)}>
              {tabs[tab + 1][0]}
              <ArrowRight size={17} />
            </button>
          ) : (
            <button
              onClick={() => {
                complete()
                if (n < lessons.length) location.hash = link(n + 1)
                else location.hash = '#/library'
              }}
            >
              完成本讲{n < lessons.length ? '并继续' : ''}
              <Check size={17} />
            </button>
          )}
        </div>
      </article>
    </section>
  )
}
function Resources({ labs, saved }: { labs: boolean; saved: number[] }) {
  const [matrices, setMatrices] = useState(false)
  return (
    <div className="resources">
      <div className="eyebrow">
        MIT 6.4210 / 6.4212 <ChevronRight size={14} /> Fall 2026
      </div>
      <h1>{labs ? '交互实验' : '课程资料'}</h1>
      {labs ? (
        <div className="lablist">
          <div className="product-switch">
            <button aria-pressed={!matrices} onClick={() => setMatrices(false)}>
              概念与仿真
            </button>
            <button aria-pressed={matrices} onClick={() => setMatrices(true)}>
              矩阵实验
            </button>
          </div>
          {lessons.map((l, i) => (
            <a key={i} href={link(i + 1) + (matrices ? '/matrix' : '')}>
              <span>{numberOf(i + 1)}</span>
              <div>
                <b>
                  {matrices
                    ? boards[i + 1][0]
                    : (experiments[i + 1]?.[0] ?? (i === 0 ? '抓取与放置 · 3D' : '抓取状态与约束 · 3D'))}
                </b>
                <p>{matrices ? study[i].guide : l.tryIt}</p>
              </div>
              <ArrowRight />
            </a>
          ))}
        </div>
      ) : (
        <>
          <h2>我的收藏</h2>
          {!saved.length && <p>点击课程标题旁的书签，即可在这里复习。</p>}
          {saved.map((n) => (
            <a key={n} href={link(n)}>
              <Bookmark />
              {numberOf(n)} · {lessons[n - 1].title}
              <ChevronRight />
            </a>
          ))}
          <h2>课程与教材</h2>
          {[
            [course, 'MIT Robotic Manipulation · Fall 2026'],
            [course + 'schedule.html', '官方日程与阅读材料'],
            [mit, 'Robotic Manipulation 在线教材'],
            ['https://drake.mit.edu/', 'Drake 仿真工具与文档'],
          ].map(([url, t]) => (
            <a key={t} href={url} target="_blank" rel="noreferrer">
              <GraduationCap />
              {t}
              <ArrowUpRight />
            </a>
          ))}
          <h2>课件与专题讲义</h2>
          {files.map((f, i) => (
            <a href={pdf(i + 1)} key={f} target="_blank" rel="noreferrer">
              <FileText />
              {i < 17 ? numberOf(i + 1) + ' · ' : ''}
              {f}
              <ArrowUpRight />
            </a>
          ))}
          <p>
            本项目为独立中文学习笔记，参考 MIT 6.4210 / 6.4212 秋季课程及 Russ Tedrake
            的在线教材。三维演示采用{' '}
            <a href="./model/NOTICE.txt" target="_blank" rel="noreferrer">
              MuJoCo Menagerie 的 Franka Panda 模型
            </a>
            。
          </p>
        </>
      )}
    </div>
  )
}
function App() {
  const [hash, navigate] = useState(location.hash)
  const [done, mark] = stored<number[]>('done', [])
  const [saved, save] = stored<number[]>('saved', [])
  const [light, theme] = stored('light', false)
  const [last, setLast] = stored('last', 1)
  const [search, find] = useState(false)
  const [query, type] = useState('')
  const [collapsed, fold] = useState(false)
  const [mobile, drawer] = useState(false)
  const [, route, num, part] = hash.split('/')
  const page = route === 'labs' || route === 'library' ? route : 'lesson'
  const n = lessons[Number(num) - 1] ? Number(num) : page === 'lesson' ? 1 : lessons[last - 1] ? last : 1
  const lesson = lessons[n - 1]
  const ci = chapters.findIndex(([, a, b]) => n >= a && n <= b)
  const [open, unfold] = useState([...new Set([0, 1, 2, ci])])
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    function change() {
      navigate(location.hash)
      drawer(false)
      find(false)
      if (!location.hash.split('/')[3]) window.scrollTo(0, 0)
    }
    function key(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        find(true)
      }
      if (e.key === 'Escape') {
        drawer(false)
        find(false)
      }
    }
    window.addEventListener('hashchange', change)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('hashchange', change)
      window.removeEventListener('keydown', key)
    }
  }, [])
  useEffect(() => {
    if (search) {
      dialog.current?.showModal()
      type('')
    } else dialog.current?.close()
  }, [search])
  useEffect(() => {
    if (page === 'lesson') {
      setLast(n)
      unfold((old) => (old.includes(ci) ? old : [...old, ci]))
    }
    document.title =
      (page === 'lesson' ? lesson.title : page === 'labs' ? '交互实验' : '课程资料') +
      ' · Robotic Manipulation'
    const id = requestAnimationFrame(() =>
      document.querySelector('.item.current')?.scrollIntoView({ block: 'nearest' }),
    )
    return () => cancelAnimationFrame(id)
  }, [page, n])
  const key = query.trim().toLowerCase()
  const hits = lessons.flatMap((lesson, i) => {
    const n = i + 1
    const chapter = study[i]
    const groups = [
      [
        numberOf(n) + lesson.title + lesson.en + lesson.intro + lesson.heading + lesson.explanation,
        '',
        lesson.en,
      ],
      [chapter.core, '/guide', '讲义精读'],
      [
        lesson.mathTitle + lesson.reasoning + chapter.title + chapter.proof + chapter.example,
        '/math',
        chapter.title,
      ],
      [boards[n][0] + chapter.guide, '/matrix', '矩阵实验 · ' + boards[n][0]],
    ]
    const found = groups.find((group) => group[0].toLowerCase().includes(key))
    return found ? [{ n, title: lesson.title, en: found[2], url: link(n) + found[1] }] : []
  })
  return (
    <div
      className={
        'app' + (light ? ' light' : '') + (collapsed ? ' collapsed' : '') + (mobile ? ' mobile' : '')
      }
    >
      <header>
        <button className="icon hamburger" title="课程目录" onClick={() => drawer(!mobile)}>
          <Menu />
        </button>
        <a className="brand" href={link(1)}>
          <img width="35" height="35" src="./arm.svg" alt="" />
          Robotic Manipulation
        </a>
        <nav>
          {pages.map(([url, name, Icon]) => (
            <a
              key={url}
              href={url === 'lesson' ? link(last) : '#/' + url}
              className={page === url ? 'active' : ''}
            >
              <Icon size={18} />
              {name}
            </a>
          ))}
        </nav>
        <div className="actions">
          <button className="search" onClick={() => find(true)} aria-label="搜索课程">
            <Search size={17} />
            <span>搜索课程</span>
            <kbd>⌘ K</kbd>
          </button>
          <a className="icon github" href={repo} target="_blank" rel="noreferrer" title="GitHub 仓库">
            <svg viewBox="0 0 24 24" fill="currentColor" width="21">
              <path d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.1.79-.25.79-.56v-2.16c-3.22.7-3.9-1.36-3.9-1.36-.53-1.34-1.29-1.7-1.29-1.7-1.05-.73.08-.71.08-.71 1.17.08 1.78 1.2 1.78 1.2 1.04 1.77 2.72 1.26 3.39.97.1-.75.4-1.26.74-1.55-2.57-.29-5.28-1.29-5.28-5.73 0-1.27.45-2.3 1.2-3.11-.12-.3-.52-1.48.11-3.07 0 0 .98-.31 3.19 1.19a11 11 0 0 1 5.8 0c2.22-1.5 3.19-1.19 3.19-1.19.64 1.59.24 2.77.12 3.07.74.81 1.19 1.84 1.19 3.11 0 4.46-2.72 5.43-5.3 5.72.42.36.79 1.06.79 2.14v3.18c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z" />
            </svg>
          </a>
          <button
            className="icon"
            title={light ? '切换深色模式' : '切换浅色模式'}
            onClick={() => theme(!light)}
          >
            {light ? <Moon /> : <Sun />}
          </button>
        </div>
      </header>
      {mobile && <div className="shade" onClick={() => drawer(false)} />}
      <div className="sidebar">
        <div className="sideTitle">
          <b>课程目录</b>
          <button
            className="icon"
            title="收起目录"
            onClick={() => {
              fold(true)
              drawer(false)
            }}
          >
            <PanelLeftClose />
          </button>
        </div>
        <div className="syllabus">
          {chapters.map(([label, start, end], i) => (
            <div className="chapter" key={label}>
              <button
                className={'chapterName' + (ci === i && page === 'lesson' ? ' here' : '')}
                aria-expanded={open.includes(i)}
                onClick={() => unfold(toggle(open, i))}
              >
                <span>{numberOf(i + 1)}</span>
                {label}
                {open.includes(i) ? <ChevronDown /> : <ChevronRight />}
              </button>
              {open.includes(i) && (
                <div className="group">
                  {lessons.slice(start - 1, end).map((l, j) => (
                    <a
                      href={link(start + j)}
                      key={l.title}
                      onClick={() => drawer(false)}
                      className={'item' + (page === 'lesson' && n === start + j ? ' current' : '')}
                    >
                      {done.includes(start + j) ? <CircleCheck size={15} /> : <i />}
                      {l.title}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="progress">
          <div>
            学习进度{' '}
            <span>
              <b>{done.length}</b> / {lessons.length} 讲
            </span>
          </div>
          <div className="track">
            <div style={{ width: (done.length / lessons.length) * 100 + '%' }} />
          </div>
        </div>
      </div>
      <main>
        {collapsed && (
          <button className="icon restore" title="展开目录" onClick={() => fold(false)}>
            <PanelLeftOpen />
          </button>
        )}
        {page === 'lesson' ? (
          <div className="page" key={n}>
            <div className="eyebrow">
              <span>MIT 6.4210</span>
              <ChevronRight />
              {chapters[ci][0]}
              <ChevronRight />
              <b>第 {numberOf(n)} 讲</b>
            </div>
            <div className="heading">
              <h1>{lesson.title}</h1>
              <div>
                <button
                  className={'icon bookmark' + (saved.includes(n) ? ' selected' : '')}
                  aria-pressed={saved.includes(n)}
                  title={saved.includes(n) ? '取消收藏' : '收藏本讲'}
                  onClick={() => save(toggle(saved, n))}
                >
                  <Bookmark fill={saved.includes(n) ? 'currentColor' : 'none'} />
                </button>
                <button
                  aria-pressed={done.includes(n)}
                  title={done.includes(n) ? '取消完成标记' : '标记完成'}
                  className={'done' + (done.includes(n) ? ' selected' : '')}
                  onClick={() => mark(toggle(done, n))}
                >
                  <CircleCheck size={17} />
                  {done.includes(n) ? '已完成' : '标记完成'}
                </button>
              </div>
            </div>
            <div className="chapter-sub">
              <div className="sub">{lesson.en}</div>
              <a href={link(n) + '/matrix'} className="jump">
                <Grid3X3 size={15} />
                矩阵实验
                <ArrowRight size={14} />
              </a>
            </div>
            {n === 1 || n === 18 ? <Viewer light={light} /> : <Lab n={n} />}
            <Content n={n} part={part} complete={() => mark([...new Set([...done, n])])} />
          </div>
        ) : (
          <Resources labs={page === 'labs'} saved={saved} />
        )}
      </main>
      <dialog
        ref={dialog}
        onCancel={() => find(false)}
        onClick={(e) => {
          if (e.target === dialog.current) find(false)
        }}
      >
        <div className="searchline">
          <Search />
          <input
            aria-label="搜索关键词"
            autoFocus
            placeholder="搜索课程、知识点或英文术语"
            value={query}
            onChange={(e) => type(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && hits.length) {
                location.hash = hits[0].url
                find(false)
              }
            }}
          />
          <button className="icon" title="关闭" onClick={() => find(false)}>
            <X />
          </button>
        </div>
        <div className="hits">
          {hits.length ? (
            hits.map((l) => (
              <a
                href={l.url}
                key={l.n}
                onClick={() => {
                  find(false)
                  drawer(false)
                }}
              >
                <span>{numberOf(l.n)}</span>
                <div>
                  {l.title}
                  <small>{l.en}</small>
                </div>
                <ArrowRight />
              </a>
            ))
          ) : (
            <p>没有找到相关内容，试试“抓取”或“控制”。</p>
          )}
        </div>
      </dialog>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
