/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：我的账本脚本（分类切换、账本搜索、空状态）
 */

const zhwBookState = { tab: 'all', keyword: '' };

function zhwRenderBooks() {
  const list = Array.from(document.querySelectorAll('.zhw_ssj_book'));
  let visible = 0;
  list.forEach((item) => {
    const matchTab = zhwBookState.tab === 'all' || item.dataset.zhwRole === zhwBookState.tab;
    const matchKw = !zhwBookState.keyword || item.dataset.zhwBook.includes(zhwBookState.keyword);
    const show = matchTab && matchKw;
    item.style.display = show ? '' : 'none';
    if (show) visible += 1;
  });
  const empty = document.getElementById('zhwBookEmpty');
  if (empty) {
    empty.style.display = visible ? 'none' : 'block';
    empty.textContent = zhwBookState.keyword ? '没有找到相关账本' : '暂无账本，去账本模板新建一个吧';
  }
}

function zhwInitBooks() {
  document.querySelectorAll('[data-zhw-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('[data-zhw-tab]').forEach((el) => el.classList.remove('zhw_ssj_tabitem_active'));
      tab.classList.add('zhw_ssj_tabitem_active');
      zhwBookState.tab = tab.dataset.zhwTab;
      zhwRenderBooks();
    });
  });

  const search = document.getElementById('zhwBookSearch');
  if (search) {
    search.addEventListener('input', () => {
      zhwBookState.keyword = search.value.trim();
      zhwRenderBooks();
    });
  }

  const sync = document.getElementById('zhwSyncRow');
  if (sync) {
    sync.addEventListener('click', () => {
      zhwToast('已是最新账本数据');
    });
  }

  zhwRenderBooks();
}

document.addEventListener('DOMContentLoaded', zhwInitBooks);
