import { diagrams } from '../diagrams.js';

export const ch4Data = {
  id: 'ch4',
  title: '第 4 章 处理器：单周期与五级流水线',
  subtitle: '逻辑预备知识（ALU/锁存器/触发器）、单周期数据通路与控制信号全解、新指令扩展、五级流水线结构、三大冒险与解决机制',
  badges: [
    { text: '超级重点章节（分值最高）', type: 'must' },
    { text: '必背：单周期 & 流水线完整数据通路图 + 控制信号表', type: 'core' }
  ],
  sections: [
    {
      id: 'ch4-prep',
      title: '4.1 预备知识：ALU、组合/时序单元与时钟约束',
      html: `
        <ul>
          <li><b>1 位与 32 位 ALU 设计</b>：
            <ul>
              <li>输入信号：操作数 <code>a, b</code>、进位输入 <code>CarryIn</code>；输出信号：<code>Result</code>、进位输出 <code>CarryOut</code>、零标志 <code>Zero</code>（所有结果位做或非 NOR，用于 <code>beq</code> 判等）。</li>
              <li>控制信号：<code>Ainvert</code>、<code>Binvert</code>（减法时 <code>Binvert=1, CarryIn=1</code> 实现 <code>a + ~b + 1 = a - b</code>）、操作选择 <code>Operation (S1, S0)</code>（<code>00=AND, 01=OR, 10=ADD/SUB, 11=SLT</code>；<code>Ainvert=1, Binvert=1, Op=00</code> 实现 <code>NOR</code>）。</li>
            </ul>
          </li>
          <li><b>组合单元 vs 状态（时序）单元</b>：组合单元无记忆（与门、Mux、加法器、ALU）；状态单元存储状态（寄存器、寄存器组、存储器），在时钟控制下更新。</li>
          <li><b>电平敏感锁存器（Latch）vs 边沿触发器（Flip-Flop）</b>：
            <ul>
              <li><b>D 锁存器</b>：高电平时透明（输出随输入变），在互传数据时存在竞争冒险，必须满足<b>双向时钟约束</b>（高电平既不能太短也不能太长）。</li>
              <li><b>主-从边沿触发器</b>：仅在时钟上升沿/下降沿采样更新，消除了竞争，简化为<b>单向时钟约束</b>（时钟周期只需 ≥ 最长组合逻辑路径延迟），允许<b>同一周期内安全读写同一状态单元</b>。</li>
            </ul>
          </li>
          <li><b>寄存器组内部结构</b>：由 D 触发器阵列构成，含 2 个读端口（靠多路选择器选出 <code>rs1, rs2</code>）和 1 个写端口（靠译码器 + <code>RegWrite</code> 控制写入 <code>rd</code>）。</li>
        </ul>`
    },
    {
      id: 'ch4-single',
      title: '4.2 单周期 CPU：7 条核心指令数据通路与控制信号真值表',
      html: `
        <p>核心 7 条指令：4 条 R 型（<code>add, sub, and, or</code>）、2 条访存（<code>lw, sw</code>）、1 条分支（<code>beq</code>）。单周期内每个硬件单元只能使用一次，因此<b>指令存储器（I-Mem）和数据存储器（D-Mem）必须分离</b>，且需要独立加法器计算 <code>PC+4</code> 与分支目标地址。</p>
        <div class="table-wrapper" tabindex="0" role="region" aria-label="单周期主控单元信号真值表">
          <table>
            <thead>
              <tr><th>指令</th><th>ALUSrc</th><th>MemtoReg</th><th>RegWrite</th><th>MemRead</th><th>MemWrite</th><th>Branch</th><th>ALUOp1</th><th>ALUOp0</th></tr>
            </thead>
            <tbody>
              <tr><td><b>R-type</b></td><td>0 (读Reg2)</td><td>0 (ALU结果)</td><td>1</td><td>0</td><td>0</td><td>0</td><td>1</td><td>0</td></tr>
              <tr><td><b>lw</b></td><td>1 (立即数)</td><td>1 (D-Mem)</td><td>1</td><td>1</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
              <tr><td><b>sw</b></td><td>1 (立即数)</td><td>X (无关)</td><td>0</td><td>0</td><td>1</td><td>0</td><td>0</td><td>0</td></tr>
              <tr><td><b>beq</b></td><td>0 (读Reg2)</td><td>X (无关)</td><td>0</td><td>0</td><td>0</td><td>1</td><td>0</td><td>1</td></tr>
            </tbody>
          </table>
        </div>
        <div class="table-wrapper" tabindex="0" role="region" aria-label="两级译码：ALU 4位控制信号真值表">
          <table>
            <thead><tr><th>指令</th><th>ALUOp</th><th>funct7 (I[30])</th><th>funct3 (I[14:12])</th><th>ALU 动作</th><th>ALU Control</th></tr></thead>
            <tbody>
              <tr><td>lw / sw</td><td>00</td><td>X</td><td>XXX</td><td>add（基址+偏移）</td><td><code>0010</code></td></tr>
              <tr><td>beq</td><td>01</td><td>X</td><td>XXX</td><td>subtract（判 Zero）</td><td><code>0110</code></td></tr>
              <tr><td>R-type add</td><td>10</td><td>0000000 (0)</td><td>000</td><td>add</td><td><code>0010</code></td></tr>
              <tr><td>R-type sub</td><td>10</td><td>0100000 (1)</td><td>000</td><td>subtract</td><td><code>0110</code></td></tr>
              <tr><td>R-type and</td><td>10</td><td>0000000 (0)</td><td>111</td><td>AND</td><td><code>0000</code></td></tr>
              <tr><td>R-type or</td><td>10</td><td>0000000 (0)</td><td>110</td><td>OR</td><td><code>0001</code></td></tr>
            </tbody>
          </table>
        </div>
        <div class="callout warn">
          <strong>关键路径、单周期局限与“扩充新指令”大题套路</strong>
          <ul>
            <li><b>关键路径 = <code>lw</code></b>：<code>I-Mem(200ps) + Reg读(100ps) + ALU(200ps) + D-Mem(200ps) + Reg写(100ps) = 800ps</code>（sw 700ps、R 型 600ps、beq 500ps）。单周期被迫按 800ps 统一拍频，严重违背<b>“加快经常性事件”</b>原则。</li>
            <li><b>单周期扩展新指令（如 20-21 真题 <code>ss rs1, rs2, imm</code>）套路</b>：① 明确指令语义（数据源与目标）；② 在冲突处把 2:1 MUX 扩为 3:1 MUX 或新加 MUX；③ 补连线并写出所有控制信号取值。</li>
          </ul>
        </div>`
    },
    {
      id: 'ch4-pipeline',
      title: '4.3 五级流水线结构、性能公式与流水线寄存器',
      html: `
        ${diagrams.pipeline}
        <ul>
          <li><b>五阶段划分</b>：<b>IF</b>（取指，PC+4）→ <b>ID</b>（译码、读寄存器、主控生成所有控制信号）→ <b>EX</b>（ALU 执行/算地址）→ <b>MEM</b>（访问 D-Mem）→ <b>WB</b>（写回寄存器组）。</li>
          <li><b>流水线性能本质（重点辨析）</b>：
            <ul>
              <li>流水线提高的是<b>吞吐量</b>，<b>绝不减少单条指令的执行延迟</b>（单周期 800ps，5 级流水每段按最慢 200ps 定拍，单指令延迟反而变为 <code>5×200ps = 1000ps</code>，但每 200ps 就能完成 1 条指令，稳态加速比 = <code>800/200 = 4</code> 倍）。</li>
              <li><b>洗衣类比公式</b>：k 级平衡流水线执行 n 条指令耗时 <code>T = (k + n - 1) × Tc</code>，持续工作加速比趋近于 <code>k</code>；若各阶段时间不平衡，加速比受限于最慢阶段。</li>
            </ul>
          </li>
          <li><b>RISC-V 为何天生适合流水线</b>：① 所有指令定长 32 位（易于单周期取指译码，x86 变长 1~17 字节难译码）；② 格式少且规整（rs1/rs2 位置固定，译码与读寄存器可并行）；③ Load-Store 寻址（第 3 段算地址，第 4 段访存，无复杂内存间接寻址）。</li>
          <li><b>流水线寄存器（IF/ID、ID/EX、EX/MEM、MEM/WB）</b>：隔离相邻阶段、暂存数据，并像“带行李”一样把 <b>EX/MEM/WB 分组控制信号</b>以及<b>目的寄存器编号 <code>rd</code></b> 一路传递到 MEM/WB（否则 WB 会写错后面正在 ID 阶段的指令的 <code>rd</code>）。</li>
        </ul>`
    },
    {
      id: 'ch4-hazards',
      title: '4.4 流水线三大冒险：前递、双重冒险、Load-use 停顿与分支预测（重点大题）',
      html: `
        <div class="table-wrapper" tabindex="0" role="region" aria-label="流水线三大冒险深度总结">
          <table>
            <thead><tr><th>冒险类型</th><th>根源与典型场景</th><th>完整解决机制</th></tr></thead>
            <tbody>
              <tr>
                <td><b>结构冒险</b></td>
                <td>资源冲突（单存储器下第 4 周期 MEM 与 IF 争抢存储器；同周期读写寄存器组）</td>
                <td>① 分离 <b>I-Mem 与 D-Mem</b>（或 I-Cache/D-Cache）；<br>② 寄存器组采用<b>前半周期写、后半周期读</b>（消除 ID 读与 WB 写冲突）。</td>
              </tr>
              <tr>
                <td><b>数据冒险 (RAW)</b></td>
                <td>写后读相关：① ALU-ALU 相关；② <b>双重数据冒险</b>（连续两条指令写同一寄存器）；③ <b>Load-use 冒险</b>（<code>lw</code> 后紧跟使用其结果的指令）</td>
                <td>① <b>EX/MEM(10) 与 MEM/WB(01) 前递</b>（双重冒险优先取最新 EX/MEM 结果）；<br>② Load-use 无法时间倒流，靠 ID 段<b>冒险检测单元停顿 1 周期（插气泡 nop）+ 前递</b>；<br>③ 编译器<b>代码调度</b>填补空隙。</td>
              </tr>
              <tr>
                <td><b>控制冒险</b></td>
                <td>分支跳转结果未确定前，后续错误指令已入流水线造成冲刷（Flush）惩罚</td>
                <td>① <b>分支比较与目标加法器提前至 ID 段</b>（惩罚从 3 周期降至 1 周期；注意这会引入新的 ID 段数据冒险，需 EX/MEM→ID 前递或停顿）；<br>② <b>静态预测</b>（向后跳循环预测跳、向前 if 预测不跳）；<br>③ <b>动态预测</b>（1 位 / 2 位饱和计数器 BHT + 目标缓存 BTB）。</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="formula-box">【EX 阶段前递判断条件（ForwardA 控 rs1，ForwardB 控 rs2；00=正常寄存器，10=EX/MEM，01=MEM/WB）】
1) EX 冒险（优先）：
   EX/MEM.RegWrite AND (EX/MEM.Rd ≠ 0) AND (EX/MEM.Rd == ID/EX.Rs1 或 Rs2)  ⇒  Forward = 10
2) MEM 冒险（含双重数据冒险修正，仅当 EX 冒险不成立时转发）：
   MEM/WB.RegWrite AND (MEM/WB.Rd ≠ 0)
   AND NOT(EX/MEM.RegWrite AND EX/MEM.Rd ≠ 0 AND EX/MEM.Rd == ID/EX.Rs)
   AND (MEM/WB.Rd == ID/EX.Rs1 或 Rs2)                                     ⇒  Forward = 01

【ID 阶段 Load-Use 冒险检测与停顿动作】
条件：ID/EX.MemRead AND ((ID/EX.Rd == IF/ID.Rs1) OR (ID/EX.Rd == IF/ID.Rs2))
动作：① 将 ID/EX 控制信号清零（插入气泡 nop）；② 禁止更新 PC 与 IF/ID 寄存器（保持 1 周期重译）。</div>
        <ul>
          <li><b>1 位 vs 2 位分支预测器对比（重点简答）</b>：在嵌套循环的内层循环中，<b>1 位预测器在内层循环多次迭代且上轮以不跳退出时通常错 2 次</b>（末次退出循环错 1 次并翻转，下次重进循环第 1 次又错 1 次）；<b>2 位饱和计数器</b>（强跳/弱跳/弱不跳/强不跳）从强状态出发需连续两次反向结果才翻转；从弱状态出发一次即可。长循环中稳定在强跳后，通常只错在退出时。</li>
          <li><b>分支目标缓存（BTB）</b>：在 IF 阶段用 PC 查表，若命中且预测跳转，直接取目标地址，消除 1 周期目标计算延迟。</li>
        </ul>`
    },
    {
      id: 'ch4-schedule',
      title: '4.5 课件完整补充：代码调度消停顿、流水线时空图与谬误陷阱',
      html: `
        <details class="qa-item" open>
          <summary>课件经典例题：编译器代码调度（C: a = b + e; c = b + f; 从 13 周期优化至 11 周期）</summary>
          <div class="qa-body">
            <b>未调度（13 周期，2 次 Load-use 停顿）</b>：<br>
            <code>lw x1, 0(x0)</code> → <code>lw x2, 8(x0)</code> → <b>[停顿1]</b> → <code>add x3, x1, x2</code> → <code>sw x3, 24(x0)</code> → <code>lw x4, 16(x0)</code> → <b>[停顿2]</b> → <code>add x5, x1, x4</code> → <code>sw x5, 32(x0)</code>。<br>
            <b>调度后（11 周期，0 停顿）</b>：把无依赖的 <code>lw x4, 16(x0)</code> 提前到 <code>add x3, x1, x2</code> 之前，填补 <code>lw x2</code> 的延迟空隙，同时拉开 <code>lw x4</code> 与 <code>add x5</code> 的距离！
          </div>
        </details>
        <ul>
          <li><b>单周期流水线示意图 vs 多周期流水线示意图</b>：单周期图展示<b>某一特定时钟周期</b>内 5 条不同指令各自占用的硬件资源；多周期图（时空图）展示<b>随时间推进</b>每条指令依次经过 IF→ID→EX→MEM→WB 的过程。</li>
          <li><b>第 4 章谬误与陷阱</b>：① 认为“流水线很简单”——核心思想简单，但冒险检测、前递与异常冲刷细节极复杂；② 认为“流水线与工艺无关”——晶体管规模决定能否实现深流水线与预测；③ 复杂 ISA（如 VAX、IA-32 变长指令与副作用寻址）极大增加流水线实现开销（现代 x86 需在硬件内部将复杂指令拆解为类 RISC 的微操作 μops）。</li>
        </ul>`
    }
  ]
};
