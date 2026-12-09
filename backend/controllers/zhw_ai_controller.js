/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：LLM 智能记账助手（密钥仅保存在后端 .env，前端不接触）
 */
const zhwRecordModel = require('../models/zhw_record_model');
const { zhwSuccess, zhwFail } = require('../utils/zhw_response');

const ZHW_SYSTEM_PROMPT = `你是「小随」，随手记 App 内置的智能记账助手。
你的职责是：解答理财与记账问题、分析用户消费结构、给出可执行的省钱建议。
回答要求：中文、口语化、分点说明，控制在 200 字以内，不要编造不存在的功能。`;

const ZHW_LOCAL_RULES = [
  {
    keys: ['预算', '超支', '存钱', '省钱'],
    reply:
      '省钱可以从三件事开始：\n1. 先把每月固定支出（房租、话费、通勤）单独列出来；\n2. 给餐饮设置每日上限，超过就记一笔提醒自己；\n3. 每周日复盘一次账单，把「可省项」标记出来。\n随手记的「统计」里可以直观看本月分类占比。'
  },
  {
    keys: ['餐饮', '吃饭', '外卖'],
    reply:
      '餐饮是学生党最容易失控的一项。建议把外卖频次控制在每周 3 次以内，食堂 + 自带早餐能把这项支出压下来三分之一。记账时给外卖单独打「外卖」标签，月底一眼就能看到超标原因。'
  },
  {
    keys: ['记账', '怎么记', '记录'],
    reply:
      '记账的关键是「随手记」：花完就记，别等晚上回忆。金额、分类、备注三样填全，一个月后统计图表就能告诉你钱花在哪。可以在「记一笔」里选择账户和标签，方便日后筛选。'
  },
  {
    keys: ['分类', '统计', '报表'],
    reply:
      '在「账单」页可以按月份、类型、分类筛选所有账目；「统计」会给出本月支出占比和近 7 天趋势。建议每月对比一次分类占比，找出增长最快的那一项。'
  }
];

// 无密钥时的本地降级回复
function zhwLocalReply(message, overview) {
  const text = String(message || '');
  const hit = ZHW_LOCAL_RULES.find((rule) => rule.keys.some((key) => text.includes(key)));
  if (hit) return hit.reply;
  const expense = overview ? overview.expense : 0;
  const income = overview ? overview.income : 0;
  return `本月你已记录支出 ¥${expense.toFixed(2)}、收入 ¥${income.toFixed(2)}。
建议：\n1. 每天固定时间记账，避免漏记；\n2. 大额支出单独打标签，月底复盘；\n3. 先设定预算，再看统计报表调整消费结构。
（当前为本地规则模式，配置 LLM_API_KEY 后可获得大模型回答。）`;
}

// POST /api/ai/chat 智能问答
async function zhwAiChat(req, res) {
  const { message = '', history = [] } = req.body || {};
  const text = String(message).trim();
  if (!text) return zhwFail(res, '请输入想要咨询的问题');

  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const userId = req.zhwUser ? Number(req.zhwUser.id) : 2;
  const summary = await zhwRecordModel.zhwMonthSummary(userId, month);

  const apiKey = process.env.LLM_API_KEY;
  if (!apiKey) {
    return zhwSuccess(
      res,
      { reply: zhwLocalReply(text, { expense: Number(summary.expense), income: Number(summary.income) }), mode: 'local' },
      '本地规则模式回复'
    );
  }

  const messages = [
    { role: 'system', content: ZHW_SYSTEM_PROMPT },
    {
      role: 'system',
      content: `用户本月数据：支出 ${summary.expense} 元，收入 ${summary.income} 元，共 ${summary.total} 笔账。`
    },
    ...history
      .filter((item) => item && item.role && item.content)
      .slice(-6)
      .map((item) => ({ role: item.role, content: String(item.content) })),
    { role: 'user', content: text }
  ];

  try {
    const response = await fetch(process.env.LLM_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: process.env.LLM_MODEL || 'deepseek-chat',
        messages,
        temperature: 0.7,
        max_tokens: 600
      })
    });
    const result = await response.json();
    const reply = result.choices && result.choices[0] && result.choices[0].message
      ? result.choices[0].message.content
      : '';
    if (!reply) throw new Error('大模型返回内容为空');
    return zhwSuccess(res, { reply, mode: 'llm' }, '大模型回复成功');
  } catch (err) {
    console.error('[zhw_ai] 调用大模型失败：', err.message);
    return zhwSuccess(
      res,
      { reply: zhwLocalReply(text, { expense: Number(summary.expense), income: Number(summary.income) }), mode: 'local' },
      '大模型调用失败，已切换本地回复'
    );
  }
}

// GET /api/ai/suggest 基于本月数据的消费建议
async function zhwAiSuggest(req, res) {
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const userId = req.zhwUser ? Number(req.zhwUser.id) : 2;
  const summary = await zhwRecordModel.zhwMonthSummary(userId, month);
  const categories = await zhwRecordModel.zhwCategoryStat(userId, month, 1);
  const top = categories[0];
  const list = [
    `本月支出 ¥${Number(summary.expense).toFixed(2)}，收入 ¥${Number(summary.income).toFixed(2)}。`,
    top ? `支出最高的分类是「${top.name}」，共 ¥${Number(top.total).toFixed(2)}，可重点关注。` : '本月还没有支出记录，记得随手记一笔。',
    '建议把每月预算拆成「必要支出 + 弹性支出」，弹性部分用完即停。'
  ];
  return zhwSuccess(res, { month, list }, '获取成功');
}

module.exports = { zhwAiChat, zhwAiSuggest };
