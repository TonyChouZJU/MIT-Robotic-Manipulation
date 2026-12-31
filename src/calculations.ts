import { rad, errorAfter, register, clearance } from './experiments.ts'

const tex = String.raw
function num(n: number) {
  return (+n.toFixed(4)).toString()
}
function matrix(...rows: number[][]) {
  return '\\begin{bmatrix}' + rows.map((row) => row.map(num).join('&')).join('\\\\') + '\\end{bmatrix}'
}
// Re-evaluate from unrounded parameters. Rounding happens only in the displayed TeX.
export function calculate(n: number, [a, b, c]: number[]): [string, string] {
  const ca = Math.cos(rad(a)),
    sa = Math.sin(rad(a))
  switch (n) {
    case 2:
      return [
        '对照图中的竖线，计算指定步数下的联合成功概率。',
        tex`p^H=(${a}/100)^{${b}} \approx ${num((a / 100) ** b * 100)}\%`,
      ]
    case 3:
      return [
        '只在 xy 平面内运动。局部点为 (1, 0) m，第三行是齐次坐标，输出的前两项以 m 计。',
        tex`{}^AT_B \begin{bmatrix}1\\0\\1\end{bmatrix}\approx ${matrix([ca, -sa, b], [sa, ca, c], [0, 0, 1])}\begin{bmatrix}1\\0\\1\end{bmatrix}\approx ${matrix([b + ca], [c + sa], [1])}`,
      ]
    case 4: {
      const u = 0.8 * Math.cos(rad(a + b)),
        v = 0.8 * Math.sin(rad(a + b))
      return [
        '两段长度依次为 1 m 与 0.8 m。末端位置用 m 表示，雅可比的每列给出对应关节转动 1 rad 时的一阶位置变化率。',
        tex`p\approx ${matrix([ca + u], [sa + v])},\quad J\approx ${matrix([-sa - v, -v], [ca + u, u])},\quad \det J\approx ${num(0.8 * Math.sin(rad(b)))}`,
      ]
    }
    case 5:
      return [
        '取误差 e = 0.02 m。σ 是此方向上关节增量到末端位移的局部比例，单位为 m/rad。',
        tex`\Delta q=\frac{\sigma e}{\sigma^2+\lambda^2}=\frac{${a}\cdot0.02}{${a}^2+${b}^2}\approx ${num((0.02 * a) / (a * a + b * b))}\,\mathrm{rad}`,
      ]
    case 6:
      return [
        '障碍圆心为原点，半径 1 m，端点在 (±4, 0) m。用三角形面积求圆心到斜边的高，再减去膨胀半径。',
        tex`d_{\min}=\frac{4\cdot ${b}}{\sqrt{4^2+${b}^2}}-(1+${a})\approx ${num(clearance(a, b))}\,\mathrm{m}`,
      ]
    case 7:
      return [
        '法向力按每个夹指计算。余量为负表示所需摩擦力超出了静摩擦上限。',
        tex`\mu N-\frac{mg}{2}=${a}\cdot ${b}-\frac{${c}\cdot9.81}{2}\approx ${num(a * b - (c * 9.81) / 2)}\,\mathrm{N}`,
      ]
    case 8:
      return [
        '青色虚线为平方损失最小的预测动作。正值向右，负值向左。',
        tex`b^*=(2p-1)a=(2\cdot ${a / 100}-1)\cdot ${b}\approx ${num((a / 50 - 1) * b)}\,\mathrm{cm}`,
      ]
    case 9:
      return [
        '取 20 步并展开误差递推。系数等于 1 时直接得到 20 倍单步偏差。',
        tex`e_{20}=${b}\sum_{i=0}^{19}${a}^{i}\approx ${num(errorAfter(a, b, 20))}\,\mathrm{mm}`,
      ]
    case 10:
      return [
        '只有延迟结束时获得一次奖励，此前各步奖励取零。起点为第 0 步。',
        tex`G_0=2\gamma^{${b}}=2\cdot ${a}^{${b}}\approx ${num(2 * a ** b)}`,
      ]
    case 11:
      return [
        '用概率比 1.5 作比较，取两项中更小的一项。注意负优势如何改变比较结果。',
        tex`L=\min\{1.5\cdot(${a}),\,${num(1 + b)}\cdot(${a})\}=${num(Math.min(1.5 * a, (1 + b) * a))}`,
      ]
    case 12:
      return [
        '每步输入相同，真实增益为 0.8。模型预测位置减去真实位置得到有符号偏差。',
        tex`\hat x_{12}-x_{12}=12\cdot(${a}-0.8)\cdot ${b}\approx ${num(12 * (a - 0.8) * b)}\,\mathrm{cm}`,
      ]
    case 13:
      return [
        '初始位置为零，目标为 12 cm。下一个周期将从实际位置重新计算。',
        tex`u^*=\frac{12-0}{${a}+${b}}\approx ${num(12 / (a + b))}\,\mathrm{cm}`,
      ]
    case 14:
      return [
        '转动惯量固定为 1 kg·m²。令阻尼比为 1，可解出临界微分增益。',
        tex`\zeta=\frac{${b}}{2\sqrt{1\cdot ${a}}}\approx ${num(b / (2 * Math.sqrt(a)))},\quad K_{d,\mathrm{crit}}\approx ${num(2 * Math.sqrt(a))}\,\mathrm{N\,m\,s/rad}`,
      ]
    case 15:
      return [
        '先求两弹簧串联刚度，再乘以指令压入量。',
        tex`F=\frac{${a}\cdot ${b}}{${a}+${b}}\cdot ${c}\approx ${num((a * b * c) / (a + b))}\,\mathrm{N}`,
      ]
    case 16:
      return [
        '取内参矩阵的第一行，再除以深度 Z。主点的横向坐标固定在 320 px。',
        tex`u=c_x+f_x\frac XZ=320+400\cdot\frac{${a}}{${b}}\approx ${num(320 + (400 * a) / b)}\,\mathrm{px}`,
      ]
    default:
      return [
        '模型与观测都在 xy 平面中。将此刚体变换应用到所有模型点，再取匹配误差的均方根。平移单位为 cm。',
        tex`R\approx ${matrix([ca, -sa], [sa, ca])},\quad t=${matrix([b], [c])},\quad E\approx ${num(register(a, b, c).error)}\,\mathrm{cm}`,
      ]
  }
}
