export const formulasData = {
  id: 'formulas',
  title: '全书必背公式与速查表',
  subtitle: '考前 10 分钟快速过一遍所有核心计算公式、控制信号编码与关键参数',
  badges: [
    { text: '考前速背', type: 'must' },
    { text: '第 1 ~ 5 章全汇总', type: 'core' }
  ],
  sections: [
    {
      id: 'fm-ch123',
      title: '第 1 ~ 3 章核心公式速查',
      html: `
        <div class="formula-box">【第1章 性能与 Amdahl 定律】
• 性能 = 1 / 执行时间；  X 比 Y 快 n 倍 ⇔ Time(Y) / Time(X) = n
• CPU 时间 = IC × CPI × Tc = (IC × CPI) / f      （Tc = 1 / f）
• 加权平均 CPI = Σ (CPI_i × IC_i / IC)
• Amdahl 改进后时间 = 受影响时间 / n + 不受影响时间；  加速比上限 = 1 / (1 - p)

【第2章 补码与 RISC-V 编址】
• n 位补码范围：[-2^(n-1), 2^(n-1) - 1]；  求相反数：按位取反 + 1
• 字数组 A[i] 字节地址 = 基址 + 4 × i   （slli 左移 2 位）
• SB 型分支目标地址 = PC + imm[12:1] × 2 （PC 相对寻址）

【第3章 IEEE 754 与自定义浮点表示】
• 偏阶 Bias = 2^(k-1) - 1   （单精度 k=8 ⇒ 127；双精度 k=11 ⇒ 1023）
• 规格化数：x = (-1)^S × (1 + Fraction) × 2^(E - Bias)    （1 ≤ E ≤ 2^k - 2）
• 非规格化数：x = (-1)^S × (0 + Fraction) × 2^(1 - Bias)  （E = 0, M ≠ 0）
• 特殊值：E=0,M=0 ⇒ ±0；  E=全1,M=0 ⇒ ±∞；  E=全1,M≠0 ⇒ NaN</div>`
    },
    {
      id: 'fm-ch45',
      title: '第 4 ~ 5 章核心条件与公式速查',
      html: `
        <div class="formula-box">【第4章 流水线与冒险条件】
• 理想平衡 k 级流水线稳态加速比 ≈ k（提高吞吐量，不减单指令延迟）
• 单周期时钟周期 Tc = 最长指令关键路径（lw：I-Mem→Reg→ALU→D-Mem→Reg）
• EX 前递 (10)：EX/MEM.RegWrite ∧ (EX/MEM.Rd≠0) ∧ (EX/MEM.Rd == ID/EX.Rs)
• MEM 前递 (01)：MEM/WB.RegWrite ∧ (MEM/WB.Rd≠0) ∧ ¬(EX前递条件) ∧ (MEM/WB.Rd == ID/EX.Rs)
• Load-use 停顿：ID/EX.MemRead ∧ (ID/EX.Rd == IF/ID.Rs1 ∨ ID/EX.Rd == IF/ID.Rs2)

【第5章 Cache 与虚拟存储器】
• 块号 = ⌊字节地址 / 块大小(B)⌋；  直接映射行号 = 块号 mod 行数；  组相联组号 = 块号 mod 组数
• 32位地址划分：Offset = log₂(块字节数)，Index = log₂(组数/行数)，Tag = 32 - Index - Offset
• 命中判定：Valid == 1 AND Tag 相等
• AMAT = 命中时间 + 缺失率 × 缺失代价
• 实际 CPI = 基础 CPI + (I缺失率 + 访存指令比 × D缺失率) × 缺失代价
• 虚拟存储（4KB 页）：页内偏移 = 12 位（转换前后不变），虚页号 VPN → 查 TLB/页表 → 实页号 PPN</div>`
    }
  ]
};
