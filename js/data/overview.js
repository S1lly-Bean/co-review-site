export const overviewData = {
  id: 'overview',
  title: '期末考纲总览与复习策略',
  subtitle: '基于 2026 秋《计算机组成原理》全套课件（RISC-V 版）与任课教师期末串讲录音完整整理',
  badges: [
    { text: '考试形式：纸质闭卷', type: 'core' },
    { text: '核心范围：第 1 ~ 5 章', type: 'must' },
    { text: '架构标准：RISC-V', type: 'ok' },
    { text: '第 6 章 & 海明码 & 浮点运算：不考', type: 'skip' }
  ],
  sections: [
    {
      id: 'ov-scope',
      title: '1. 老师亲口划定：考什么 vs 不考什么',
      html: `
        <div class="grid-2">
          <div class="callout success">
            <strong>✅ 必考核心范围（第 1 ~ 5 章）</strong>
            <ul>
              <li><b>第 1 章</b>：性能概念、CPU 时间、CPI、加权平均 CPI、Amdahl 定律、7 个伟大思想。</li>
              <li><b>第 2 章</b>：RISC-V 指令集、32 个寄存器、补码与有符号立即数、寻址方式、简单 RISC-V 汇编编程。</li>
              <li><b>第 3 章</b>：<b>IEEE 754 浮点数表示法</b>（单/双精度格式、偏阶、隐藏位、规格化），并能按 IEEE 754 原则推导<b>自定义浮点格式</b>。</li>
              <li><b>第 4 章</b>：<b>背熟单周期与 5 级流水线两张完整数据通路图（含控制信号）</b>、7 条核心指令执行路径、三大流水线冒险（结构/数据/控制）及硬件解决机制（前递、停顿气泡、分支提前与 1/2 位分支预测）。</li>
              <li><b>第 5 章</b>：存储层次 4 个通用问题、Cache 三种映射与地址划分、有效位与命中条件、LRU、写直达/写回/写缓冲/脏位、AMAT 与多级 Cache、虚拟存储器（页表、虚实地址转换、缺页中断、TLB 快慢表法）。</li>
            </ul>
          </div>
          <div class="callout warn">
            <strong>🚫 明确不考内容（精准减负）</strong>
            <ul>
              <li><b>第 3 章浮点算术运算</b>：浮点加减乘除的硬件流程与计算<b>不考</b>，只考 IEEE 754 表示法与转换！</li>
              <li><b>第 5 章海明码（Hamming Code）</b>：SEC/DED 检错纠错码<b>不考</b>。</li>
              <li><b>第 6 章输入输出系统（I/O）</b>：整个第 6 章<b>不考</b>（本站仍完整收录第 6 章课件作为拓展参考，方便全面查阅）。</li>
            </ul>
            <p style="margin:.5rem 0 0;"><b>难度说明</b>：老师明确表示题目难度<b>不会超过平时作业和课堂讲过的例题</b>。</p>
          </div>
        </div>`
    },
    {
      id: 'ov-exam',
      title: '2. 考试题型结构与考场拿分策略',
      html: `
        <div class="table-wrapper" tabindex="0" role="region" aria-label="考试题型与复习侧重点">
          <table>
            <thead>
              <tr><th>题型</th><th>覆盖范围</th><th>复习与作答策略</th></tr>
            </thead>
            <tbody>
              <tr><td><b>单选题</b></td><td>第 1 ~ 5 章基础概念与简短计算</td><td>牢记 7 个伟大思想、大小端、补码范围、流水线吞吐量 vs 延迟、3C 缺失、TLB 概念。</td></tr>
              <tr><td><b>简答题</b></td><td>概念对比、原理阐述、设计权衡</td><td>重点背诵：单周期为何不可行、三大冒险定义/成因/对策、Cache 写直达与写回对比、块大小权衡、快慢表法流程。</td></tr>
              <tr><td><b>综合大题</b></td><td>第 1 ~ 5 章基本每章 1 道大题</td><td>
                Ch1：CPU 时间/CPI/Amdahl 计算；<br>
                Ch2：C 代码 ↔ RISC-V 汇编 / 指令编码；<br>
                Ch3：IEEE 754 及自定义浮点格式转换；<br>
                Ch4：控制信号真值表 / 流水线冒险分析与调度；<br>
                Ch5：Cache 地址划分与命中序列追踪 / 虚实地址转换。
              </td></tr>
            </tbody>
          </table>
        </div>
        <div class="callout danger">
          <strong>⚠️ 考场黄金提醒（来自老师串讲）</strong>
          <ul>
            <li><b>绝对不要留空白！</b>遇到不会的大题不要只抄题目（抄题不给分），务必写上与该题相关的核心公式、基本概念或硬件流程，老师会按相关知识点酌情给分。</li>
            <li><b>签到序号</b>：到考场签到时，记下签到表第一列的个人序号，并填写到答卷纸的<b>左上角</b>。</li>
          </ul>
        </div>`
    }
  ]
};
