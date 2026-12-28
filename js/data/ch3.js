import { diagrams } from '../diagrams.js';

export const ch3Data = {
  id: 'ch3',
  title: '第 3 章 计算机的算术运算与 IEEE 754 浮点数',
  subtitle: '整数溢出判定与饱和运算、IEEE 754 单/双精度标准表示、特殊值与渐进下溢、自定义浮点格式推导与误差分析',
  badges: [
    { text: '重点核心：IEEE 754 与自定义浮点格式', type: 'must' },
    { text: '浮点加减乘除运算：本次不考', type: 'skip' }
  ],
  sections: [
    {
      id: 'ch3-int',
      title: '3.1 补码加减法溢出判定、右移陷阱与多媒体 SIMD',
      html: `
        <div class="table-wrapper" tabindex="0" role="region" aria-label="二进制补码加减法溢出条件">
          <table>
            <thead><tr><th>操作</th><th>操作数 A</th><th>操作数 B</th><th>结果符号位 → 溢出判定</th></tr></thead>
            <tbody>
              <tr><td>A + B</td><td>≥ 0（+）</td><td>≥ 0（+）</td><td>结果符号位为 <b>1（负）</b> ⇒ 正溢出</td></tr>
              <tr><td>A + B</td><td>&lt; 0（-）</td><td>&lt; 0（-）</td><td>结果符号位为 <b>0（正）</b> ⇒ 负溢出</td></tr>
              <tr><td>A + B</td><td colspan="2">异号相加</td><td><b>绝不会溢出</b></td></tr>
              <tr><td>A - B</td><td>≥ 0（+）</td><td>&lt; 0（-）</td><td>结果符号位为 <b>1（负）</b> ⇒ 正溢出（等价正+正）</td></tr>
              <tr><td>A - B</td><td>&lt; 0（-）</td><td>≥ 0（+）</td><td>结果符号位为 <b>0（正）</b> ⇒ 负溢出（等价负+负）</td></tr>
              <tr><td>A - B</td><td colspan="2">同号相减</td><td><b>绝不会溢出</b></td></tr>
            </tbody>
          </table>
        </div>
        <ul>
          <li><b>硬件判断补码溢出</b>：最高位进位 <code>C_n</code> 与次高位进位 <code>C_(n-1)</code> 异或，<code>Overflow = C_n ⊕ C_(n-1)</code>。</li>
          <li><b>多媒体算术（SIMD + 饱和运算）</b>：利用带分割进位链的 64 位加法器并行处理 8×8b / 4×16b / 2×32b 数据；<b>饱和运算</b>在溢出时钳位到最大/最小值（如 8 位无符号饱和加 <code>165 + 100 = 255</code>；8 位有符号饱和上限为 <code>+127</code>、下限为 <code>-128</code>），避免图像/音频颜色或音量回绕爆音。</li>
          <li><b>右移 ≠ 简单除 2^i（易错陷阱）</b>：逻辑右移（<code>srli</code>，高位补 0）仅对<b>无符号数</b>等价于除以 <code>2^i</code>；对有符号负数必须用<b>算术右移</b>（<code>srai</code>，复制符号位），且结果为<b>向 -∞ 舍入</b>（如 <code>-5 >> 2 = 11111011₂ >> 2 = 11111110₂ = -2</code>，而非 C 语言的向零截断 <code>-1</code>）。</li>
        </ul>`
    },
    {
      id: 'ch3-ieee',
      title: '3.2 IEEE 754 浮点数标准表示（单精度 & 双精度全参数）',
      html: `
        <div class="callout warn">
          <strong>🎯 老师串讲明确考纲</strong>
          第 3 章<b>不考浮点加减乘除运算过程</b>！复习重心 100% 放在 <b>IEEE 754 表示法、正反转换、表示范围与精度权衡</b>，以及按 IEEE 754 原则推导<b>任意位宽的自定义浮点格式</b>！
        </div>
        ${diagrams.ieee754}
        <div class="formula-box">规格化浮点数真值公式：x = (-1)^S × (1 + Fraction) × 2^(Exponent - Bias)
偏阶（移码偏移量）：Bias = 2^(k - 1) - 1   （k 为指数域位数）
• 移码作用：将正负指数全部转为无符号整数，使浮点数可直接按二进制字典序比较大小！
• 隐藏位（Hidden Bit）：规格化二进制科学计数法小数点前恒为 1，省略不存，多赚 1 位精度！</div>
        <div class="table-wrapper" tabindex="0" role="region" aria-label="IEEE 754 单精度与双精度参数对比">
          <table>
            <thead><tr><th>参数项</th><th>单精度（float, 32位）</th><th>双精度（double, 64位）</th></tr></thead>
            <tbody>
              <tr><td>位域划分 (S / E / M)</td><td>1 / 8 / 23</td><td>1 / 11 / 52</td></tr>
              <tr><td>偏阶 Bias</td><td><code>127</code>（<code>2^7 - 1</code>）</td><td><code>1023</code>（<code>2^10 - 1</code>）</td></tr>
              <tr><td>规格化指数编码范围</td><td><code>1 ~ 254</code>（实际指数 <code>-126 ~ +127</code>）</td><td><code>1 ~ 2046</code>（实际指数 <code>-1022 ~ +1023</code>）</td></tr>
              <tr><td>规格化最小正数</td><td><code>1.0 × 2^-126 ≈ 1.2 × 10^-38</code></td><td><code>1.0 × 2^-1022 ≈ 2.2 × 10^-308</code></td></tr>
              <tr><td>规格化最大正数</td><td><code>(2 - 2^-23) × 2^+127 ≈ 3.4 × 10^+38</code></td><td><code>(2 - 2^-52) × 2^+1023 ≈ 1.8 × 10^+308</code></td></tr>
              <tr><td>相对精度（十进制有效位）</td><td><code>≈ 2^-23</code>（约 <b>6~7 位</b>十进制小数）</td><td><code>≈ 2^-52</code>（约 <b>15~16 位</b>十进制小数）</td></tr>
            </tbody>
          </table>
        </div>
        <div class="table-wrapper" tabindex="0" role="region" aria-label="IEEE 754 特殊编码表">
          <table>
            <thead><tr><th>指数域 E</th><th>尾数域 M</th><th>含义</th><th>公式 / 说明</th></tr></thead>
            <tbody>
              <tr><td>全 0</td><td>全 0</td><td><b>±0.0</b></td><td>符号位 0 为 +0.0，符号位 1 为 -0.0</td></tr>
              <tr><td>全 0</td><td>非 0</td><td><b>非规格化数</b></td><td><code>(-1)^S × (0 + M) × 2^(1 - Bias)</code>，隐含前导 0，实现<b>渐进下溢</b></td></tr>
              <tr><td>全 1</td><td>全 0</td><td><b>±∞（无穷大）</b></td><td>上溢或非零除以 0 产生，可参与后续运算</td></tr>
              <tr><td>全 1</td><td>非 0</td><td><b>NaN（非数）</b></td><td>如 <code>0.0 / 0.0</code>、<code>∞ - ∞</code> 等未定义结果</td></tr>
            </tbody>
          </table>
        </div>
        <p><b>总位数固定时的权衡（高频选择）</b>：在浮点总位数固定时，增加指数位数可<b>扩大表示范围</b>，但会减少尾数位数导致<b>降低表示精度</b>（二者成反比）。</p>`
    },
    {
      id: 'ch3-custom',
      title: '3.3 真题高频：自定义浮点格式推导、误差分析与浮点陷阱',
      html: `
        <details class="qa-item" open>
          <summary>真题演练 1（19-20 A卷）：设计 10 位 IEEE 754 风格浮点数（S=1, E=4, M=5），编码 0.2 并求相对误差</summary>
          <div class="qa-body">
            1. <b>算偏阶</b>：<code>k = 4 ⇒ Bias = 2^(4-1) - 1 = 7</code>。<br>
            2. <b>化二进制规格化</b>：<code>0.2 = 0.001100110011...₂ = 1.100110011...₂ × 2^(-3)</code>。<br>
            3. <b>求各字段</b>：<code>S = 0</code>；<code>E = -3 + 7 = 4 = 0100₂</code>；截取前 5 位尾数 <code>M = 10011₂</code>。<br>
            4. <b>拼接结果</b>：<code>0 0100 10011</code>。<br>
            5. <b>还原真值与误差</b>：<code>1.10011₂ × 2^(-3) = (1 + 1/2 + 1/16 + 1/32) / 8 = 51 / 256 ≈ 0.19921875</code>；相对误差 = <code>|0.2 - 0.19921875| / 0.2 ≈ <b>0.39%（≈0.4%）</b></code>。
          </div>
        </details>
        <details class="qa-item">
          <summary>真题演练 2（15-16 期末）：解码单精度 π 近似值 0x40490FDB 为十六进制小数</summary>
          <div class="qa-body">
            1. 展成 32 位二进制：<code>0 | 10000000 | 10010010000111111011011</code>。<br>
            2. <code>S = 0</code>（正），<code>E = 128 ⇒ 实际指数 = 128 - 127 = 1</code>。<br>
            3. 真值 = <code>1.10010010000111111011011₂ × 2¹ = 11.0010 0100 0011 1111 0110 11₂</code>。<br>
            4. 每 4 位转十六进制：<code><b>3.243F6C₁₆</b></code>（保留 5 位为 <code>3.243F6</code>）。
          </div>
        </details>
        <div class="callout">
          <strong>三大浮点精度与编程陷阱</strong>
          1. <b>加法不满足结合律</b>：<code>(-1.5E38 + 1.5E38) + 1.0 = 1.0</code>，而 <code>-1.5E38 + (1.5E38 + 1.0) = 0.0</code>（大数吃小数，并行程序需特别注意）。<br>
          2. <b>十进制小数无法精确表示</b>：如 <code>0.1</code> 在二进制下是无限循环小数 <code>0.000110011[0011]...₂</code>，长期累加会产生漂移误差。<br>
          3. <b>保护位/舍入位/粘贴位（Guard/Round/Sticky）</b>：IEEE 754 硬件用额外 3 位保证舍入精度（了解概念即可）。
        </div>`
    }
  ]
};
