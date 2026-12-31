import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Group, Vector3 } from 'three'
import katex from 'katex'
import { existsSync } from 'node:fs'
import { lessons, chapters, pdf, files } from '../src/course.ts'
import { origins, sample, pick, place, duration } from '../src/motion.ts'
import { experiments, stepResponse, clearance, register, errorAfter } from '../src/experiments.ts'

test('Every lesson has a matching chapter, interactive scene and valid KaTeX', () => {
  assert.equal(lessons.length, 18)
  lessons.forEach((l, i) => {
    assert.equal(chapters.filter(([, start, end]) => start <= i + 1 && end >= i + 1).length, 1)
    if (i !== 0 && i !== 17) assert.ok(experiments[i + 1])
    for (const expr of [l.formula, ...l.symbols.map(([s]) => s)])
      katex.renderToString(expr, { throwOnError: true, strict: 'error' })
    assert.ok([0, 1, 2].includes(l.quiz[4]))
  })
  for (let i = 0; i < files.length; i++)
    assert.ok(existsSync(decodeURIComponent(pdf(i + 1).split('/main/')[1])))
})

test('Panda forward kinematics recovers the full path and stays within limits', () => {
  const links = origins.map(([x, y, z, rx]) => {
    const joint = new Group()
    joint.position.set(x, y, z)
    joint.rotation.x = rx
    return joint
  })
  for (let i = 1; i < links.length; i++) links[i - 1].add(links[i])
  const limits = [
    [-2.8973, 2.8973],
    [-1.7628, 1.7628],
    [-2.8973, 2.8973],
    [-3.0718, -0.0698],
    [-2.8973, 2.8973],
    [-0.0175, 3.7525],
    [-2.8973, 2.8973],
  ]
  for (const lift of [0.105, 0.205, 0.305]) {
    for (let frame = 0; frame <= 600; frame++) {
      const t = frame / 60
      const { q, tcp, cube, gap } = sample(t, lift)
      q.forEach((angle, i) => {
        assert.ok(angle >= limits[i][0] && angle <= limits[i][1])
        links[i + 1].rotation.z = angle
      })
      const tcpActual = links[7].localToWorld(new Vector3(0, 0, 0.21))
      assert.ok(tcpActual.distanceTo(new Vector3(...tcp)) < 1e-9)
      const z = links[7].getWorldDirection(new Vector3())
      assert.ok(Math.abs(z.z + 1) < 1e-9)
      if (t >= 2.8 && t <= 8.3) {
        assert.deepEqual(cube, tcp)
        assert.equal(gap, 0.035)
      }
    }
    assert.deepEqual(sample(0, lift).cube, pick)
    assert.deepEqual(sample(duration, lift).cube, place)
  }
})

test('Closed-form experiment results including degenerate cases', () => {
  assert.equal(clearance(0.4, 0), -1.4)
  assert.ok(clearance(0.4, 2) > 0)
  assert.equal(errorAfter(1, 1, 10), 10)
  assert.equal(errorAfter(0.5, 1, 10), 1.998046875)
  assert.equal(register(25, 2, 0.5).error, 0)
  for (let d of [2, 10, 18]) {
    assert.equal(stepResponse(0, 25, d), 0)
    assert.ok(Math.abs(stepResponse(12, 25, d) - 1) < 1e-4)
  }
})

import { calculate } from '../src/calculations.ts'
test('Numerical substitutions at initial and boundary values are finite and valid', () => {
  for (const [n, [, p]] of Object.entries(experiments))
    for (const col of [2, 3, 5]) {
      const [, expr] = calculate(
        +n,
        p.map((row) => row[col]),
      )
      assert.doesNotMatch(expr, /NaN|Infinity/)
      katex.renderToString(expr, { strict: 'error', throwOnError: true })
    }
})
