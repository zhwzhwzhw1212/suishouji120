/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：账目详情脚本（URL 传参取 id、详情接口、收藏、相关推荐）
 */

let zhwCurrentRecordId = 0;
let zhwFavoriteState = false;

/* ---------------- 渲染详情 ---------------- */
function zhwRenderDetail(record) {
  const isExpense = Number(record.type) === 1;
  document.getElementById('zhwDetailBadge').textContent = record.category_name || '未分类';
  document.getElementById('zhwDetailBadge').style.background = record.category_color || '#ff7a2f';
  document.getElementById('zhwDetailAmount').textContent =
    (isExpense ? '-¥' : '+¥') + zhwMoney(record.amount);
  document.getElementById('zhwDetailAmount').className =
    'zhw_detail_amount ' + (isExpense ? 'zhw_expense' : 'zhw_income');
  document.getElementById('zhwDetailTitle').textContent = record.title || '未命名账目';

  const tags = (record.tags || '')
    .split(',')
    .filter(Boolean)
    .map((tag) => `<span class="zhw_tag">#${zhwEscape(tag)}</span>`)
    .join('') || '<span style="color:#b6bcc5">无标签</span>';

  document.getElementById('zhwDetailList').innerHTML = `
    <div class="zhw_detail_row"><span>账目编号</span><b>No.${record.id}</b></div>
    <div class="zhw_detail_row"><span>收支类型</span><b>${isExpense ? '支出' : '收入'}</b></div>
    <div class="zhw_detail_row"><span>分类</span><b>${zhwEscape(record.category_name)}</b></div>
    <div class="zhw_detail_row"><span>记账时间</span><b>${zhwEscape(record.record_date)}</b></div>
    <div class="zhw_detail_row"><span>支付账户</span><b>${zhwEscape(record.account)}</b></div>
    <div class="zhw_detail_row"><span>记账用户</span><b>${zhwEscape(record.user_nickname || '匿名用户')}</b></div>
    <div class="zhw_detail_row"><span>备注</span><b>${zhwEscape(record.remark) || '无'}</b></div>
    <div class="zhw_detail_row"><span>标签</span><b>${tags}</b></div>
    <div class="zhw_detail_row"><span>创建时间</span><b>${zhwEscape(record.created_at)}</b></div>`;
}

/* ---------------- 收藏状态 ---------------- */
function zhwRenderFavorite(favorite) {
  zhwFavoriteState = Boolean(favorite);
  const btn = document.getElementById('zhwFavBtn');
  btn.classList.toggle('zhw_fav_on', zhwFavoriteState);
  document.getElementById('zhwFavText').textContent = zhwFavoriteState ? '已收藏（点击取消）' : '收藏这笔账目';
}

/* ---------------- 相关推荐 ---------------- */
function zhwRenderRelated(list) {
  const wrap = document.getElementById('zhwRelatedList');
  if (!list.length) {
    wrap.innerHTML = '<div class="zhw_empty">暂无同类账目</div>';
    return;
  }
  wrap.innerHTML = list.map((item) => `
    <a class="zhw_record_item" href="detail.html?id=${item.id}">
      <span class="zhw_record_icon" style="background:${item.category_color}">${zhwEscape(item.category_name || '账').slice(0, 1)}</span>
      <span class="zhw_record_info">
        <span class="zhw_record_title">${zhwEscape(item.title)}</span>
        <span class="zhw_record_meta">${String(item.record_date).slice(5, 16)} · ${zhwEscape(item.account)}</span>
      </span>
      <span class="zhw_record_amount ${Number(item.type) === 1 ? 'zhw_expense' : 'zhw_income'}">
        ${Number(item.type) === 1 ? '-' : '+'}${zhwMoney(item.amount)}
      </span>
    </a>`).join('');
}

/* ---------------- 加载详情 ---------------- */
async function zhwLoadDetail(id) {
  const res = await zhwRequest('/record/detail?id=' + id, { silent401: true });
  if (!res || res.code !== 0) {
    document.getElementById('zhwDetailList').innerHTML =
      '<div class="zhw_empty">账目不存在或加载失败</div>';
    document.getElementById('zhwDetailBadge').textContent = '加载失败';
    return;
  }
  zhwCurrentRecordId = Number(id);
  zhwRenderDetail(res.data.record);
  zhwRenderRelated(res.data.related || []);
  zhwRenderFavorite(res.data.favorite);
}

/* ---------------- 收藏切换 ---------------- */
async function zhwToggleFavorite() {
  if (!zhwRequireLogin('登录后才能收藏账目')) return;
  const res = await zhwRequest('/record/favorite/toggle', {
    method: 'POST',
    data: { record_id: zhwCurrentRecordId }
  });
  if (!res || res.code !== 0) return;
  zhwRenderFavorite(res.data.favorite);
  zhwToast(res.msg);
}

/* ---------------- 初始化 ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  const id = Number(zhwQuery('id'));
  if (!id) {
    document.getElementById('zhwDetailList').innerHTML =
      '<div class="zhw_empty">缺少账目 id，请从账单列表进入</div>';
    document.getElementById('zhwDetailBadge').textContent = '参数缺失';
    return;
  }
  zhwLoadDetail(id);
  document.getElementById('zhwFavBtn').addEventListener('click', zhwToggleFavorite);
});
