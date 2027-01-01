import type { Chapter } from './reader'
const tex = String.raw
export const lesson5: Chapter = {
  sources: [[5, '8–20、25–37']],
  title: '从阻尼最小二乘到带关节上界的逆解',
  guide:
    '把第一关节上界从 60 mrad 拉到 12 mrad。比较重新求解与逐项截断的第二个分量，再观察两种方法的末端位移。',
  question: [
    '默认阻尼和误差下，把第一关节的上界设为 8 mrad。重新优化后第二关节增量是多少？',
    32,
    0.001,
    'mrad',
    '上界生效，第二行给出 8 + 2.25 × Δq₂ = 80，解得 32 mrad。',
  ],
  core: tex`# 位姿逆解、微分逆解和轨迹优化
位姿逆解直接搜索一个构型，可以同时要求夹爪位置位于小盒子里，接近轴与表面法向的夹角在容差内。微分逆解只在当前构型附近求下一步。轨迹优化进一步把多个时刻及持续时间作为变量，还要处理沿途碰撞和速度限制。三者的决策变量与可行性证据不同。
位置误差用 m，旋转误差用 rad。直接把两个平方和相加会隐含尺度选择。可先除以可接受的误差，例如位置 2 mm、角度 2°，再在归一化空间比较代价。硬约束应留给不可违反的限制，软目标允许在冲突时妥协。
# 阻尼如何改变奇异方向
把矩阵分解为相互正交的输入、输出方向和中间的伸缩系数。每个方向独立地平衡跟踪误差与关节代价。小奇异值意味着这个方向的运动很费力，阻尼会主动留下残差。在第 4 讲的精确伪逆中，$I-J^+J$ 可把次要动作投到零空间。用阻尼逆替代伪逆时，这个投影一般会干扰主要任务。
# 从离散节点到整段路径
三次 B 样条用局部控制点和非负基函数加权，基函数之和为 1。若某个参数区间的全部活动控制点在同一个凸安全区域内，该段曲线也在其中。只检查几个采样点则没有这种保证。路径固定后把总时间加倍，速度减半，加速度变成四分之一。`,
  proof: tex`# 在当前构型附近线性化
把末端映射记为 $p(q)$，误差 $e=p_d-p(q)$。忽略关节增量的二阶及更高项。令 $d=\Delta q$，给代价乘二分之一不改变最小点。
= p(q+d)=p(q)+Jd+O(\|d\|^2)
= L(d)=\tfrac12(d^\top J^\top Jd-2e^\top Jd+e^\top e+\lambda^2d^\top d)
# 对每个分量求梯度
令 $H=J^\top J+\lambda^2I$，$g=J^\top e$。二次项对 $d_i$ 的导数为第 i 行与 d 的内积，因为 H 对称，两个相等贡献与二分之一抵消。
= \nabla L=Hd-g=0,\quad z^\top Hz=\|Jz\|^2+\lambda^2\|z\|^2>0\quad(z\ne0,\ \lambda>0)
正定保证唯一极小点。在奇异值 $\sigma$ 对应的单个方向，正规方程退化为标量式。$\epsilon$ 是目标误差在该输出方向的投影。
= (\sigma^2+\lambda^2)d_\sigma=\sigma\epsilon,\qquad d_\sigma=\frac{\sigma}{\sigma^2+\lambda^2}\epsilon
# 加入上界后为什么还要改另一维
设限位为 $d_1\le b$。无约束最优解若可行则保留。否则若新最优点在内部，梯度也必须为零，会与原唯一解不可行矛盾，所以必在边界。代入 $d_1=b$，沿剩余自由方向再次求导。
= 0=\frac{\partial L}{\partial d_2}=H_{21}b+H_{22}d_2-g_2,\qquad d_2=\frac{g_2-H_{21}b}{H_{22}}`,
  example: tex`# 算例 · 量化截断造成的损失
取 $J=\bigl[\begin{smallmatrix}1&1\\0&1\end{smallmatrix}\bigr]$ m/rad，误差 $(60,20)$ mm，$\lambda=0.5$ m/rad。用 mrad 求增量，雅可比的数值单位等价于 mm/mrad。
= H=\begin{bmatrix}1&0\\1&1\end{bmatrix}\begin{bmatrix}1&1\\0&1\end{bmatrix}+.25I=\begin{bmatrix}1.25&1\\1&2.25\end{bmatrix},\quad g=\begin{bmatrix}60\\80\end{bmatrix}
= d=\frac{1}{1.8125}\begin{bmatrix}2.25&-1\\-1&1.25\end{bmatrix}\begin{bmatrix}60\\80\end{bmatrix}\approx\begin{bmatrix}30.345\\22.069\end{bmatrix}
取 $b=12$，重新求解得 $d_2=(80-12)/2.25=30.222$ mrad。末端位移 $(42.222,30.222)$ mm。若只截断，则位移为 $(34.069,22.069)$ mm。代价差为 $\tfrac12 H_{22}(30.222-22.069)^2\approx74.8$ mm²。这里显式写逆用于手算，数值求解时优先解线性方程。`,
}
