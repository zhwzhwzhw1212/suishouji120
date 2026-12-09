/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：小随助手脚本（LLM 对话、快捷提问、本月消费提示）
 */

const zhwChatHistory = [];
let zhwChatLoading = false;

/* ---------------- 消息渲染 ---------------- */
function zhwAppendMessage(role, text) {
  const wrap = document.getElementById('zhwChat');
  const msg = document.createElement('div');
  msg.className = 'zhw_msg ' + (role === 'user' ? 'zhw_msg_user' : 'zhw_msg_ai');
  msg.innerHTML = `
    <span class="zhw_msg_avatar">${role === 'user' ? '我' : '随'}</span>
    <div class="zhw_msg_bubble">${zhwEscape(text)}</div>`;
  wrap.appendChild(msg);
  window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  return msg;
}

/* ---------------- 发送消息 ---------------- */
async function zhwSendMessage() {
  const input = document.getElementById('zhwChatInput');
  const text = input.value.trim();
  if (!text || zhwChatLoading) {
    if (!text) zhwToast('请输入你想问的问题');
    return;
  }
  input.value = '';
  zhwAppendMessage('user', text);
  zhwChatLoading = true;
  const loadingMsg = zhwAppendMessage('ai', '小随正在思考…');

  const res = await zhwRequest('/ai/chat', {
    method: 'POST',
    data: { message: text, history: zhwChatHistory.slice(-6) },
    silent401: true
  });

  zhwChatLoading = false;
  loadingMsg.remove();
  if (!res || res.code !== 0) {
    zhwAppendMessage('ai', '抱歉，我暂时无法回答这个问题，请稍后再试。');
    return;
  }
  zhwChatHistory.push({ role: 'user', content: text });
  zhwChatHistory.push({ role: 'assistant', content: res.data.reply });
  zhwAppendMessage('ai', res.data.reply + (res.data.mode === 'local' ? '\n\n（本地规则模式）' : ''));
}

/* ---------------- 本月消费提示 ---------------- */
async function zhwLoadSuggest() {
  const res = await zhwRequest('/ai/suggest', { silent401: true });
  const wrap = document.getElementById('zhwAiSuggest');
  if (!res || res.code !== 0) {
    wrap.textContent = '提示加载失败，请稍后重试。';
    return;
  }
  document.getElementById('zhwAiMonth').textContent = res.data.month;
  wrap.innerHTML = (res.data.list || [])
    .map((text) => `<div style="margin-bottom:6px;">· ${zhwEscape(text)}</div>`)
    .join('');
}

/* ---------------- 初始化 ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  zhwLoadSuggest();
  document.getElementById('zhwChatSend').addEventListener('click', zhwSendMessage);
  document.getElementById('zhwChatInput').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') zhwSendMessage();
  });
  document.querySelectorAll('#zhwSuggestChips .zhw_chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.getElementById('zhwChatInput').value = chip.textContent;
      zhwSendMessage();
    });
  });
});
