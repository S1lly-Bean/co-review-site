// 纯 SVG 架构与位域示意图模块，随深浅色主题自适应

export const diagrams = {
  riscvFormats: `
  <div class="diagram-wrap">
    <svg viewBox="0 0 760 220" role="img" aria-label="RISC-V 六种核心指令格式位域图">
      <style>
        .lbl { font: 600 12px system-ui, sans-serif; fill: currentColor; }
        .sub { font: 11px ui-monospace, monospace; fill: currentColor; opacity: .85; }
        .box { fill: none; stroke: currentColor; stroke-opacity: .35; }
        .op { fill: #2563eb; fill-opacity: .16; stroke: #2563eb; }
        .reg { fill: #16a34a; fill-opacity: .14; stroke: #16a34a; }
        .imm { fill: #d97706; fill-opacity: .16; stroke: #d97706; }
      </style>
      <text x="10" y="18" class="sub">类型</text>
      <text x="145" y="18" class="sub">31:25 (7b)</text>
      <text x="275" y="18" class="sub">24:20 (5b)</text>
      <text x="380" y="18" class="sub">19:15 (5b)</text>
      <text x="470" y="18" class="sub">14:12 (3b)</text>
      <text x="545" y="18" class="sub">11:7 (5b)</text>
      <text x="655" y="18" class="sub">6:0 (7b)</text>
      <!-- R -->
      <text x="10" y="47" class="lbl">R 型</text>
      <rect x="85" y="28" width="160" height="26" rx="4" class="box"/><text x="145" y="45" class="sub">funct7</text>
      <rect x="245" y="28" width="110" height="26" rx="4" class="reg"/><text x="290" y="45" class="sub">rs2</text>
      <rect x="355" y="28" width="110" height="26" rx="4" class="reg"/><text x="400" y="45" class="sub">rs1</text>
      <rect x="465" y="28" width="65" height="26" rx="4" class="box"/><text x="476" y="45" class="sub">funct3</text>
      <rect x="530" y="28" width="100" height="26" rx="4" class="reg"/><text x="572" y="45" class="sub">rd</text>
      <rect x="630" y="28" width="120" height="26" rx="4" class="op"/><text x="668" y="45" class="sub">opcode</text>
      <!-- I -->
      <text x="10" y="79" class="lbl">I 型</text>
      <rect x="85" y="60" width="270" height="26" rx="4" class="imm"/><text x="180" y="77" class="sub">immediate[11:0]</text>
      <rect x="355" y="60" width="110" height="26" rx="4" class="reg"/><text x="400" y="77" class="sub">rs1</text>
      <rect x="465" y="60" width="65" height="26" rx="4" class="box"/><text x="476" y="77" class="sub">funct3</text>
      <rect x="530" y="60" width="100" height="26" rx="4" class="reg"/><text x="572" y="77" class="sub">rd</text>
      <rect x="630" y="60" width="120" height="26" rx="4" class="op"/><text x="668" y="77" class="sub">opcode</text>
      <!-- S -->
      <text x="10" y="111" class="lbl">S 型</text>
      <rect x="85" y="92" width="160" height="26" rx="4" class="imm"/><text x="130" y="109" class="sub">imm[11:5]</text>
      <rect x="245" y="92" width="110" height="26" rx="4" class="reg"/><text x="290" y="109" class="sub">rs2</text>
      <rect x="355" y="92" width="110" height="26" rx="4" class="reg"/><text x="400" y="109" class="sub">rs1</text>
      <rect x="465" y="92" width="65" height="26" rx="4" class="box"/><text x="476" y="109" class="sub">funct3</text>
      <rect x="530" y="92" width="100" height="26" rx="4" class="imm"/><text x="550" y="109" class="sub">imm[4:0]</text>
      <rect x="630" y="92" width="120" height="26" rx="4" class="op"/><text x="668" y="109" class="sub">opcode</text>
      <!-- SB -->
      <text x="10" y="143" class="lbl">SB 型</text>
      <rect x="85" y="124" width="160" height="26" rx="4" class="imm"/><text x="115" y="141" class="sub">imm[12,10:5]</text>
      <rect x="245" y="124" width="110" height="26" rx="4" class="reg"/><text x="290" y="141" class="sub">rs2</text>
      <rect x="355" y="124" width="110" height="26" rx="4" class="reg"/><text x="400" y="141" class="sub">rs1</text>
      <rect x="465" y="124" width="65" height="26" rx="4" class="box"/><text x="476" y="141" class="sub">funct3</text>
      <rect x="530" y="124" width="100" height="26" rx="4" class="imm"/><text x="538" y="141" class="sub">imm[4:1,11]</text>
      <rect x="630" y="124" width="120" height="26" rx="4" class="op"/><text x="668" y="141" class="sub">opcode</text>
      <!-- U -->
      <text x="10" y="175" class="lbl">U 型</text>
      <rect x="85" y="156" width="445" height="26" rx="4" class="imm"/><text x="255" y="173" class="sub">immediate[31:12] (20b)</text>
      <rect x="530" y="156" width="100" height="26" rx="4" class="reg"/><text x="572" y="173" class="sub">rd</text>
      <rect x="630" y="156" width="120" height="26" rx="4" class="op"/><text x="668" y="173" class="sub">opcode</text>
      <!-- UJ -->
      <text x="10" y="207" class="lbl">UJ 型</text>
      <rect x="85" y="188" width="445" height="26" rx="4" class="imm"/><text x="225" y="205" class="sub">immediate[20,10:1,11,19:12] (20b)</text>
      <rect x="530" y="188" width="100" height="26" rx="4" class="reg"/><text x="572" y="205" class="sub">rd</text>
      <rect x="630" y="188" width="120" height="26" rx="4" class="op"/><text x="668" y="205" class="sub">opcode</text>
    </svg>
    <div class="diagram-caption">图 2-1：RISC-V 六种指令编码格式（注意 rs1、rs2、rd、opcode 位置高度对齐，体现规整性）</div>
  </div>`,

  ieee754: `
  <div class="diagram-wrap">
    <svg viewBox="0 0 740 120" role="img" aria-label="IEEE 754 单精度与双精度浮点数位域布局">
      <style>
        .t { font: 600 12px system-ui, sans-serif; fill: currentColor; }
        .m { font: 11px ui-monospace, monospace; fill: currentColor; }
      </style>
      <text x="10" y="34" class="t">单精度 (32位)</text>
      <rect x="110" y="14" width="46" height="32" rx="4" fill="#dc2626" fill-opacity=".18" stroke="#dc2626"/>
      <text x="122" y="34" class="m">S(1)</text>
      <rect x="160" y="14" width="180" height="32" rx="4" fill="#2563eb" fill-opacity=".18" stroke="#2563eb"/>
      <text x="195" y="34" class="m">Exponent 8位 (偏阶127)</text>
      <rect x="344" y="14" width="380" height="32" rx="4" fill="#16a34a" fill-opacity=".16" stroke="#16a34a"/>
      <text x="455" y="34" class="m">Fraction / 尾数 23位 (隐含前导 1.)</text>

      <text x="10" y="90" class="t">双精度 (64位)</text>
      <rect x="110" y="70" width="46" height="32" rx="4" fill="#dc2626" fill-opacity=".18" stroke="#dc2626"/>
      <text x="122" y="90" class="m">S(1)</text>
      <rect x="160" y="70" width="205" height="32" rx="4" fill="#2563eb" fill-opacity=".18" stroke="#2563eb"/>
      <text x="188" y="90" class="m">Exponent 11位 (偏阶1023)</text>
      <rect x="369" y="70" width="355" height="32" rx="4" fill="#16a34a" fill-opacity=".16" stroke="#16a34a"/>
      <text x="465" y="90" class="m">Fraction / 尾数 52位 (隐含前导 1.)</text>
    </svg>
    <div class="diagram-caption">图 3-1：IEEE 754 浮点数格式（规格化值 x = (-1)^S × (1 + Fraction) × 2^(Exponent - Bias)）</div>
  </div>`,

  pipeline: `
  <div class="diagram-wrap">
    <svg viewBox="0 0 760 190" role="img" aria-label="RISC-V 五级流水线与前递路径示意图">
      <style>
        .st { fill: #2563eb; fill-opacity: .12; stroke: #2563eb; stroke-width: 1.5; }
        .pr { fill: #d97706; fill-opacity: .22; stroke: #d97706; stroke-width: 1.5; }
        .lbl { font: 700 13px system-ui, sans-serif; fill: currentColor; }
        .sub { font: 11px system-ui, sans-serif; fill: currentColor; opacity: .85; }
        .fw { fill: none; stroke: #dc2626; stroke-width: 2; stroke-dasharray: 5 3; }
      </style>
      <rect x="15" y="30" width="110" height="75" rx="8" class="st"/><text x="58" y="58" class="lbl">IF</text><text x="34" y="80" class="sub">取指 (I-Mem)</text>
      <rect x="135" y="20" width="22" height="95" rx="4" class="pr"/><text x="138" y="70" class="sub" transform="rotate(-90 146 70)">IF/ID</text>
      <rect x="167" y="30" width="115" height="75" rx="8" class="st"/><text x="215" y="58" class="lbl">ID</text><text x="178" y="80" class="sub">译码/读Reg/控制</text>
      <rect x="292" y="20" width="22" height="95" rx="4" class="pr"/><text x="295" y="72" class="sub" transform="rotate(-90 303 72)">ID/EX</text>
      <rect x="324" y="30" width="115" height="75" rx="8" class="st"/><text x="372" y="58" class="lbl">EX</text><text x="336" y="80" class="sub">ALU执行/算地址</text>
      <rect x="449" y="20" width="22" height="95" rx="4" class="pr"/><text x="452" y="78" class="sub" transform="rotate(-90 460 78)">EX/MEM</text>
      <rect x="481" y="30" width="115" height="75" rx="8" class="st"/><text x="522" y="58" class="lbl">MEM</text><text x="498" y="80" class="sub">访存 (D-Mem)</text>
      <rect x="606" y="20" width="22" height="95" rx="4" class="pr"/><text x="609" y="78" class="sub" transform="rotate(-90 617 78)">MEM/WB</text>
      <rect x="638" y="30" width="108" height="75" rx="8" class="st"/><text x="678" y="58" class="lbl">WB</text><text x="652" y="80" class="sub">写回 RegFile</text>
      <!-- Forwarding paths -->
      <path d="M 460 115 L 460 148 L 365 148 L 365 107" class="fw"/>
      <text x="374" y="142" class="sub" fill="#dc2626">EX/MEM 前递 (Forward=10)</text>
      <path d="M 617 115 L 617 174 L 345 174 L 345 107" class="fw"/>
      <text x="455" y="169" class="sub" fill="#dc2626">MEM/WB 前递 (Forward=01)</text>
    </svg>
    <div class="diagram-caption">图 4-1：RISC-V 五级流水线寄存器与两条核心数据前递（旁路）路径</div>
  </div>`,

  cacheVm: `
  <div class="diagram-wrap">
    <svg viewBox="0 0 760 145" role="img" aria-label="Cache 地址划分与虚拟地址转换流程">
      <style>
        .t { font: 600 12px system-ui, sans-serif; fill: currentColor; }
        .m { font: 11px ui-monospace, monospace; fill: currentColor; }
      </style>
      <text x="10" y="24" class="t">Cache 32位物理地址划分：</text>
      <rect x="190" y="6" width="270" height="28" rx="4" fill="#dc2626" fill-opacity=".16" stroke="#dc2626"/>
      <text x="275" y="24" class="m">Tag (高位标志位)</text>
      <rect x="464" y="6" width="150" height="28" rx="4" fill="#2563eb" fill-opacity=".18" stroke="#2563eb"/>
      <text x="492" y="24" class="m">Index (行/组号)</text>
      <rect x="618" y="6" width="130" height="28" rx="4" fill="#16a34a" fill-opacity=".16" stroke="#16a34a"/>
      <text x="640" y="24" class="m">Offset (块内偏移)</text>

      <text x="10" y="84" class="t">虚拟地址 → 物理地址：</text>
      <rect x="190" y="64" width="150" height="32" rx="6" fill="#2563eb" fill-opacity=".15" stroke="#2563eb"/>
      <text x="210" y="84" class="m">虚拟页号 VPN</text>
      <rect x="344" y="64" width="120" height="32" rx="6" fill="#16a34a" fill-opacity=".15" stroke="#16a34a"/>
      <text x="355" y="84" class="m">页内偏移(不变)</text>

      <text x="476" y="84" class="t">──▶ 查 TLB / 页表 ──▶</text>
      <rect x="610" y="64" width="138" height="32" rx="6" fill="#d97706" fill-opacity=".18" stroke="#d97706"/>
      <text x="625" y="84" class="m">实页号 PPN + 偏移</text>
      <text x="190" y="122" class="m">命中判定：Valid == 1 且 Tag 相等；快慢表法：先并行查 TLB，缺失再查内存页表，若不在内存则触发缺页中断</text>
    </svg>
    <div class="diagram-caption">图 5-1：Cache 地址三段划分与虚拟存储器（TLB + 页表）地址转换流程</div>
  </div>`
};
