import { study } from '../src/study/index.ts'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
;(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--enable-unsafe-swiftshader'],
  })
  try {
    const p = await b.newPage({ viewport: { width: 1310, height: 860 } })
    p.setDefaultTimeout(25000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url() + r.status())
    })
    const base = process.argv[2] || 'http://localhost:4173/'
    await p.goto(base)
    const btn = (name) => p.getByRole('button', { name, exact: true }),
      title = (name) => p.locator('[title="' + name + '"]')
    await p.locator('.tag').first().waitFor()
    await btn('播放').click()
    await p.waitForFunction(() => Number(document.querySelector('.playbar input').value) > 0)
    await btn('暂停').click()
    await title('下一阶段').click()
    await btn('演示设置').click()
    await p.locator('#height').fill('0.285')
    await p.getByLabel('夹爪坐标系').check()
    await title('关闭设置').click()
    await p.locator('[aria-label="演示时间"]').fill('6.5')
    await p.getByLabel('相机视角').selectOption('俯视图')
    await title('重置演示').click()
    await title('全屏查看').click()
    await p.keyboard.press('Escape')
    await title('收藏本讲').click()
    await btn('标记完成').click()
    await p.reload()
    await title('取消收藏').waitFor()
    await p.keyboard.press('Control+k')
    await p.locator('dialog input').fill('坐标系与')
    await p.keyboard.press('Enter')
    await p.waitForURL('**/lesson/3')
    await btn('数学推导').first().click()
    await p.locator('.reading').evaluate((e) => e.scrollIntoView())
    for (const w of [1310, 390]) {
      await p.setViewportSize({ width: w, height: 844 })
      for (let n = 1; n <= 18; n++) {
        await p.goto(base + '#/lesson/' + n)
        await p.waitForFunction(
          (n) => document.querySelector('.eyebrow b')?.textContent?.includes(String(n).padStart(2, '0')),
          n,
        )
        if (n > 1 && n < 18) {
          if (!(await p.locator('.calcmath').isVisible())) await p.locator('summary').click()
          assert.ok(await p.locator('.calcmath .katex-display').count())
          for (const range of await p.locator('.params input').all()) {
            for (const v of ['min', 'max']) {
              await range.fill(await range.getAttribute(v))
              assert.ok(!/NaN|Infinity/.test(await p.locator('.lab').innerHTML()), 'numeric ' + n)
            }
          }
          await title('重置参数').click()
        }
        await p.locator('.topic-index').waitFor()
        assert.ok((await p.locator('.reading-text h3').count()) >= 2)
        await btn('数学推导').first().click()
        await p.locator('.worked-solution').waitFor()
        assert.ok((await p.locator('.reading-text .equation').count()) >= 3)
        assert.ok(await p.locator('article .katex-display').count())
        assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth), 'overflow ' + w + ' ' + n)
        await p.locator('.tabs').getByText('矩阵实验').click()
        await p.locator('.matrix-area').waitFor()
        for (const range of await p.locator('.dials input').all()) {
          for (const limit of ['min', 'max']) await range.fill(await range.getAttribute(limit))
        }
        assert.ok(!/NaN|Infinity/.test(await p.locator('.matrix-board').innerHTML()))
        const products = p.locator('.product-switch button')
        for (let j = 0; j < (await products.count()); j++) {
          if (j > 0) await products.nth(j).click()
          await p.locator('.e2').last().click()
          assert.equal(await p.locator('.e2[aria-pressed="true"]').count(), 1)
        }
        await btn('还原算例').click()
        assert.ok(
          await p.evaluate(() => document.body.scrollWidth <= innerWidth),
          'matrix overflow ' + w + ' ' + n,
        )
        await btn('随堂练习').first().click()
        await p.getByLabel('计算题答案').fill('999')
        await btn('核对答案').click()
        assert.ok((await p.locator('.challenge [role="status"]').innerText()).includes('参考结果'))
        await p.getByLabel('计算题答案').fill(String(study[n - 1].question[1]))
        await btn('核对答案').click()
        assert.ok((await p.locator('.challenge [role="status"]').innerText()).includes('计算正确'))
        const answers = p.locator('.answer')
        for (let i = 0; i < 3; i++) {
          await answers.nth(i).click()
          if (await p.locator('.right').count()) break
        }
        assert.equal(await p.locator('.right').count(), 1)
      }
      console.log('18 lessons OK at ' + w)
    }
    await p.getByText('课程资料', { exact: true }).first().click()
    await p.locator('.resources').waitFor()
    assert.equal(await p.locator('.resources>a').count(), 24)
    await title('切换浅色模式').click()
    await p.getByText('交互实验', { exact: true }).first().click()
    await p.locator('.lablist').waitFor()
    await title('课程目录').click()
    await p.locator('.sidebar').waitFor()
    assert.deepEqual(errors, [])
    console.log('Progress, search, bookmarks, theme, animation, camera, parameters, quiz and links OK')
  } finally {
    await b.close()
  }
})()
