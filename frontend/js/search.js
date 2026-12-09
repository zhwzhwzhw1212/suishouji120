/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：搜索页脚本（搜索过滤、localStorage 搜索历史、关键词高亮）
 */

const ZHW_KEY_HISTORY = 'zhw_search_history';

/* ---------------- 搜索历史（本地存储） ---------------- */
function zhwGetHistory() {
  try {
    return JSON.parse(localStorage.getItem(ZHW_KEY_HISTORY) || '[]');
  } catch (err) {
    return [];
  }
}

function zhwSaveHistory(keyword) {
  const list = zhwGetHistory().filter((item) => item !== keyword);
  list.unshift(keyword);
  localStorage.setItem(ZHW_KEY_HISTORY, JSON.stringify(list.slice(0, 8)));
  zhwRenderHistory();
}

function zhwRenderHistory() {
  const wrap = document.getElementById('zhwHistoryList');
  const list = zhwGetHistory();
  if (!list.length) {
    wrap.innerHTML = '<span class="zhw_chip" style="color:#b6bcc5;">暂无搜索历史</span>';
    return;
  }
  wrap.innerHTML = list.map((item) => `<span class="zhw_chip" data-kw="${zhwEscape(item)}">${zhwEscape(item)}</span>`).join('');
  wrap.querySelectorAll('.zhw_chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.getElementById('zhwKeyword').value = chip.dataset.kw;
      zhwDoSearch();
    });
  });
}

/* ---------------- 关键词高亮 ---------------- */
function zhwHighlight(text, keyword) {
  const safe = zhwEscape(text);
  if (!keyword) return safe;
  const safeKey = zhwEscape(keyword);
  return safe.split(safeKey).join(`<mark style="background:#ffe7d6;color:#f2620d;">${safeKey}</mark>`);
}

/* ---------------- 执行搜索 ---------------- */
async function zhwDoSearch() {
  const keyword = document.getElementById('zhwKeyword').value.trim();
  const wrap = document.getElementById('zhwSearchList');
  const summary = document.getElementById('zhwSearchSummary');
  if (!keyword) {
    zhwToast('请输入搜索关键词');
    wrap.innerHTML = '<div class="zhw_empty"><i class="zhw_icon zhw_icon_search"></i>输入关键词，搜索你的账目</div>';
    summary.textContent = '请输入关键词';
    return;
  }
  zhwSaveHistory(keyword);

  const res = await zhwRequest('/record/search?kw=' + encodeURIComponent(keyword), { silent401: true });
  if (!res || res.code !== 0) {
    wrap.innerHTML = '<div class="zhw_empty">搜索失败，请稍后重试</div>';
    return;
  }
  const list = res.data.list || [];
  summary.textContent = `“${keyword}” 共 ${res.data.total} 条结果`;
  if (!list.length) {
    wrap.innerHTML = '<div class="zhw_empty">没有找到相关账目，换个关键词试试</div>';
    return;
  }
  wrap.innerHTML = list.map((item) => `
    <a class="zhw_record_item" href="detail.html?id=${item.id}">
      <span class="zhw_record_icon" style="background:${item.category_color}">${zhwEscape(item.category_name || '账').slice(0, 1)}</span>
      <span class="zhw_record_info">
        <span class="zhw_record_title">${zhwHighlight(item.title, keyword)}</span>
        <span class="zhw_record_meta">${zhwHighlight(item.category_name || '', keyword)} · ${String(item.record_date).slice(5, 16)} · ${zhwEscape(item.account)}</span>
      </span>
      <span class="zhw_record_amount ${Number(item.type) === 1 ? 'zhw_expense' : 'zhw_income'}">
        ${Number(item.type) === 1 ? '-' : '+'}${zhwMoney(item.amount)}
      </span>
    </a>`).join('');
}

/* ---------------- 初始化 ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  zhwRenderHistory();
  document.getElementById('zhwSearchBtn').addEventListener('click', zhwDoSearch);
  document.getElementById('zhwKeyword').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') zhwDoSearch();
  });
  document.querySelectorAll('#zhwHotWords .zhw_chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.getElementById('zhwKeyword').value = chip.textContent;
      zhwDoSearch();
    });
  });
  document.getElementById('zhwClearHistory').addEventListener('click', () => {
    localStorage.removeItem(ZHW_KEY_HISTORY);
    zhwRenderHistory();
    zhwToast('搜索历史已清空');
  });

  const kw = zhwQuery('kw');
  if (kw) {
    document.getElementById('zhwKeyword').value = kw;
    zhwDoSearch();
  }
});
