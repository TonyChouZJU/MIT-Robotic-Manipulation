import { test } from 'node:test'
import assert from 'node:assert/strict'
import katex from 'katex'
import { study } from '../src/study/index.ts'
import { blocks } from '../src/study/reader.ts'
import { boards, compute, defaults, format, response, times, tr } from '../src/study/models.ts'
import { stepResponse } from '../src/experiments.ts'

function near(actual, expected, tolerance = 1e-5) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} vs ${expected}`)
}
test('Reading and proof sections have verifiable page references and strict formulas', () => {
  const lengths = [60, 57, 24, 32, 38, 119, 74, 39, 25, 33, 30, 18, 29, 59, 54, 45, 76, 24, 51]
  assert.equal(study.length, 18)
  for (const [i, record] of study.entries()) {
    if (i < 17) assert.equal(record.sources[0][0], i + 1)
    for (const [id, range] of record.sources) {
      for (const part of range.split('、')) {
        const [a, b = a] = part.split('–').map(Number)
        assert.ok(a > 0 && b >= a && b <= lengths[id - 1])
      }
    }
    for (const text of [record.core, record.proof, record.example]) {
      const sections = blocks(text)
      if (text === record.proof) assert.ok(sections.filter((l) => l.kind === 'heading').length >= 3)
      for (const { kind, value } of sections) {
        const tokens = value.split('$')
        assert.equal(tokens.length % 2, 1)
        for (const expression of kind === 'formula' ? [value] : tokens.filter((_, k) => k % 2)) {
          katex.renderToString(expression, {
            displayMode: kind === 'formula',
            strict: 'error',
            throwOnError: true,
          })
        }
      }
    }
  }
})
test('Independent numeric checks for every worked example and quiz', () => {
  const sampleValues = [
    [-3.92],
    [75, 72, 3],
    [2, 2, 2],
    [-0.56, 0.2, 0.8],
    [12, 68 / 2.25, 20.50715],
    [2, 2, Math.sqrt(12 - 32 / Math.sqrt(10)) - 1.4],
    [2.057, 0.095, 0.07848],
    [88.079708, 1.523188, 2.546377],
    [1, 0.5],
    [10 / 3, 5, 1.712],
    [0.2, 0],
    [Math.log(2) + 0.1, -0.2],
    [1.5, 1, 3.5],
    [2 / Math.E, -5 / Math.E, 1],
    [1.4, -0.6, 0.58],
    [340, 2, 40 / 21],
    [90, 3, 1, 0],
    [138, -93],
  ]
  const quiz = [
    -4 + 0.5 * 16 * 0.2 ** 2,
    30 * 0.9 + 70 * 0.4,
    4,
    -0.8 * 0.3,
    72 / 2.25,
    3 ** 2 + 1,
    0.75 * 0.8 * 9.81,
    0.75 * 2 - 0.25 * 2,
    0.8,
    2 / 3,
    0.48 - 0.5,
    0.3 * (0.9 - 2 / 3),
    0.2 + 0.5 - 0.3,
    2 / Math.E,
    -0.3 * 4 + 0.4 * 5,
    (400 * 0.12) / 30,
    3,
    370 - 240 - 115,
  ]
  sampleValues.forEach((expectations, index) => {
    const n = index + 1
    const model = compute(n, defaults(n))
    expectations.forEach((v, i) => near(model.stats[i][1], v))
    near(study[index].question[1], quiz[index], 1e-6)
  })
  near(compute(13, defaults(13)).products[0].product[0][0], 0.68942272)
})
test('All combinations of bounds and defaults give finite plots, dot products and output values', () => {
  for (const [key, [, params]] of Object.entries(boards)) {
    const values = params.reduce(
      (rows, p) => rows.flatMap((row) => [p[2], p[3], p[5]].map((v) => [...row, v])),
      [[]],
    )
    for (const v of values) {
      const m = compute(+key, v)
      for (const [, x] of m.stats) assert.ok(Number.isFinite(Number(format(x))))
      for (const { pts } of m.series) for (const [x, y] of pts) assert.ok([x, y].every(Number.isFinite))
      for (const { left, right, product } of m.products) {
        assert.equal(left[0].length, right.length)
        for (const [i, row] of product.entries())
          for (const [j, value] of row.entries()) {
            let sum = 0
            for (let k = 0; k < right.length; k++) sum += left[i][k] * right[k][j]
            near(value, sum)
          }
      }
    }
  }
})
test('Kinematics, planning and control invariants', () => {
  for (const angle of [-160, -90, -5, 0, 45, 90, 175]) {
    const R = compute(3, [angle, angle / 2, 1])
      .products[0].product.slice(0, 3)
      .map((row) => row.slice(0, 3))
    times(R, tr(R)).forEach((row, i) => row.forEach((x, j) => near(x, +(i === j))))
    const fit = compute(17, [angle, 0, 0]).stats
    near(fit[0][1], angle)
    near(fit[3][1], 0)
    const [goal, back] = compute(18, [angle, 127, 250]).products
    back.product.forEach((row, i) => row.forEach((x, j) => near(x, goal.left[i][j])))
  }
  for (const d of [0, 2, 10, 18])
    for (const t of [0.1, 0.4, 1, 3.25]) {
      near(1 - response(25, d, t)[0][0], stepResponse(t, 25, d), 1e-10)
      const half = response(25, d, t / 2)
      near(times(half, half)[1][0], response(25, d, t)[1][0], 1e-10)
    }
  for (const b of [0, 8, 20, 30, 60]) {
    const [, bounded, clipped] = compute(5, [0.5, b, 60]).products
    function loss(m) {
      const [[x], [y]] = m.right,
        [[a], [c]] = m.product
      return (a - 60) ** 2 + (c - 20) ** 2 + 0.25 * (x * x + y * y)
    }
    assert.ok(loss(bounded) <= loss(clipped) + 1e-8)
  }
})
