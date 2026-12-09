/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：账单列表脚本（筛选、分页、动态渲染）
 */

const zhwState = {
  page: 1,
  size: 8,
  type: 0,
  categoryId: 0,
  month: ''
};

/* ---------------- 分类筛选标签 ---------------- */
async function zhwLoadChips() {
  const res = await zhwRequest('/category/list');
  if (!res || res.code !== 0) return;
  const wrap = document.getElementById('zhwCategoryChips');
  const list = res.data.list || [];
  wrap.innerHTML = '<span class="zhw_chip zhw_chip_active" data-id="0">全部分类</span>' +
    list.map((item) => `<span class="zhw_chip" data-id="${item.id}">${zhwEscape(item.name)}</span>`).join('');
  wrap.querySelectorAll('.zhw_chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      wrap.querySelectorAll('.zhw_chip').forEach((c) => c.classList.remove('zhw_chip_active'));
      chip.classList.add('zhw_chip_active');
      zhwState.categoryId = Number(chip.dataset.id);
      zhwState.page = 1;
      zhwLoadList();
    });
  });
}

/* ---------------- 渲染列表 ---------------- */
function zhwRenderList(list, total) {
  const wrap = document.getElementById('zhwRecordList');
  if (!list.length) {
    wrap.innerHTML = '<div class="zhw_empty"><i class="zhw_icon zhw_icon_bill"></i>没有符合条件的账目<br>试试切换月份或分类</div>';
    return;
  }
  wrap.innerHTML = list.map((item) => `
    <a class="zhw_record_item" href="detail.html?id=${item.id}">
      <span class="zhw_record_icon" style="background:${item.category_color}">${zhwEscape(item.category_name || '账').slice(0, 1)}</span>
      <span class="zhw_record_info">
        <span class="zhw_record_title">${zhwEscape(item.title)}</span>
        <span class="zhw_record_meta">${zhwEscape(item.category_name)} · ${zhwEscape(item.account)} · ${String(item.record_date).slice(5, 16)}</span>
      </span>
      <span class="zhw_record_amount ${Number(item.type) === 1 ? 'zhw_expense' : 'zhw_income'}">
        ${Number(item.type) === 1 ? '-' : '+'}${zhwMoney(item.amount)}
      </span>
    </a>`).join('');
}

/* ---------------- 渲染分页 ---------------- */
function zhwRenderPager(total, pages) {
  const wrap = document.getElementById('zhwPager');
  wrap.innerHTML = `
    <button class="zhw_pager_btn" id="zhwPrev" ${zhwState.page <= 1 ? 'disabled' : ''}>上一页</button>
    <span class="zhw_pager_info">第 ${zhwState.page} / ${pages || 1} 页 · 共 ${total} 笔</span>
    <button class="zhw_pager_btn" id="zhwNext" ${zhwState.page >= pages ? 'disabled' : ''}>下一页</button>`;
  const prev = document.getElementById('zhwPrev');
  const next = document.getElementById('zhwNext');
  if (prev) {
    prev.addEventListener('click', () => {
      if (zhwState.page > 1) {
        zhwState.page -= 1;
        zhwLoadList();
      }
    });
  }
  if (next) {
    next.addEventListener('click', () => {
      if (zhwState.page < pages) {
        zhwState.page += 1;
        zhwLoadList();
      }
    });
  }
}

/* ---------------- 加载列表 ---------------- */
async function zhwLoadList() {
  const params = new URLSearchParams({
    page: zhwState.page,
    size: zhwState.size,
    type: zhwState.type,
    categoryId: zhwState.categoryId,
    month: zhwState.month
  });
  const res = await zhwRequest('/record/list?' + params.toString(), { silent401: true });
  if (!res || res.code !== 0) {
    document.getElementById('zhwRecordList').innerHTML = '<div class="zhw_empty">加载失败，请稍后重试</div>';
    return;
  }
  const { list, total, pages } = res.data;
  zhwRenderList(list, total);
  zhwRenderPager(total, pages);

  const expense = list.filter((item) => Number(item.type) === 1).reduce((sum, item) => sum + Number(item.amount), 0);
  const income = list.filter((item) => Number(item.type) === 2).reduce((sum, item) => sum + Number(item.amount), 0);
  document.getElementById('zhwListTitle').textContent = zhwState.month ? zhwState.month + ' 账目' : '账目明细';
  document.getElementById('zhwListSummary').textContent = `本页支出 ¥${zhwMoney(expense)} · 收入 ¥${zhwMoney(income)}`;
  document.getElementById('zhwMonthLabel').textContent = zhwState.month
    ? zhwState.month + ' 的收支记录'
    : '全部账目记录';
}

/* ---------------- 事件绑定 ---------------- */
function zhwInitFilter() {
  const monthInput = document.getElementById('zhwMonth');
  const now = new Date();
  zhwState.month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  monthInput.value = zhwState.month;
  monthInput.addEventListener('change', () => {
    zhwState.month = monthInput.value;
    zhwState.page = 1;
    zhwLoadList();
  });

  document.querySelectorAll('#zhwTypeTabs .zhw_tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#zhwTypeTabs .zhw_tab').forEach((t) => t.classList.remove('zhw_tab_active'));
      tab.classList.add('zhw_tab_active');
      zhwState.type = Number(tab.dataset.type);
      zhwState.page = 1;
      zhwLoadList();
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  zhwInitFilter();
  zhwLoadChips();
  zhwLoadList();
});
