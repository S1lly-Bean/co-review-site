export const ch1Data = {
  id: 'ch1',
  title: '第 1 章 计算机抽象及相关技术',
  subtitle: '体系结构七大思想、软硬件抽象层次、性能指标（响应时间/吞吐量/MIPS）、CPU 时间与加权 CPI、Amdahl 定律与功耗墙',
  badges: [
    { text: '必考章节', type: 'must' },
    { text: '高频大题：CPU时间 / 加权CPI / Amdahl定律', type: 'core' }
  ],
  sections: [
    {
      id: 'ch1-ideas',
      title: '1.1 计算机体系结构中的 7 个伟大思想（高频选择/简答）',
      html: `
        <div class="table-wrapper" tabindex="0" role="region" aria-label="计算机体系结构七个伟大思想">
          <table>
            <thead><tr><th>伟大思想</th><th>核心含义</th><th>全书典型体现</th></tr></thead>
            <tbody>
              <tr><td><b>1. 使用抽象简化设计</b></td><td>隐藏底层实现细节，为上层提供清晰统一的接口</td><td>指令集架构 ISA（硬/软件交界面）、高级语言→汇编→机器码</td></tr>
              <tr><td><b>2. 加快经常性事件</b></td><td>遵循二八/一九定律，优先优化高频路径</td><td>立即数操作数、单周期因被慢指令 lw 拖累而被流水线取代</td></tr>
              <tr><td><b>3. 通过并行提高性能</b></td><td>同时执行多个独立操作（任务级/数据级/指令级）</td><td>多核处理器、增加处理器/流水线副本、SIMD 向量运算</td></tr>
              <tr><td><b>4. 通过流水线提高性能</b></td><td>将单条指令拆分为多阶段重叠执行，提高吞吐量</td><td>RISC-V 五级流水线（IF / ID / EX / MEM / WB）</td></tr>
              <tr><td><b>5. 通过预测提高性能</b></td><td>提前猜测执行方向，猜错时回滚冲刷</td><td>动态分支预测（1位/2位饱和计数器、BHT / BTB）</td></tr>
              <tr><td><b>6. 存储层次</b></td><td>顶部小而快、底部大而便宜，利用局部性营造“大而快”假象</td><td>寄存器 ↔ L1/L2 Cache(SRAM) ↔ 主存(DRAM) ↔ 磁盘(辅存)</td></tr>
              <tr><td><b>7. 通过冗余提高可靠性</b></td><td>增加硬件或信息备份以检测并纠正错误</td><td>RAID 磁盘阵列、ECC / 奇偶校验 / 海明码</td></tr>
            </tbody>
          </table>
        </div>
        <div class="callout">
          <strong>真题易错辨析</strong>
          “在处理器中增加一条独立的流水线（双发射/多核）”体现的是<b>通过并行提高性能</b>；而“把一条指令拆分为 5 个阶段重叠执行”才是<b>通过流水线提高性能</b>。
        </div>`
    },
    {
      id: 'ch1-layers',
      title: '1.2 程序之下：软硬件层次、ISA/ABI 与计算机组件',
      html: `
        <ul>
          <li><b>软件三层结构</b>：
            <ul>
              <li><b>应用软件</b>：用高级语言（C/C++/Java/Python）编写，贴近问题领域，兼顾生产力与可移植性。</li>
              <li><b>系统软件</b>：<b>编译器</b>（将高级语言翻译为汇编/机器码）与<b>操作系统（OS）</b>（管理 I/O、内存与存储、任务调度和资源共享）。</li>
              <li><b>硬件</b>：处理器（CPU）、主存、I/O 控制器与外设。</li>
            </ul>
          </li>
          <li><b>代码转换层次</b>：高级语言 → 汇编语言（机器指令的助记符文本）→ 硬件表示（二进制机器码，指令和数据均以二进制位存储）。</li>
          <li><b>关键接口定义</b>：
            <ul>
              <li><b>指令集架构（ISA）</b>：硬件与底层软件之间的交界面，包含指令、寄存器、寻址、存储访问与异常等规范。</li>
              <li><b>应用程序二进制接口（ABI）</b>：ISA + 操作系统提供的系统软件接口（保证编译后的二进制程序跨同构机器兼容）。</li>
            </ul>
          </li>
          <li><b>CPU 内部三大部件</b>：<b>数据通路</b>（ALU、寄存器组、多路选择器，执行数据运算与传输）、<b>控制器</b>（根据指令产生控制信号指挥数据通路与存储器）、<b>Cache</b>（高速小型 SRAM 缓存）。</li>
          <li><b>存储器易失性对比</b>：主存（DRAM，<b>易失性</b>，断电丢失）vs 辅存（磁盘/闪存/SSD/光盘，<b>非易失性</b>）。</li>
        </ul>`
    },
    {
      id: 'ch1-perf',
      title: '1.3 性能定义：响应时间、吞吐量与相对性能',
      html: `
        <ul>
          <li><b>响应时间（执行时间 / 延迟）</b>：从开始到完成单个任务所需的总时间。</li>
          <li><b>吞吐量（带宽）</b>：单位时间内完成的任务总数（例如客机“载客量 × 航速”为客户吞吐量，航速决定单次响应时间）。</li>
          <li><b>硬件改动对两者的影响（高频考题）</b>：
            <ul>
              <li>将处理器换成<b>更快的型号</b> → <b>响应时间减少</b>，同时<b>吞吐量提高</b>。</li>
              <li>增加<b>更多同型号处理器</b>处理独立任务 → <b>吞吐量提高</b>，单个任务的响应时间基本不变。</li>
            </ul>
          </li>
          <li><b>运行时间（墙钟时间）vs CPU 时间</b>：运行时间 = 用户 CPU 时间 + 系统 CPU 时间 + I/O 等待 + 其他进程占用 + 空闲时间；衡量处理器本身性能时通常关注<b>用户 CPU 时间</b>。</li>
        </ul>
        <div class="formula-box">性能 = 1 / 执行时间
“机器 X 比机器 Y 快 n 倍”  ⇔  性能(X) / 性能(Y) = 执行时间(Y) / 执行时间(X) = n</div>`
    },
    {
      id: 'ch1-cpu-time',
      title: '1.4 CPU 性能铁三角：IC、CPI、时钟周期与 MIPS（必考大题）',
      html: `
        <div class="formula-box">时钟周期 Tc = 1 / 时钟频率 f     （例：4 GHz ⇒ Tc = 0.25 ns = 250 ps；100 MHz ⇒ Tc = 10 ns）
CPU 时钟周期数 = 指令数 (IC) × CPI
CPU 时间 = CPU 时钟周期数 × Tc = (IC × CPI) / f
加权平均 CPI = (Σ CPI_i × IC_i) / IC = Σ (CPI_i × 占比_i)
MIPS（每秒百万条指令）= IC / (执行时间 × 10^6) = f / (CPI × 10^6)   （f 单位 Hz）</div>
        <div class="table-wrapper" tabindex="0" role="region" aria-label="影响CPU性能的四大因素">
          <table>
            <thead><tr><th>因素</th><th>决定/影响 IC</th><th>决定/影响 CPI</th><th>决定/影响 Tc</th><th>说明</th></tr></thead>
            <tbody>
              <tr><td><b>算法</b></td><td>✅</td><td>✅（可能）</td><td>—</td><td>决定操作总数及操作类型分布</td></tr>
              <tr><td><b>编程语言</b></td><td>✅</td><td>✅</td><td>—</td><td>语言特性决定生成的指令条数与种类</td></tr>
              <tr><td><b>编译器</b></td><td>✅</td><td>✅</td><td>—</td><td>代码优化减少指令数或选用低 CPI 指令</td></tr>
              <tr><td><b>指令集架构（ISA）</b></td><td>✅</td><td>✅</td><td>✅</td><td>直接影响指令编码、硬件复杂度与关键路径</td></tr>
            </tbody>
          </table>
        </div>
        <details class="qa-item" open>
          <summary>例题 1（课件原题）：已知 A 机主频 2GHz、耗时 10s；设计 B 机耗时 6s，但周期数为 A 的 1.2 倍，求 B 主频</summary>
          <div class="qa-body">
            1. <code>Cycles_A = 10s × 2×10⁹ Hz = 20×10⁹</code>。<br>
            2. <code>Cycles_B = 1.2 × 20×10⁹ = 24×10⁹</code>。<br>
            3. <code>f_B = Cycles_B / 6s = 4×10⁹ Hz = <b>4 GHz</b></code>。
          </div>
        </details>
        <details class="qa-item">
          <summary>例题 2（19-20 真题同源）：4GHz 处理器执行整数(4.5M, CPI=1)、访存(3.2M, CPI=2)、浮点(1.5M, CPI=2)、分支(0.8M, CPI=2)，求有效 CPI、MIPS 与执行时间</summary>
          <div class="qa-body">
            1. 总指令数 <code>IC = (4.5 + 3.2 + 1.5 + 0.8)×10⁶ = 10×10⁶</code> 条。<br>
            2. 总时钟周期数 <code>= (4.5×1 + 3.2×2 + 1.5×2 + 0.8×2)×10⁶ = 15.5×10⁶</code>。<br>
            3. 有效 <code>CPI = 15.5 / 10 = <b>1.55</b></code>。<br>
            4. <code>MIPS = 4000 MHz / 1.55 ≈ <b>2580.65 MIPS</b></code>。<br>
            5. 执行时间 <code>= 15.5×10⁶ / (4×10⁹) = <b>3.875 ms</b></code>。
          </div>
        </details>`
    },
    {
      id: 'ch1-amdahl',
      title: '1.5 Amdahl 定律、功耗墙与性能评估陷阱',
      html: `
        <div class="formula-box">改进后的执行时间 T_new = (受改进影响的时间 T_affected / 改进倍数 n) + 不受影响的时间 T_unaffected
总体加速比 S = T_old / T_new = 1 / [(1 - p) + p / n]    （p = T_affected / T_old 为可改进比例）
极限加速比（当 n → ∞）：S_max = 1 / (1 - p)</div>
        <ul>
          <li><b>推论（加快经常性事件）</b>：优化占比很小的部件几乎无法提升总体性能；若某程序总时间 100s，乘法占 80s（p=0.8），则总体加速比永远严格小于 <code>1/(1-0.8) = 5</code> 倍。</li>
          <li><b>功耗墙（Power Wall）</b>：动态功耗 <code>P ∝ C × V² × f</code>。过去靠不断提频提升性能，但电压难以继续降低导致功耗与散热达到物理瓶颈，迫使处理器转向<b>多核并行</b>时代。</li>
          <li><b>性能评估常见陷阱</b>：① 仅用主频或 MIPS 比较不同 ISA 的机器（指令集不同，相同任务的 IC 不同，MIPS 越高不一定越快）；② 仅凭算法复杂度相同断言运行时间相同（忽略常数因子与 Cache 局部性）。</li>
        </ul>`
    }
  ]
};
