import { useState, memo } from 'react'
import { BookMarked, CheckCircle2, ArrowRight, ChevronRight } from 'lucide-react'
import { blocks } from './reader'
import { study } from './index'
import { pdf, files, mit } from '../course'
import katex from 'katex'

const math = (v: string, displayMode = false) => ({
  __html: katex.renderToString(v, { displayMode, throwOnError: true, strict: 'error' }),
})

export const Reading = memo(function Reading({
  body,
  numbered = false,
}: {
  body: string
  numbered?: boolean
}) {
  let count = 0
  return (
    <div className="reading-text">
      {blocks(body).map(({ kind, value }, i) => {
        if (kind === 'heading')
          return (
            <h3 key={i}>
              {numbered && <span>{String(++count).padStart(2, '0')}</span>}
              {value}
            </h3>
          )
        if (kind === 'formula')
          return <div className="equation" tabIndex={0} key={i} dangerouslySetInnerHTML={math(value, true)} />
        return (
          <p key={i}>
            {value
              .split('$')
              .map((str, j) =>
                j % 2 === 1 ? (
                  <span className="inline-math" key={j} dangerouslySetInnerHTML={math(str)} />
                ) : (
                  str
                ),
              )}
          </p>
        )
      })}
    </div>
  )
})
export function Sources({ n }: { n: number }) {
  return (
    <div className="citations">
      <span>
        <BookMarked size={16} />
        讲义对照
      </span>
      {n === 18 && (
        <a href={mit + 'clutter.html#task'} target="_blank" rel="noreferrer">
          教材 5.7 · 任务层编程
        </a>
      )}
      {study[n - 1].sources.map(([i, pages]) => (
        <a key={i} href={pdf(i)} target="_blank" rel="noreferrer" title={files[i - 1]}>
          {i < 18 ? '第 ' + i + ' 讲' : files[i - 1]} · 第 {pages} 页<ChevronRight size={14} />
        </a>
      ))}
    </div>
  )
}
export function Calculation({ n, review }: { n: number; review: () => void }) {
  const [input, edit] = useState('')
  const [checked, check] = useState(false)
  const [question, answer, tolerance, unit, why] = study[n - 1].question
  const value = Number(input)
  const valid = Number.isFinite(value) && input.trim() !== ''
  const pass = valid && Math.abs(value - answer) <= tolerance + 1e-12
  return (
    <section className="challenge">
      <h2>独立计算</h2>
      <p>{question}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          check(true)
        }}
      >
        <label>
          <input
            required
            type="text"
            aria-label="计算题答案"
            placeholder="输入计算结果"
            value={input}
            onChange={(e) => {
              edit(e.target.value.replaceAll('−', '-'))
              check(false)
            }}
          />
          {unit}
        </label>
        <button type="submit">
          核对答案
          <ArrowRight size={16} />
        </button>
      </form>
      <small>请输入数值，允许绝对误差 ±{tolerance}。</small>
      {checked && (
        <aside role="status">
          <b>
            {pass ? (
              <>
                <CheckCircle2 size={17} />
                计算正确
              </>
            ) : valid ? (
              '再检查一次代入过程'
            ) : (
              '请输入有效数字'
            )}
          </b>
          {valid && (
            <>
              {why}
              <br />
              参考结果为 {answer} {unit}。
            </>
          )}
          {!pass && (
            <button onClick={review}>
              对照矩阵实验 <ArrowRight size={16} />
            </button>
          )}
        </aside>
      )}
    </section>
  )
}
