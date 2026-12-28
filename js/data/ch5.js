import { diagrams } from '../diagrams.js';

export const ch5Data = {
  id: 'ch5',
  title: '第 5 章 大而快：层次化存储（Cache 与虚拟存储）',
  subtitle: '局部性原理、主存带宽优化、存储层次四大问题、Cache 映射/替换/写策略/AMAT/3C缺失、虚拟存储器/页表/TLB 快慢表法（海明码不考）',
  badges: [
    { text: '重点章节', type: 'must' },
    { text: '高频大题：Cache 命中追踪 / AMAT / TLB+页表+Cache 联查', type: 'core' },
    { text: '海明码 SEC/DED：不考', type: 'skip' }
  ],
  sections: [
    {
      id: 'ch5-hierarchy',
      title: '5.1 局部性原理、存储技术对比与主存带宽优化',
      html: `
        <ul>
          <li><b>局部性原理（存储层次存在的基石）</b>：
            <ul>
              <li><b>时间局部性</b>：刚被访问过的数据/指令很快会被再次访问（如循环体指令、循环累加变量）。</li>
              <li><b>空间局部性</b>：与刚访问地址相邻的数据很快会被访问（如顺序指令流、数组按行连续遍历）。<b>陷阱</b>：C 语言二维数组按行存储，若按列遍历（大步幅）会严重破坏空间局部性、暴增 Cache 缺失率！</li>
            </ul>
          </li>
          <li><b>三大存储技术参数</b>：SRAM（Cache，<code>0.5~2.5 ns</code>，每比特 6 管，贵且小）→ DRAM（主存，<code>50~70 ns</code>，电容存储需刷新，密度高便宜）→ 磁盘（辅存，<code>5~20 ms</code>，极便宜大容量）。</li>
          <li><b>提高主存带宽的三种组织（4 字/块，传地址 1 周期、访 DRAM 15 周期、传数据 1 周期）</b>：
            <ul>
              <li>单体单字宽：缺失代价 = <code>1 + 4×15 + 4×1 = 65</code> 周期，带宽 = <code>16B / 65 = 0.25 B/cycle</code>。</li>
              <li>单体 4 字宽：缺失代价 = <code>1 + 15 + 1 = 17</code> 周期，带宽 = <code>0.94 B/cycle</code>（总线与 MUX 贵）。</li>
              <li><b>4 体交叉存储（Interleaved）</b>：4 个存储体并行读、串行传，缺失代价 = <code>1 + 15 + 4×1 = 20</code> 周期，带宽 = <code>0.8 B/cycle</code>（性价比高）。</li>
            </ul>
          </li>
        </ul>
        <div class="table-wrapper" tabindex="0" role="region" aria-label="存储层次四大通用问题横向对比">
          <table>
            <thead><tr><th>四大通用问题</th><th>高速缓存（Cache ↔ 主存）</th><th>虚拟存储器（主存 ↔ 磁盘）</th></tr></thead>
            <tbody>
              <tr><td><b>1. 放置（放哪）</b></td><td>直接映射 / N 路组相联 / 全相联</td><td><b>全相联</b>（最小化极昂贵的缺页率）</td></tr>
              <tr><td><b>2. 识别（怎么找）</b></td><td>索引定位 + 硬件比较器比 Tag（查 1 / N / 全行）</td><td><b>页表</b>（VPN 直接索引）+ <b>TLB 快表</b>加速</td></tr>
              <tr><td><b>3. 替换（换谁）</b></td><td>优先空行，否则 LRU（2/4路）或随机（高相联）</td><td>操作系统借助<b>引用位（Use bit）</b>实现近似 LRU</td></tr>
              <tr><td><b>4. 写策略</b></td><td>写直达(+写缓冲) 或 写回(+脏位+写缓冲)</td><td><b>只能用写回</b>（写磁盘需数百万周期，写直达不可行）</td></tr>
            </tbody>
          </table>
        </div>`
    },
    {
      id: 'ch5-cache-map',
      title: '5.2 Cache 三种映射方式、地址划分与经典序列对比（重点大题）',
      html: `
        ${diagrams.cacheVm}
        <div class="formula-box">【32位物理地址划分（按字节编址）】
• 块内偏移 Offset 位数 = log₂(块大小，单位字节)
• 索引 Index 位数 = log₂(组数)   （直接映射组数=总行数；N路组相联组数=总行数/N；全相联组数=1，无Index）
• 标志位 Tag 位数 = 总地址位数 - Index 位数 - Offset 位数
• 命中判定：Valid == 1  AND  Cache行Tag == 地址Tag
• 字节地址 → 块号：块号 = ⌊字节地址 / 块大小(B)⌋；  组号 = 块号 mod 组数</div>
        <details class="qa-item" open>
          <summary>课件经典对比题：4 行 Cache，访问主存块序列 0, 8, 0, 6, 8，三种映射命中情况对比</summary>
          <div class="qa-body">
            • <b>直接映射</b>（mod 4）：0(组0 Miss) → 8(组0 Miss 挤掉0) → 0(组0 Miss 挤掉8) → 6(组2 Miss) → 8(组0 Miss 挤掉0) ⇒ <b>0 次命中（严重颠簸）</b>。<br>
            • <b>2 路组相联</b>（2 组，mod 2，LRU）：0(组0 Miss) → 8(组0 Miss，组0满[0,8]) → 0(组0 <b>Hit</b>，LRU序[8,0]) → 6(组0 Miss 替掉8，[0,6]) → 8(组0 Miss 替掉0，[6,8]) ⇒ <b>1 次命中</b>。<br>
            • <b>全相联</b>（4 行任意放）：0(Miss) → 8(Miss) → 0(<b>Hit</b>) → 6(Miss) → 8(<b>Hit</b>) ⇒ <b>2 次命中</b>。
          </div>
        </details>
        <div class="callout warn">
          <strong>高频易错陷阱</strong>
          1. <b>字节编址 vs 字编址</b>：32B 直接映射、4B/块（共 8 块），<b>字节地址 36</b> ⇒ 块号 <code>⌊36/4⌋=9 ⇒ 9 mod 8 = 1</code>；<b>字地址 36</b> ⇒ 块号直接为 <code>36 ⇒ 36 mod 8 = 4</code>！<br>
          2. <b>块大小权衡（简答必背）</b>：增大块大小利用空间局部性可降低强制缺失；但总容量固定时块数变少会加剧冲突缺失，且增加单次缺失代价（可用<b>提前重启 / 关键字优先</b>缓解），超过阈值后缺失率反而升高。
        </div>`
    },
    {
      id: 'ch5-write-perf',
      title: '5.3 Cache 写策略、3C 缺失、AMAT 与多级 Cache 计算',
      html: `
        <div class="grid-2">
          <div class="callout">
            <strong>写直达（Write-Through）+ 写缓冲（Write Buffer）</strong>
            写命中时同时写 Cache 与主存（一致性好、替换简单）；加 <b>Write Buffer</b> 暂存待写主存的数据，CPU 不必停顿（仅缓冲满时停顿）。写缺失常配<b>写不分配（Write-no-allocate）</b>。
          </div>
          <div class="callout success">
            <strong>写回（Write-Back）+ 脏位（Dirty Bit）+ 写缓冲</strong>
            写命中只改 Cache 并置 <code>Dirty=1</code>；替换时若 <code>Dirty=0</code> 直接丢弃（省去访存），若 <code>Dirty=1</code> 才写回主存；加 <b>Write Buffer</b> 可先将脏块移出到缓冲，立即调入新块缩短等待。写缺失常配<b>写分配（Write-allocate）</b>。
          </div>
        </div>
        <div class="formula-box">AMAT（平均存储访问时间）= 命中时间 + 缺失率 × 缺失代价
单级 Cache 实际 CPI = 基础 CPI + (I缺失率 + 访存指令占比 × D缺失率) × 缺失代价
二级 Cache 实际 CPI = 基础 CPI + L1缺失率 × L2命中代价 + 全局缺失率(到主存) × 主存缺失代价</div>
        <div class="table-wrapper" tabindex="0" role="region" aria-label="3C缺失与Cache设计权衡表">
          <table>
            <thead><tr><th>设计变化</th><th>改善的 3C 缺失类型</th><th>可能带来的性能负面影响</th></tr></thead>
            <tbody>
              <tr><td><b>增加 Cache 总容量</b></td><td>减少<b>容量缺失</b></td><td>硬件变大，可能延长命中访问时间</td></tr>
              <tr><td><b>提高相联度（如 1→2→4路）</b></td><td>减少<b>冲突缺失</b>（全相联无冲突缺失）</td><td>增加比较器与 MUX，可能延长命中时间（且收益递减）</td></tr>
              <tr><td><b>增大数据块大小</b></td><td>减少<b>强制缺失（冷启动）</b></td><td>增加缺失代价；块过大导致块数过少反而增加冲突缺失</td></tr>
            </tbody>
          </table>
        </div>
        <p><b>多级 Cache 分工</b>：<b>L1 Cache</b> 侧重<b>最小命中时间</b>（容量小、块小）；<b>L2 Cache</b> 侧重<b>低缺失率</b>（容量大、块大），减少访问慢速主存的次数。</p>`
    },
    {
      id: 'ch5-vm',
      title: '5.4 虚拟存储器、页表、缺页故障与 TLB 快慢表法（重点）',
      html: `
        <ul>
          <li><b>基本概念</b>：主存充当磁盘的 Cache，由 <b>CPU 硬件 + 操作系统</b>共同管理。传输单位叫<b>页（Page，常用 4KB ⇒ 页内偏移 12 位）</b>；缺失叫<b>缺页故障（Page Fault）</b>，调用 OS <b>中断服务程序</b>处理。</li>
          <li><b>虚实地址转换核心规则</b>：虚拟地址 = <code>VPN | VPO</code>，物理地址 = <code>PPN | PPO</code>。<b>只转换页号（VPN → PPN），页内偏移完全不变（VPO == PPO）！</b></li>
          <li><b>页表（Page Table）</b>：位于物理内存中，CPU 中的<b>页表寄存器</b>指向页表基址。页表<b>天然按虚拟页号 VPN 顺序数组索引</b>（不需要在表项中存 VPN 标签）。每个页表项（PTE）含：有效位（Valid）、引用位（Referenced）、脏位（Dirty）、保护位，以及物理页号 PPN（若不在内存则存磁盘交换区地址）。</li>
          <li><b>TLB（快表）与快慢表法（必背流程）</b>：
            <ol>
              <li>TLB 是位于 CPU 内部、缓存近期常用 PTE 的高速相联存储器（典型 16~512 项，命中 0.5~1 周期），比页表项<b>多一个标签字段（Tag = VPN 或其高位）</b>。</li>
              <li><b>快慢表法检索流程</b>：在本课的并行查询模型中，用虚拟页号同时检索 TLB 与内存页表；若 <b>TLB 命中</b>，立刻拼出物理地址并<b>中止慢表访问</b>；若 <b>TLB 缺失</b>，等待页表查出 PTE 填入 TLB；若页表有效位为 0（<b>缺页故障</b>），触发异常由 OS 从磁盘调页（若被替换页脏位=1 先写回磁盘）、更新页表与 TLB，最后重启故障指令。</li>
            </ol>
          </li>
          <li><b>TLB + 页表 + 物理标签 Cache 联查</b>：先经 TLB/页表把虚拟地址转为物理地址，再用物理地址拆出 <code>Tag | Index | Offset</code> 查 Cache（若用虚拟标签 Cache 会产生“别名/多义性”问题）。</li>
          <li><b>存储保护</b>：依赖硬件提供<b>内核管理模式</b>、特权指令（仅内核态可改页表）与系统调用异常（RISC-V <code>ecall</code>）。</li>
        </ul>`
    },
    {
      id: 'ch5-extra',
      title: '5.5 课件完整补充：相联度收益递减、FastMATH 实例与多核陷阱',
      html: `
        <ul>
          <li><b>提高相联度的收益递减（SPEC2000 仿真，64KB D-Cache，16 字/块）</b>：1 路（直接映射）缺失率 <b>10.3%</b> → 2 路 <b>8.6%</b> → 4 路 <b>8.3%</b> → 8 路 <b>8.1%</b>。可见从 1 路升到 2 路收益最大，超过 4~8 路后收益极小但比较器开销剧增。</li>
          <li><b>分离式 Cache 实例（Intrinsity FastMATH）</b>：12 段流水线每周期同时取指和访存，必须采用分离式 <b>16KB I-Cache + 16KB D-Cache</b>（各 256 块 × 16 字/块），SPEC2000 缺失率：I-Cache 0.4%，D-Cache 11.4%，加权平均 3.2%。</li>
          <li><b>第 5 章多核与虚拟化陷阱</b>：① 共享 L2/L3 Cache 的多核处理器，若相联度低于核心数，极易因多核竞争引发严重冲突缺失；② 对乱序执行处理器（非阻塞 Cache），单纯用 AMAT 评估性能不准确；③ 用“段”扩展地址（如 80286）会导致地址计算复杂且碎片化；④ 虚拟机监视器（VMM）要求 ISA 支持虚拟化（所有敏感指令必须是特权指令）。</li>
        </ul>`
    }
  ]
};
