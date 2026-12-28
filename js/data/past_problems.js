// 历年真题综合大题库（含完整题目与分步详解）

export const pastProblems = [
  {
    id: 'pb-21-2', year: '20-21 弘毅A', ch: 'ch1', type: '性能计算',
    title: '【20-21 弘毅A】双处理器性能对比与主频推算',
    question: `处理器 P1 主频 3GHz、CPI = 1.5；处理器 P2 主频 2.5GHz、CPI = 1.0（相同指令集）。<br>
    (a) 按每秒执行指令数衡量，哪个处理器性能更高？<br>
    (b) 若两处理器各耗时 10 秒执行一个程序，分别求时钟周期数和指令条数。<br>
    (c) 若想将执行时间减少 20%，但 CPI 随之增加 20%，P1 和 P2 的主频分别需要提高到多少？`,
    solution: `<b>(a) 每秒执行指令数（IPS = f / CPI）</b>：<br>
    • P1：<code>3×10⁹ / 1.5 = 2.0×10⁹ 条/秒</code><br>
    • P2：<code>2.5×10⁹ / 1.0 = 2.5×10⁹ 条/秒</code> ⇒ <b>P2 性能更高</b>。<br><br>
    <b>(b) 10 秒内的周期数与指令数</b>：<br>
    • P1：周期数 = <code>10 × 3×10⁹ = 3.0×10¹⁰</code>；指令数 = <code>3.0×10¹⁰ / 1.5 = 2.0×10¹⁰</code>。<br>
    • P2：周期数 = <code>10 × 2.5×10⁹ = 2.5×10¹⁰</code>；指令数 = <code>2.5×10¹⁰ / 1.0 = 2.5×10¹⁰</code>。<br><br>
    <b>(c) 缩减 20% 时间且 CPI 增 20% 后的目标主频</b>：<br>
    由 <code>f_new = f_old × (1 + 20%) / (1 - 20%) = 1.5 × f_old</code>：<br>
    • P1 目标主频 = <code>3 × 1.5 = <b>4.5 GHz</b></code>；<br>
    • P2 目标主频 = <code>2.5 × 1.5 = <b>3.75 GHz</b></code>。`
  },
  {
    id: 'pb-19a-2', year: '19-20 A卷', ch: 'ch1', type: '性能计算',
    title: '【19-20 A卷】加权平均 CPI、MIPS 速率与执行时间',
    question: `用一台 4GHz 处理器执行测试程序，各类指令分布与 CPI 如下：整数运算 4.5×10⁶ 条（CPI=1）、数据传送 3.2×10⁶ 条（CPI=2）、浮点运算 1.5×10⁶ 条（CPI=2）、控制转移 0.8×10⁶ 条（CPI=2）。<br>
    求：(1) 有效 CPI；(2) MIPS 速率；(3) 程序执行时间。`,
    solution: `1. 总指令数 <code>IC = (4.5 + 3.2 + 1.5 + 0.8)×10⁶ = 10×10⁶</code> 条。<br>
    2. 总时钟周期数 <code>= (4.5×1 + 3.2×2 + 1.5×2 + 0.8×2)×10⁶ = 15.5×10⁶</code>。<br>
    3. <b>(1) 有效 CPI</b> = <code>15.5×10⁶ / 10×10⁶ = <b>1.55</b></code>。<br>
    4. <b>(2) MIPS 速率</b> = <code>f / (CPI × 10⁶) = 4000 / 1.55 ≈ <b>2580.65 MIPS</b></code>。<br>
    5. <b>(3) 执行时间</b> = <code>15.5×10⁶ / (4×10⁹) = <b>3.875 ms</b></code>。`
  },
  {
    id: 'pb-19b-2', year: '19-20 B卷', ch: 'ch1', type: '性能计算',
    title: '【19-20 B卷】两种条件分支架构 P1 vs P2 性能对比',
    question: `两种机器设计条件分支：P1 用独立比较指令设条件码再分支；P2 将比较融入分支指令。两机除条件分支需 2 周期外其余指令均需 1 周期。P1 执行程序中分支占 20%、比较占 20%；P2 省去这 20% 比较指令，但时钟周期是 P1 的 1.25 倍。<br>
    求：(1) P1 的 CPI；(2) P2 的 CPI；(3) 哪台机器更快？`,
    solution: `设 P1 总指令数为 <code>I</code>，时钟周期为 <code>Tc</code>：<br>
    1. <b>P1</b>：20% 分支（2 周期）+ 80% 其他（1 周期）⇒ <code>CPI₁ = 0.2×2 + 0.8×1 = <b>1.2</b></code>；<code>Time₁ = 1.2 × I × Tc</code>。<br>
    2. <b>P2</b>：省去 20% 比较指令，剩余总指令数为 <code>0.8I</code>，其中原 <code>0.2I</code> 条分支占 <code>0.2 / 0.8 = 25%</code>，其余占 75% ⇒ <code>CPI₂ = 0.25×2 + 0.75×1 = <b>1.25</b></code>。<br>
    3. <b>性能对比</b>：<code>Time₂ = (0.8I) × 1.25 × (1.25Tc) = 1.25 × I × Tc</code>。因为 <code>Time₁ (1.2) &lt; Time₂ (1.25)</code>，故 <b>P1 更快</b>（快 <code>1.25/1.2 ≈ 1.04</code> 倍）。`
  },
  {
    id: 'pb-15-2', year: '15-16 期末', ch: 'ch1', type: '性能与Amdahl',
    title: '【15-16 期末】多类指令 CPI 与 Amdahl 极限加速判断',
    question: `某程序需执行浮点 50M（CPI=3）、L/S 120M（CPI=3）、分支 60M（CPI=2）、整数 70M（CPI=1），主频 2GHz。<br>
    (1) 求整体 CPI；(2) 仅改进浮点指令 CPI，能否将运行速度提高到 2 倍？(3) 若整数与浮点 CPI 降 40%、L/S 与分支降 20%，求执行时间。`,
    solution: `1. 总指令数 <code>IC = 50+120+60+70 = 300M</code>；总周期数 <code>= 50×3 + 120×3 + 60×2 + 70×1 = 700M</code>。<br>
    <b>(1) 整体 CPI</b> = <code>700 / 300 = <b>7/3 ≈ 2.33</b></code>。<br>
    <b>(2) 能否提速 2 倍</b>：提速 2 倍要求总周期降至 <code>350M</code>（需减少 350M 周期），但浮点总周期仅 <code>150M</code>，即使减为 0 也无法达到 350M，故<b>不可能实现</b>！<br>
    <b>(3) 改进后执行时间</b>：新周期数 = <code>0.6×150M + 0.8×360M + 0.8×120M + 0.6×70M = 90 + 288 + 96 + 42 = 516M</code> ⇒ 时间 = <code>516×10⁶ / (2×10⁹) = <b>0.258 s</b></code>。`
  },
  {
    id: 'pb-21-3', year: '20-21 弘毅A', ch: 'ch2', type: 'RISC-V 汇编',
    title: '【20-21 弘毅A】RISC-V 递归函数 power(n) = 2^n 与大常数/跳转范围',
    question: `1. 将递归 C 函数 <code>int power(int n) { if (n==0) return 1; else return 2*power(n-1); }</code> 译为 64 位 RISC-V 汇编（参数 n 与返回值均在 x10，栈每元素 8 字节）。<br>
    2. 写出构造 32 位常数 <code>0x20014924</code> 存入 <code>x19</code> 的 RISC-V 汇编；并判断：(a) PC=0x20000000 时能否用 <code>jal</code> 跳到该地址？(b) PC=0x1FFFF000 时能否用 <code>beq</code> 跳到该地址？`,
    solution: `<b>1. RISC-V 递归汇编参考解答</b>：
<pre><code>power: addi sp, sp, -16     # 分配 2 个双字栈帧
       sd   x1, 8(sp)       # 保存返回地址 x1
       sd   x10, 0(sp)      # 保存参数 n
       bne  x10, x0, L1     # 若 n != 0 跳 L1
       addi x10, x0, 1      # n == 0 返回 1
       addi sp, sp, 16
       jalr x0, 0(x1)
L1:    addi x10, x10, -1    # n = n - 1
       jal  x1, power       # 递归调用 power(n - 1)
       ld   x1, 8(sp)       # 恢复返回地址（注意不要用 ld x10 覆盖返回值！）
       addi sp, sp, 16
       add  x10, x10, x10   # 返回 2 * power(n - 1)
       jalr x0, 0(x1)</code></pre>
    <b>2. 构造 32 位常数 0x20014924</b>：<br>
    低 12 位 <code>0x924</code> 最高位为 1（负数补偿），故高 20 位须加 1：<code>lui x19, 0x20015</code>；<code>addi x19, x19, -1756</code>（即 <code>0x924</code>）。<br>
    • <b>(a) 能否用 <code>jal</code></b>：偏移 = <code>0x20014924 - 0x20000000 = +0x14924</code>（约 +84KB），在 <code>jal</code> 跳转范围 <b>[-1MB, +1MB-2]</b>（<code>[-0x100000, +0xFFFFE]</code>）内 ⇒ <b>可以（Yes）</b>。<br>
    • <b>(b) 能否用 <code>beq</code></b>：偏移 = <code>0x20014924 - 0x1FFFF000 = +0x15924</code>（约 +88KB），远超 <code>beq</code> 的 <b>±4KB</b>（<code>[-0x1000, +0xFFE]</code>）范围 ⇒ <b>不可以（No）</b>。`
  },
  {
    id: 'pb-19a-fp', year: '19-20 A卷', ch: 'ch3', type: 'IEEE 754 浮点',
    title: '【19-20 A卷】自定义 10 位 IEEE 754 浮点数编码与误差分析（必练！）',
    question: `十进制 0.1 的二进制为无限循环小数 <code>0.000110011[0011]...₂</code>，程序截取小数点后 23 位 <code>x = 0.00011001100110011001100₂</code>。<br>
    (1) 写出 <code>0.1 - x</code> 的二进制表示。<br>
    (2) 将十进制 <code>0.2</code> 按 IEEE 754 标准原则表示为一种 <b>10 位自定义浮点数（1 位符号、4 位指数、5 位尾数）</b>，并求相对误差。`,
    solution: `<b>(1) 截断误差 0.1 - x</b>：<br>
    原序列小数点后第 24 位起为 <code>1100[1100]...</code>，故 <code>0.1 - x = <b>0.1100[1100]...₂ × 2^(-23)</b></code>（亦等价于 <code>0.1 × 2^(-20) ≈ 9.54×10⁻⁸</code>）。<br><br>
    <b>(2) 10 位自定义浮点（1-4-5）表示 0.2</b>：<br>
    • 偏阶 <code>Bias = 2^(4-1) - 1 = 7</code>。<br>
    • <code>0.2 = 2 × 0.1 = 0.001100110011...₂ = 1.100110011...₂ × 2^(-3)</code>。<br>
    • <code>S = 0</code>；移码指数 <code>E = -3 + 7 = 4 = 0100₂</code>；截取 5 位尾数 <code>M = 10011₂</code>。<br>
    • 编码结果：<b><code>0 0100 10011</code></b>。<br>
    • 还原真值 = <code>(1 + 1/2 + 1/16 + 1/32) × 2^(-3) = 51/256 ≈ 0.1992</code>；相对误差 = <code>(0.2 - 0.1992)/0.2 ≈ <b>0.4%</b></code>。`
  },
  {
    id: 'pb-15-fp', year: '15-16 期末', ch: 'ch3', type: 'IEEE 754 浮点',
    title: '【15-16 期末】IEEE 754 单精度 π 近似值 0x40490FDB 解码与精度对比',
    question: `已知 π 的 IEEE 754 单精度近似值为 <code>0x40490FDB</code>。<br>
    (1) 该单精度浮点值对应的十六进制小数是多少？<br>
    (2) 阿基米德近似值 <code>22/7</code> 的十六进制小数表示是什么（保留 4 位十六进制小数）？<br>
    (3) 两个近似值从二进制小数点后第几位开始不同？`,
    solution: `<b>(1) 解码 0x40490FDB</b>：<br>
    • 二进制：<code>0 | 10000000 | 10010010000111111011011</code>。<br>
    • <code>S = 0</code>，<code>E = 128 ⇒ 实际指数 = 128 - 127 = 1</code>。<br>
    • 数值 = <code>1.10010010000111111011011₂ × 2¹ = 11.0010 0100 0011 1111 0110 11₂ = <b>3.243F6C₁₆</b></code>（保留5位 <code>3.243F6</code>）。<br><br>
    <b>(2) 22/7 转十六进制</b>：<br>
    <code>22/7 = 3 + 1/7</code>；<code>1/7 = 0.001001001001...₂ = 0.249249...₁₆</code> ⇒ <b><code>3.2492₁₆</code></b>。<br><br>
    <b>(3) 逐位对比</b>：<br>
    • π 小数二进制：<code>0010 0100 0011 ...</code><br>
    • 22/7 小数二进制：<code>0010 0100 1001 ...</code><br>
    前 8 位完全相同，从小数点后<b>第 9 位</b>开始不同！`
  },
  {
    id: 'pb-21-5', year: '20-21 弘毅A', ch: 'ch4', type: '单周期数据通路',
    title: '【20-21 弘毅A】RISC-V 单周期数据通路扩展新指令 ss rs1, rs2, imm',
    question: `在标准 RISC-V 单周期数据通路上增加新指令 <code>ss rs1, rs2, imm</code>，语义为：<code>Mem[Reg[rs1]] = Reg[rs2] + immediate</code>。<br>
    (a) 说明需要增加的最少连线与多路选择器（MUX）。<br>
    (b) 分步写出该指令的执行过程。`,
    solution: `<b>(a) 硬件改动方案</b>：<br>
    标准 <code>sw</code> 用 ALU 计算 <code>rs1 + imm</code> 作为 D-Mem 地址，用 <code>Read data 2 (rs2)</code> 作为写数据；而 <code>ss</code> 恰好相反：需要用 ALU 计算 <code>rs2 + imm</code> 作为写数据，用 <code>rs1</code> 直接作为 D-Mem 地址！<br>
    因此最少只需增加 3 个 2:1 MUX（或等价旁路）：<br>
    1. <b>ALU 第 1 输入前加 MUX</b>：在 <code>Read data 1 (rs1)</code> 与 <code>Read data 2 (rs2)</code> 之间选择（执行 <code>ss</code> 时选 <code>rs2</code>，配 <code>ALUSrc=1</code> 选 <code>imm</code>，ALU 算出 <code>rs2 + imm</code>）。<br>
    2. <b>D-Mem Address 输入前加 MUX</b>：在 <code>ALU result</code> 与 <code>Read data 1 (rs1)</code> 之间选择（执行 <code>ss</code> 时选 <code>rs1</code>）。<br>
    3. <b>D-Mem Write data 输入前加 MUX</b>：在 <code>Read data 2</code> 与 <code>ALU result</code> 之间选择（执行 <code>ss</code> 时选 <code>ALU result</code>）。<br><br>
    <b>(b) 执行步骤</b>：<br>
    Step 1 (IF)：从 I-Mem 取指，<code>PC = PC + 4</code>。<br>
    Step 2 (ID)：译码，读寄存器 <code>Reg[rs1]</code>、<code>Reg[rs2]</code>，符号扩展 <code>imm</code>。<br>
    Step 3 (EX)：ALU 计算 <code>Reg[rs2] + sext(imm)</code>。<br>
    Step 4 (MEM)：以 <code>Reg[rs1]</code> 为地址、ALU 结果为数据写入数据存储器（<code>MemWrite=1, RegWrite=0</code>）。`
  },
  {
    id: 'pb-21-6', year: '20-21 弘毅A', ch: 'ch4', type: '流水线冒险',
    title: '【20-21 弘毅A】分支提前到 ID 段引发的新数据冒险与前递方案',
    question: `在 RISC-V 五级流水线中，将分支比较器与目标加法器提前到 ID 段以减少控制冒险惩罚，但仍按“预测不跳转”执行。观察代码：<br>
    <code>sub x12, x12, x11</code> → <code>beq x12, x0, label2</code> → <code>ld x13, 0(x12)</code> → <code>beq x13, x0, label1</code><br>
    (a) 这种设计引入了什么新的数据冒险？若纯靠停顿（nop），以上两种情况各需插几个 nop？<br>
    (b) 若用前递尽量减少停顿，需要增加哪两条前递路径？`,
    solution: `<b>(a) 引入的新数据冒险</b>：<br>
    原先分支在 EX/MEM 阶段读取操作数，现在提前到 <b>ID 阶段</b>就要比较两个寄存器的值，导致紧跟在 ALU 指令或 Load 指令后面的 <code>beq</code> 发生 <b>ID 阶段 RAW 数据冒险</b>：<br>
    • <code>sub x12 → beq x12</code>：若无前递，<code>sub</code> 在 WB（第 5 周期前半）才写回，<code>beq</code> 在 ID 读，需插 <b>2 个 nop</b>（或有前递时仅停顿 1 周期）。<br>
    • <code>ld x13 → beq x13</code>：<code>ld</code> 在 MEM 结束才读出数据，无前递同样需 <b>2 个 nop</b>（即使加前递也仍需停顿 <b>2 个周期</b>或 1~2 周期，取决于前递到 ID 的时序）。<br><br>
    <b>(b) 需新增的两条前递路径</b>：<br>
    1. <b>从 <code>EX/MEM</code> 流水线寄存器前递到 <code>ID</code> 阶段</b>分支比较器输入（可将 <code>ALU → beq</code> 停顿降至 1 周期，隔 1 条指令则 0 停顿）。<br>
    2. <b>从 <code>MEM/WB</code> 流水线寄存器前递到 <code>ID</code> 阶段</b>分支比较器输入（用于 <code>ld</code> 之后隔 1 条指令或停顿后将读出的数据送入 ID 比较器）。`
  },
  {
    id: 'pb-21-7', year: '20-21 弘毅A', ch: 'ch5', type: 'Cache 综合',
    title: '【20-21 弘毅A】2路组相联 Cache 3C 缺失判定 + 流水线与 Cache 综合 CPI',
    question: `1. 某 2 路组相联 Cache（总容量 16B，块大小 4B，LRU，初始空，16 位字节地址），依次 Load 访问：<code>0x2A, 0x23, 0x14, 0x29, 0x18, 0x21, 0x2B, 0x1C</code>。判断每次 Hit/Miss 及缺失类型，并说明若全为 Load，写直达与写回各从主存读多少字节。<br>
    2. RISC-V 5 级全旁路流水线（100MHz，访存 100ns），指令占比：add/sub 25%、beq 20%、sd 25%、ld 30%。I-Cache 命中率 85%、D-Cache 命中率 90%；分支预测准确率 75%（分支在 MEM 决断，错一次罚 3 周期）；35% 的 ld 后紧跟相关指令（罚 1 周期）。求实际 CPI！`,
    solution: `<b>1. 2 路组相联模拟（16B / 4B = 4 行 ⇒ 2 组，Offset=2位，Index=1位，块号=地址>>2，组号=块号 mod 2）</b>：<br>
    • <code>0x2A</code>(块10,组0)：Miss（强制）→ 组0:[10]<br>
    • <code>0x23</code>(块8,组0)：Miss（强制）→ 组0:[10,8]<br>
    • <code>0x14</code>(块5,组1)：Miss（强制）→ 组1:[5]<br>
    • <code>0x29</code>(块10,组0)：<b>Hit</b> → 组0:[8,10]<br>
    • <code>0x18</code>(块6,组0)：Miss（强制，替掉8）→ 组0:[10,6]<br>
    • <code>0x21</code>(块8,组0)：Miss（<b>冲突/容量</b>，替掉10）→ 组0:[6,8]<br>
    • <code>0x2B</code>(块10,组0)：Miss（冲突，替掉6）→ 组0:[8,10]<br>
    • <code>0x1C</code>(块7,组1)：Miss（强制）→ 组1:[5,7]<br>
    每次缺失读 1 块 = 4 字节（原卷 12 次访问中 11 次缺失 ⇒ 共读 <code>11 × 4 = 44</code> 字节）。<br><br>
    <b>2. 综合实际 CPI 计算（必背拆解模型！）</b>：<br>
    • 时钟周期 <code>Tc = 1 / 100MHz = 10 ns</code> ⇒ 主存缺失代价 = <code>100ns / 10ns = <b>10 周期</b></code>。<br>
    • 基础流水线 CPI = <code>1</code>。<br>
    • I-Cache 缺失停顿 = <code>(1 - 0.85) × 10 = <b>1.5</b></code>。<br>
    • D-Cache 缺失停顿 = 访存指令比 <code>(0.25 + 0.30) × (1 - 0.90) × 10 = <b>0.55</b></code>。<br>
    • 分支预测错误停顿 = <code>0.20 × (1 - 0.75) × 3 = <b>0.15</b></code>。<br>
    • Load-use 数据冒险停顿 = <code>0.30 × 0.35 × 1 = <b>0.105</b></code>。<br>
    • <b>总实际 CPI</b> = <code>1 + 1.5 + 0.55 + 0.15 + 0.105 = <b>3.305</b></code>！`
  },
  {
    id: 'pb-19a-5', year: '19-20 A卷', ch: 'ch5', type: 'TLB+页表+Cache',
    title: '【19-20 A卷】虚拟地址 14 位 / 物理地址 12 位：TLB + 页表 + Cache 完整联查',
    question: `某系统虚拟地址 14 位、物理地址 12 位、页面大小 64B。TLB 四路组相联共 16 项；Cache 按物理地址直接映射，每行 4B 共 16 行。<br>
    (1) 计算 VPO、VPN、TLBI、TLBT、PPO、PPN、BO、CI、CT 的位数及各自对应的地址位区间。<br>
    (2) 说明虚拟地址 <code>0x03E7</code> 如何经 TLB、页表与 Cache 完成转换。`,
    solution: `<b>(1) 各位域精确划分（从第 0 位起）</b>：<br>
    • 页面 64B = 2⁶ ⇒ <b>VPO = PPO = 6 位</b>（位 <code>[5:0]</code>）。<br>
    • <b>VPN</b> = 14 - 6 = <b>8 位</b>（虚拟地址 <code>[13:6]</code>）；<b>PPN</b> = 12 - 6 = <b>6 位</b>（物理地址 <code>[11:6]</code>）。<br>
    • TLB 16 项 ÷ 4 路 = 4 组 ⇒ <b>TLBI = 2 位</b>（虚拟地址 <code>[7:6]</code>），<b>TLBT = 8 - 2 = 6 位</b>（虚拟地址 <code>[13:8]</code>）。<br>
    • Cache 行 4B = 2² ⇒ <b>BO = 2 位</b>（物理地址 <code>[1:0]</code>）；16 行直接映射 ⇒ <b>CI = 4 位</b>（物理地址 <code>[5:2]</code>）；<b>CT (PAT) = 12 - 4 - 2 = 6 位</b>（物理地址 <code>[11:6]</code>）。<br><br>
    <b>(2) 虚拟地址 <code>0x03E7</code> 联查步骤</b>：<br>
    1. 展开 14 位二进制：<code>00 0011 11 | 10 0111</code> ⇒ <code>VPN = 0x0F</code>，<code>VPO = 0x27</code>。<br>
    2. 拆 TLB 字段：低 2 位 <code>TLBI = 11₂ = 组3</code>，高 6 位 <code>TLBT = 000011₂ = 0x03</code>。<br>
    3. 查 TLB 组 3：找到有效项 <code>Tag=0x03, Valid=1, PPN=0x0D</code> ⇒ <b>TLB 命中（不缺页）</b>！<br>
    4. 拼 12 位物理地址：<code>PPN(0x0D) | PPO(0x27) = 001101 | 100111 = 0x367</code>。<br>
    5. 拆 Cache 字段：<code>CT = 0x0D</code>，<code>CI = 1001₂ = 9</code>，<code>BO = 11₂ = 3</code>；查 Cache 索引 9 发现有效位为 0 ⇒ <b>Cache 缺失</b>。`
  },
  {
    id: 'pb-19b-5', year: '19-20 B卷', ch: 'ch5', type: '虚拟存储/TLB',
    title: '【19-20 B卷】8KB 页面下 TLB 全相联 / 直接映射 / 2路组相联三种模式对比',
    question: `虚拟存储器页面 8KB，依次访问十六进制虚拟地址：<code>0xA4EC, 0xC5A6, 0xE8F4, 0x9100</code>。TLB 共 4 项（初始有效项：VPN 11→PPN 12、VPN 5→PPN 11、VPN 7→PPN 4，第 4 项无效）；页表中 VPN 4→PPN 9(有效)、VPN 5→11(有效)、VPN 6→磁盘(缺页，可用空闲物理页 8)、VPN 7→4(有效)。<br>
    求这 4 个地址的虚拟页号，并分析 TLB 采用全相联映射时的每次命中/缺页结果。`,
    solution: `<b>第一步：提取虚拟页号 VPN</b>：<br>
    页面大小 8KB = <code>2¹³</code> 字节 ⇒ <b>页内偏移占低 13 位</b>（即十六进制低 3 位 + 第 4 位的最低 1 位）。<br>
    将 16 位地址右移 13 位（等价于最高 4 位 ÷ 2 取整）：<br>
    • <code>0xA4EC</code>（高 4 位 <code>1010</code>）⇒ <code>VPN = 101₂ = <b>5</b></code><br>
    • <code>0xC5A6</code>（高 4 位 <code>1100</code>）⇒ <code>VPN = 110₂ = <b>6</b></code><br>
    • <code>0xE8F4</code>（高 4 位 <code>1110</code>）⇒ <code>VPN = 111₂ = <b>7</b></code><br>
    • <code>0x9100</code>（高 4 位 <code>1001</code>）⇒ <code>VPN = 100₂ = <b>4</b></code><br><br>
    <b>第二步：全相联 TLB 逐次访问</b>：<br>
    1. 访问 <b>VPN 5</b>：TLB 中已有有效项 (5→11) ⇒ <b>H（TLB 命中）</b>。<br>
    2. 访问 <b>VPN 6</b>：TLB 缺失 → 查页表有效位为 0 ⇒ <b>PF（缺页故障）</b>，从磁盘调入空闲物理页 8，填入 TLB 空位（第 4 项更新为 6→8）。<br>
    3. 访问 <b>VPN 7</b>：TLB 中已有有效项 (7→4) ⇒ <b>H（TLB 命中）</b>。<br>
    4. 访问 <b>VPN 4</b>：TLB 缺失 → 查页表命中 (4→9) ⇒ <b>M（TLB 缺失但页表命中）</b>，按替换策略换出最久未用的 VPN 11 并填入 (4→9)。`
  },
  {
    id: 'pb-21b-2', year: '20-21 弘毅B', ch: 'ch1', type: '性能计算',
    title: '【20-21 弘毅B】编译器 A/B/新编译器 CPI 与加速比计算',
    question: `在 1GHz CPU 上，编译器 A 生成 1.1×10⁹ 条指令耗时 1.1s；编译器 B 生成 1.2×10⁹ 条指令耗时 1.5s。<br>
    (1) 分别求使用编译器 A 和 B 时的平均 CPI。<br>
    (2) 新编译器只用 8×10⁸ 条指令、平均 CPI 为 1.2，求新编译器相对于 A 和 B 的加速比。`,
    solution: `<b>(1) 平均 CPI = (时间 × 主频) / 指令数</b>：<br>
    • 编译器 A：<code>CPI_A = (1.1 × 10⁹) / (1.1 × 10⁹) = <b>1.0</b></code>。<br>
    • 编译器 B：<code>CPI_B = (1.5 × 10⁹) / (1.2 × 10⁹) = <b>1.25</b></code>。<br><br>
    <b>(2) 新编译器执行时间与加速比</b>：<br>
    • 新时间 <code>T_new = (8×10⁸ × 1.2) / 10⁹ = <b>0.96 s</b></code>。<br>
    • 相对 A 的加速比 = <code>1.1 / 0.96 ≈ <b>1.146 倍</b></code>。<br>
    • 相对 B 的加速比 = <code>1.5 / 0.96 = <b>1.5625 倍</b></code>。`
  },
  {
    id: 'pb-21b-4', year: '20-21 弘毅B', ch: 'ch3', type: 'IEEE 754 半精度',
    title: '【20-21 弘毅B】IEEE 754 半精度浮点数（1-5-10）编码转换',
    question: `计算 <code>(12.75)₁₀ + (6.5)₁₀</code>，并将结果 <code>19.25</code> 转换成 IEEE 754 半精度浮点数（1 位符号位、5 位阶码、10 位尾数）的二进制位模式与十六进制表示。`,
    solution: `1. 求和：<code>12.75 + 6.5 = 19.25</code>。<br>
    2. 化二进制规格化：<code>19 = 10011₂</code>，<code>0.25 = 0.01₂</code> ⇒ <code>19.25 = 10011.01₂ = 1.001101₂ × 2⁴</code>。<br>
    3. 偏阶 <code>Bias = 2^(5-1) - 1 = 15</code>。<br>
    4. 各字段：<code>S = 0</code>；<code>E = 4 + 15 = 19 = 10011₂</code>；<code>M = 0011010000₂</code>（补足 10 位）。<br>
    5. 拼接 16 位二进制：<code>0 10011 0011010000</code> = <code>0100 1100 1101 0000₂</code> = <b><code>0x4CD0</code></b>！`
  },
  {
    id: 'pb-21b-5', year: '20-21 弘毅B', ch: 'ch4', type: '单周期控制信号',
    title: '【20-21 弘毅B】单周期 CPU 执行 sd x9, 8(x22) 的控制信号与数据线值',
    question: `在单周期 RISC-V CPU 上执行 <code>sd x9, 8(x22)</code>（opcode=0x23, funct3=0x3）：<br>
    (1) 写出控制信号 RegWrite、ALUSrc、ALUOp、PCSrc、MemWrite、MemRead、MemtoReg 的值。<br>
    (2) 写出寄存器 1 号读地址、2 号读地址、ImmGen 输出值（十六进制）。<br>
    (3) 哪些功能单元产生了输出但未被实际使用？`,
    solution: `<b>(1) 控制信号</b>：<br>
    <code>RegWrite = 0</code>，<code>ALUSrc = 1</code>（选立即数 8），<code>ALUOp = add(00)</code>，<code>PCSrc = 0</code>（选 PC+4），<code>MemWrite = 1</code>，<code>MemRead = 0</code>，<code>MemtoReg = X</code>（无关）。<br><br>
    <b>(2) 数据线值（十六进制）</b>：<br>
    • 读地址 1（rs1 = x22）= <code><b>0x16</b></code>；读地址 2（rs2 = x9）= <code><b>0x09</b></code>；ImmGen 输出 = <code><b>0x00000008</b></code>。<br><br>
    <b>(3) 产生输出但未使用的功能单元</b>：<br>
    <b>分支目标地址加法器</b>（计算了 <code>PC + imm×2</code> 但因 <code>PCSrc=0</code> 被丢弃）；<b>ALU Zero 标志输出</b>（未使用）。`
  },
  {
    id: 'pb-21b-6', year: '20-21 弘毅B', ch: 'ch5', type: 'Cache 局部性+虚存',
    title: '【20-21 弘毅B】4KB 直接映射 Cache（STRIDE/LEN 性能骤降）与 32位 VA/24位 PA 转换',
    question: `1. 直接映射 Cache 容量 4KB、块大小 64B，遍历 <code>double array[LEN]</code>（每元素 8B），外循环 1024 次、内循环步长 <code>STRIDE</code>。解释：(1) STRIDE=1 时 LEN 从 512 增至 1024 为何性能骤降？(2) 改用 LRU 全相联能否改善？<br>
    2. 某机虚拟地址 32 位、物理地址 24 位、页大小 8KB；TLB 全相联；Cache 数据区 64KB、2 路组相联、块大小 64B。求 VPN、页内偏移、PPN、Cache 组号与 Tag 位数。`,
    solution: `<b>1. Cache 容量与步长分析</b>：<br>
    • (1) <code>LEN=512</code> 时数组占 <code>512 × 8B = 4KB</code>，恰好完全装入 4KB Cache，后续 1023 轮全命中！当 <code>LEN=1024</code>（8KB）时超出 4KB 容量，直接映射下 <code>array[j]</code> 与 <code>array[j+512]</code> 映射到同一行互相挤出，导致<b>每轮全部缺失（颠簸）</b>，性能骤降。<br>
    • (2) <b>不能提升</b>！因为 8KB 顺序循环访问超过了 4KB Cache 总容量（属于容量缺失），LRU 会把最早访问、下一轮又最先需要的数据换出，全相联依然全缺失！<br><br>
    <b>2. 虚实地址与 Cache 位宽计算</b>：<br>
    • 页大小 8KB = <code>2¹³</code> ⇒ <b>页内偏移 = 13 位</b>；<b>VPN = 32 - 13 = 19 位</b>；<b>PPN = 24 - 13 = 11 位</b>。<br>
    • Cache 64KB ÷ 64B = 1024 行；2 路组相联 ⇒ <code>1024 / 2 = 512 = 2⁹</code> 组。<br>
    • 24 位物理地址划分：<b>Offset = 6 位</b>，<b>Index（组号）= 9 位</b>，<b>Tag = 24 - 9 - 6 = 9 位</b>。`
  },
  {
    id: 'pb-15-cache', year: '15-16 期末', ch: 'ch5', type: 'Cache 块大小反推',
    title: '【15-16 期末】由冲突缺失与命中反推 8KB Cache 数据块大小',
    question: `一个 8KB 直接映射 Cache 初始为空，依次访问 16 位字节地址：<code>0x779F, 0xA7FF, 0xB7DD, 0xA6FF, 0x7700, 0xA700, 0xC600, 0xA60F</code>。已知 <code>0xC600</code> 与 <code>0xA6FF</code> 冲突缺失，且整个序列只有 <code>0xA700</code> 命中。反推 Cache 块大小！`,
    solution: `1. <b>利用唯一命中 <code>0xA700</code></b>：此前访问过 <code>0xA7FF</code>，两者高 8 位相同（<code>0xA7</code>），低 8 位分别为 <code>0xFF</code> 和 <code>0x00</code>；要让 <code>0xA700</code> 命中 <code>0xA7FF</code> 调入的同一块，块大小必须 <b>≥ 256 字节（2⁸）</b>！<br>
    2. <b>利用冲突与未命中界定上限</b>：<code>0x7700</code> 与之前的 <code>0x779F</code> 同属 <code>0x77xx</code> 却未命中，说明期间被 <code>0xB7DD</code>（相差 <code>0x4000 = 16KB</code>，模 8KB 同余！）冲掉了；而 <code>0xA6FF</code> 没有冲掉 <code>0xA7FF</code>（说明 <code>0xA6xx</code> 与 <code>0xA7xx</code> 不在同一块），故块大小 <b>&lt; 512 字节</b>。<br>
    3. 综合上下界（且块大小必为 2 的幂），唯一解：<b>Cache 块大小 = 256 字节（2⁸ B）</b>（共 <code>8KB / 256B = 32</code> 行）。`
  }
];
