# Robotic Manipulation · 机器人操作交互课程

[开始学习](https://tonychouzju.github.io/MIT-Robotic-Manipulation/) · [交互实验](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/labs) · [课程资料](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/library)

这是一套独立的中文学习笔记，参考 [MIT 6.4210 / 6.4212 Fall 2026](https://manipulation.csail.mit.edu/Fall2026/index.html)、[课程日历](https://manipulation.csail.mit.edu/Fall2026/schedule.html) 和 Russ Tedrake 的 [Robotic Manipulation 在线教材](https://manipulation.csail.mit.edu/)。站点与 MIT 无官方隶属关系。原课件和专题讲义分别保存在 [Lectures](Lectures) 和 [Notes](Notes) 中，版权归各自作者所有。

## 怎样学习

从第 1 讲抓取方块开始。拖动时间轴，逐步观察夹爪闭合、物体抬升和释放。每讲都有讲义页码索引、知识点精读、分步推导、矩阵实验与两类自测。点击实验下方的“代入当前参数计算”，可查看当前滑块对应的计算过程。按 Ctrl+K 或 ⌘K 搜索中英文术语。收藏、完成进度和主题保存在当前浏览器的 localStorage 中。

| 讲次 | 核心问题 | 动手实验 |
| --- | --- | --- |
| 01–02 | 感知、规划、控制如何组成闭环？ | 三维抓取与多步成功率 |
| 03–05 | 如何把目标位置变为关节运动？ | 刚体变换、雅可比、阻尼逆解 |
| 06–07 | 如何避障并稳稳夹住物体？ | 路径间隙、摩擦锥 |
| 08–09 | 如何模仿示范并从偏差中恢复？ | 多峰动作分布、闭环误差 |
| 10–13 | 如何使用奖励和模型选动作？ | 折扣回报、PPO、模型漂移、MPC |
| 14–15 | 如何控制位置和接触力？ | PD 响应、阻抗控制 |
| 16–17 | 如何从图像恢复几何关系？ | 针孔投影、点集配准 |
| 18 | 如何把离散任务和连续运动结合？ | 分阶段复盘抓取约束 |

前 17 讲对应仓库中的课件。第 18 讲是根据课程日历中 TAMP 主题和教材编写的综合应用。第 2 讲原文件没有扩展名，内容为 PDF，下载后可用 PDF 阅读器打开。

## 逐讲精读与矩阵演算

18 讲共含 60 个推导步骤、18 个详细算例、26 组可操作的矩阵乘法和 18 道数值自测。算例使用独立的教学参数。点击“还原算例”回到正文所用的数值。选择乘积的一个元素会高亮左矩阵对应行、右矩阵对应列并展开点积。带有多个乘法步骤的实验可以在图下切换。

| 讲次 | 数学推导 | 矩阵实验 |
| --- | --- | --- |
| 01 | [从信号图到可计算的闭环](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/1/math) | [把反馈接入离散系统](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/1/matrix) |
| 02 | [从策略接口到可比较的成功率](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/2/math) | [两种策略的分层评估](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/2/matrix) |
| 03 | [从坐标基到四阶齐次矩阵](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/3/math) | [两次刚体变换的复合](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/3/matrix) |
| 04 | [为什么雅可比的每列都是一支速度箭头](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/4/math) | [末端速度的来源](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/4/matrix) |
| 05 | [从阻尼最小二乘到带关节上界的逆解](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/5/math) | [阻尼与关节约束](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/5/matrix) |
| 06 | [如何验证随机树的一条新边](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/6/math) | [RRT 的一次扩展](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/6/matrix) |
| 07 | [用抓取矩阵检查偏心物体的静力平衡](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/7/math) | [抓取矩阵与偏心负载](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/7/matrix) |
| 08 | [流匹配为什么能学到两种绕行动作](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/8/math) | [两峰动作的条件速度场](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/8/matrix) |
| 09 | [分布偏移、纠偏与相对动作块](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/9/math) | [把动作块变到手爪局部系](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/9/matrix) |
| 10 | [从折扣回报到贝尔曼线性方程组](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/10/math) | [两个状态的贝尔曼方程](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/10/matrix) |
| 11 | [从轨迹似然到 PPO 的剪切目标](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/11/math) | [剪切前后的策略收益](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/11/matrix) |
| 12 | [从状态转移回归到逆强化学习](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/12/math) | [从示范反推奖励](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/12/matrix) |
| 13 | [从滚动优化到 MPPI 加权更新](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/13/math) | [MPPI 的一次采样更新](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/13/matrix) |
| 14 | [从牛顿方程到完整的二阶响应](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/14/math) | [误差状态的精确转移](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/14/matrix) |
| 15 | [虚功原理、关节力矩与操作空间惯量](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/15/math) | [从末端力到关节力矩](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/15/matrix) |
| 16 | [从针孔投影推导双目深度和误差传播](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/16/math) | [双目测深与反投影](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/16/matrix) |
| 17 | [从学习特征到可检验的姿态解](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/17/math) | [最小二乘配准与离群点](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/17/matrix) |
| 18 | [把抓取、搬运和释放连成可验证的计划](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/18/math) | [从放置目标反求手腕位姿](https://tonychouzju.github.io/MIT-Robotic-Manipulation/#/lesson/18/matrix) |

## 建模约定与边界

- 网页使用 React、TypeScript、Three.js、SVG 和 KaTeX，静态资源随站点发布。公式默认采用列向量，平面实验和三维模型的坐标单位在各讲单独标注。
- 第 1、18 讲复用同一段 10 秒的 Franka Panda 运动学演示。世界坐标以 z 轴向上，距离用 m 表示。固定第 3、5 关节，手爪竖直向下，解析求解其余关节角。演示假设夹紧后没有相对滑动，未模拟接触动力学或执行器饱和。缺少 WebGL 2 时使用相同轨迹的二维投影。
- 二维实验抽取了课程问题中可直接计算的特例。数值代入使用未舍入的参数，矩阵单元格最多显示四位小数，展开的点积最多显示五位小数。学习算法图示用于理解公式，不执行模型训练。
- 模型基于 [MuJoCo Menagerie 的 Franka Emika Panda](https://github.com/google-deepmind/mujoco_menagerie/tree/main/franka_emika_panda)，做了网格简化、格式转换、压缩和材质调整。见 [模型说明](public/model/NOTICE.txt)、[Apache 2.0 许可证](public/model/LICENSE.txt) 以及 [其他第三方许可](public/THIRD-PARTY.txt)。

## 开发与验证

使用 Node.js 24 与 npm。依赖锁定在 package-lock.json 中。

```sh
npm ci
npm run dev
```

运行单元测试、类型检查和生产构建，启动本地静态预览。

```sh
npm test
npm run build
npm run preview
```

在另一个终端中验证桌面和手机尺寸的页面。浏览器测试默认打开本地 4173 端口。如已安装 Chromium，可设置环境变量 CHROMIUM_PATH 指向可执行文件并跳过浏览器安装。

```sh
npx playwright install chromium
npm run test:browser
```

## 更新与发布

- 在 `src/course.ts` 维护各讲概览，`src/study/lesson*.ts` 维护精读、推导、页码和数值自测，`src/study/models.ts` 维护矩阵模型，`src/study/Board.tsx` 维护可视化，`src/experiments.ts`、`src/calculations.ts` 与 `src/Lab.tsx` 维护二维实验，`src/motion.ts` 和 `src/scene.ts` 维护机械臂运动与渲染。
- 源码在 `main` 分支，GitHub Pages 发布源为 `gh-pages` 分支根目录。提交并推送源码后，在有仓库写权限的本地环境运行 `npm run deploy`。该命令先测试、构建，再将 dist 中的静态文件发布到 gh-pages。只推送 main 不会更新网页。
- Vite 使用相对资源路径，站内采用哈希路由，支持直接打开、刷新及分享某一讲的链接。
