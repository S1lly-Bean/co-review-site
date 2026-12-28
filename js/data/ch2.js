import { diagrams } from '../diagrams.js';

export const ch2Data = {
  id: 'ch2',
  title: '第 2 章 指令：计算机的语言（RISC-V）',
  subtitle: '三大设计原则、32 个寄存器约定、大小端与内存对齐、补码与符号扩展、6 种指令编码格式、4 种寻址、大立即数、分支循环、过程调用栈帧与数组/指针',
  badges: [
    { text: '建议复习', type: 'must' },
    { text: '高频大题：RISC-V 汇编编程 / 指令编码 / 过程栈帧', type: 'core' }
  ],
  sections: [
    {
      id: 'ch2-principles',
      title: '2.1 RISC-V 核心特性、三大设计原则与 32 个通用寄存器',
      html: `
        <div class="callout">
          <strong>三大硬件设计原则（简答/选择必背）</strong>
          1. <b>简单源于规整</b>：所有算术指令统一为 3 操作数（2 源 1 目的），rs1/rs2/rd/opcode 在各格式中位置高度固定。<br>
          2. <b>更少则更快</b>：通用寄存器仅设 32 个（<code>x0~x31</code>，每寄存器 32 位 = 1 字；64 位架构为双字），比主存快几个数量级。<br>
          3. <b>优秀的设计需要适当的折中</b>：采用少量相似的指令格式（R/I/S/SB/U/UJ），在译码复杂度与统一 32 位定长指令之间折中。
        </div>
        <div class="table-wrapper" tabindex="0" role="region" aria-label="RISC-V 32个通用寄存器ABI约定">
          <table>
            <thead><tr><th>寄存器</th><th>ABI 别名</th><th>功能用途</th><th>调用保存责任</th></tr></thead>
            <tbody>
              <tr><td><code>x0</code></td><td><code>zero</code></td><td>硬件常量 0（写入无效）</td><td>恒为 0</td></tr>
              <tr><td><code>x1</code></td><td><code>ra</code></td><td>返回地址（Return Address）</td><td>调用者保存（非叶过程必须压栈！）</td></tr>
              <tr><td><code>x2</code></td><td><code>sp</code></td><td>栈指针（指向栈顶，向低地址增长）</td><td>被调用者保存</td></tr>
              <tr><td><code>x3 / x4</code></td><td><code>gp / tp</code></td><td>全局指针（静态数据段）/ 线程指针</td><td>全局维护</td></tr>
              <tr><td><code>x5–x7, x28–x31</code></td><td><code>t0–t6</code></td><td>临时/暂存寄存器</td><td><b>不由被调用者保存</b>（Caller-saved）</td></tr>
              <tr><td><code>x8</code></td><td><code>fp / s0</code></td><td>帧指针 / 保存寄存器</td><td>被调用者保存（Callee-saved）</td></tr>
              <tr><td><code>x9, x18–x27</code></td><td><code>s1–s11</code></td><td>保存寄存器（存放跨调用变量）</td><td><b>若使用，被调用者必须入栈保存并恢复</b></td></tr>
              <tr><td><code>x10–x11</code></td><td><code>a0–a1</code></td><td>函数参数 / 返回值</td><td>调用者保存</td></tr>
              <tr><td><code>x12–x17</code></td><td><code>a2–a7</code></td><td>函数参数（超过 8 个走栈传递）</td><td>调用者保存</td></tr>
            </tbody>
          </table>
        </div>`
    },
    {
      id: 'ch2-operands',
      title: '2.2 内存编址、大小端序、补码表示与符号扩展',
      html: `
        <ul>
          <li><b>Load-Store 架构</b>：典型 RISC 特征——<b>只有加载（lw/lb/lh）和存储（sw/sb/sh）指令能访问主存</b>，所有算术逻辑指令的操作数只能在寄存器或立即数中。</li>
          <li><b>按字节编址与字偏移</b>：每个地址标识 1 字节（8 位）；1 字（word）= 4 字节，1 双字（doubleword）= 8 字节。字数组元素 <code>A[i]</code> 的字节偏移 = <code>4 × i</code>（汇编用 <code>slli reg, i, 2</code>）。</li>
          <li><b>小端序 vs 大端序</b>：<b>本课示例采用小端序</b>（最低有效字节 LSB 存于最低地址）；大端序（如网络字节序）将最高有效字节 MSB 存于最低地址。</li>
          <li><b>普通算术立即数与访存偏移</b>：无论常数（<code>addi</code>）还是内存偏移量（<code>lw/sw</code>），立即数字段均按<b>二进制补码</b>编码，硬件使用时符号扩展到寄存器位宽。移位量等特殊字段不套用此规则。</li>
        </ul>
        <div class="formula-box">n 位无符号整数范围：0 ~ (2^n - 1)             （32位：0 ~ 4,294,967,295）
n 位二进制补码范围：-2^(n-1) ~ +(2^(n-1) - 1) （32位：-2,147,483,648 ~ +2,147,483,647）
补码真值：x = -x_(n-1)·2^(n-1) + Σ(i=0..n-2) x_i·2^i
求相反数：按位取反再加 1（注意最小负数 -2^(n-1) 无法表示其相反数）
特殊值（32位）：0 = 0x00000000； -1 = 0xFFFFFFFF； 最小负数 = 0x80000000； 最大正数 = 0x7FFFFFFF</div>
        <ul>
          <li><b>符号扩展 vs 零扩展</b>：有符号加载 <code>lb / lh</code> 将最高位复制到高位；无符号加载 <code>lbu / lhu</code> 高位补 0。</li>
          <li><b>十六进制速转</b>：每 4 位二进制对应 1 位十六进制（<code>0~9, a~f</code>），如 <code>0xeca86420</code>。</li>
        </ul>`
    },
    {
      id: 'ch2-formats',
      title: '2.3 六种指令编码格式、四种寻址方式与大立即数/跳转范围',
      html: `
        ${diagrams.riscvFormats}
        <div class="table-wrapper" tabindex="0" role="region" aria-label="RISC-V 指令分类速查">
          <table>
            <thead><tr><th>指令类别</th><th>常用指令</th><th>格式</th><th>核心说明</th></tr></thead>
            <tbody>
              <tr><td>算术运算</td><td><code>add, sub</code> / <code>addi</code></td><td>R / I</td><td><code>addi</code> 12 位有符号立即数范围 <code>[-2048, +2047]</code></td></tr>
              <tr><td>逻辑与移位</td><td><code>and, or, xor, slli, srli, srai</code></td><td>R / I</td><td><code>and</code> 掩码清零，<code>or</code> 置 1，<code>xor -1</code> 取反；<code>slli i</code> 等价 <code>×2^i</code></td></tr>
              <tr><td>访存指令</td><td><code>lw, lh, lb, lbu</code> / <code>sw, sh, sb</code></td><td>I / S</td><td>基址寻址：地址 = <code>rs1 + sext(imm12)</code>；S 型拆分 imm 以固定 rs1/rs2 位置</td></tr>
              <tr><td>条件分支</td><td><code>beq, bne, blt, bge, bltu, bgeu</code></td><td>SB</td><td>PC 相对寻址：目标 = <code>PC + imm[12:1]×2</code>，范围 <b>±4KB</b>（<code>[-4096, +4094]</code>）</td></tr>
              <tr><td>无条件跳转</td><td><code>jal rd, L</code> / <code>jalr rd, imm(rs1)</code></td><td>UJ / I</td><td><code>jal</code> 存 <code>PC+4</code> 到 <code>rd</code> 并跳 <code>PC+imm[20:1]×2</code>（范围 <b>±1MB</b>）；<code>jalr</code> 用于返回与长跳转</td></tr>
              <tr><td>高位立即数</td><td><code>lui rd, imm20</code></td><td>U</td><td>将 20 位立即数放入 <code>rd[31:12]</code>，低 12 位清零</td></tr>
            </tbody>
          </table>
        </div>
        <div class="callout warn">
          <strong>高频真题考点：构造 32 位大常数（<code>lui + addi</code> 负数补偿陷阱！）</strong>
          要把 <code>0x20014924</code> 存入 <code>x19</code>：低 12 位 <code>0x924</code> 的最高位（bit 11）为 <b>1</b>，执行 <code>addi</code> 时会被符号扩展为负数（等价于 <code>0xFFFFF924 = 0x924 - 0x1000</code>）！因此 <code>lui</code> 必须给高 20 位 <b>加 1</b>：<br>
          <code>lui x19, 0x20015</code>（得 <code>0x20015000</code>）→ <code>addi x19, x19, -1756</code>（即 <code>0x924</code> 补码，相减得 <code>0x20014924</code>）。
        </div>
        <ul>
          <li><b>四大寻址方式总结</b>：① 立即数寻址（<code>addi</code>）；② 寄存器寻址（<code>add</code>）；③ 基址寻址（<code>lw/sw</code>，寄存器+偏移）；④ PC 相对寻址（<code>beq/jal</code>，PC+偏移×2）。</li>
        </ul>`
    },
    {
      id: 'ch2-proc',
      title: '2.4 分支循环、过程调用栈帧、内存布局与数组 vs 指针',
      html: `
        <ul>
          <li><b>基本块（Basic Block）</b>：除末尾外无分支、除开头外无分支目标的指令序列，是编译器优化与流水线调度的基本单位。</li>
          <li><b>过程调用 6 步标准流程</b>：① 参数放入 <code>x10–x17</code> → ② <code>jal x1, Proc</code> 跳转并存返回地址 → ③ 压栈分配帧（<code>addi sp, sp, -4k</code>）保存寄存器 → ④ 执行过程体 → ⑤ 返回值放 <code>x10–x11</code> → ⑥ 出栈恢复寄存器，<code>jalr x0, 0(x1)</code> 返回。</li>
          <li><b>叶过程 vs 非叶过程</b>：叶过程不再调用子函数，无需保存 <code>x1</code>；<b>非叶过程（如递归 <code>fact</code>、<code>power</code>、<code>sort</code> 调 <code>swap</code>）</b>必须将 <code>x1</code> 及调用后仍需使用的参数/保存寄存器压栈保存。</li>
          <li><b>程序内存布局（低地址 → 高地址）</b>：<code>Text</code>（代码段）→ <code>Static Data</code>（全局变量/静态变量，<code>x3/gp</code> 指向）→ <code>Heap</code>（动态堆，向上增长）← 空闲区 → <code>Stack</code>（栈，从高地址向下增长，<code>x2/sp</code> 指向栈顶）。</li>
          <li><b>数组 vs 指针优化</b>：数组索引版循环内每次需做 <code>i*4 + base</code>（移位+加法）；指针版直接 <code>p += 4</code> 步进，减少循环内指令数（现代编译器可自动将数组优化为指针强度削减）。</li>
        </ul>
        <details class="qa-item">
          <summary>完整汇编范例：if-else、while 循环与字符串复制 strcpy</summary>
          <div class="qa-body">
<pre><code># 1) if (i == j) f = g + h; else f = g - h;  (f~j 在 x19~x23)
      bne  x22, x23, Else
      add  x19, x20, x21
      beq  x0, x0, Exit
Else: sub  x19, x20, x21
Exit:

# 2) strcpy(char x[], char y[])  (x=x10, y=x11, i=x19)
strcpy: addi sp, sp, -4
        sw   x19, 0(sp)       # 保存寄存器 x19 入栈
        add  x19, x0, x0      # i = 0
L1:     add  x5, x19, x11     # &amp;y[i]（char 为 1 字节，无需乘 4）
        lbu  x6, 0(x5)        # x6 = y[i]（无符号加载字节）
        add  x7, x19, x10     # &amp;x[i]
        sb   x6, 0(x7)        # x[i] = y[i]
        beq  x6, x0, L2       # 遇到 '\0' 退出
        addi x19, x19, 1
        jal  x0, L1
L2:     lw   x19, 0(sp)
        addi sp, sp, 4
        jalr x0, 0(x1)</code></pre>
          </div>
        </details>`
    },
    {
      id: 'ch2-extra',
      title: '2.5 课件完整补充：字符编码、冒泡排序 swap/sort 与数组 vs 指针',
      html: `
        <ul>
          <li><b>字符编码与半字/字节指令</b>：ASCII（128 字符，1 字节）、Latin-1（256 字符）、Unicode（32 位，UTF-8/UTF-16 变长编码）。加载/存储指令：<code>lb/lh/lw</code>（符号扩展）、<code>lbu/lhu/lwu</code>（零扩展）、<code>sb/sh/sw</code>（存最右 8/16/32 位）。</li>
          <li><b>有符号 vs 无符号比较经典例</b>：若 <code>x22 = 0xFFFFFFFF</code>、<code>x23 = 0x00000001</code>，有符号比较 <code>blt</code> 判定 <code>-1 &lt; +1</code>（成立），无符号比较 <code>bltu</code> 判定 <code>4,294,967,295 &gt; 1</code>（不成立）。</li>
          <li><b>冒泡排序 <code>sort</code>（非叶）调用 <code>swap</code>（叶）要点</b>：<code>swap</code> 仅用临时寄存器 <code>x5~x7</code>，无需压栈；<code>sort</code> 调用了 <code>swap</code>，必须压栈保存 <code>x1(ra)</code> 以及 <code>x19~x22</code> 共 5 个寄存器（<code>addi sp, sp, -20</code>），且在调用前将 <code>v, n</code> 从参数寄存器 <code>x10, x11</code> 备份到 <code>x21, x22</code>。</li>
          <li><b>数组 vs 指针清零对比（<code>clear1</code> vs <code>clear2</code>）</b>：数组版每轮循环做 <code>slli x6, x5, 2</code> + <code>add</code> + <code>addi i+1</code>（循环体 6 条指令）；指针版直接 <code>sw x0, 0(x5)</code> + <code>addi x5, x5, 4</code> + <code>bltu</code>（循环体仅 3 条指令），用移位代替乘法降低运算强度。</li>
        </ul>`
    }
  ]
};
