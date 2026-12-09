/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：账本模板脚本（模板分类筛选、搜索、空状态）
 */

const zhwTplState = { cat: '推荐', keyword: '' };

function zhwRenderTemplates() {
  const topics = Array.from(document.querySelectorAll('.zhw_ssj_topic'));
  let visibleTotal = 0;

  topics.forEach((topic) => {
    const items = Array.from(topic.querySelectorAll('[data-zhw-name]'));
    let visible = 0;
    items.forEach((item) => {
      const cats = (item.dataset.zhwCats || '').split(',');
      const matchCat = zhwTplState.cat === '推荐' || cats.includes(zhwTplState.cat);
      const matchKw = !zhwTplState.keyword || item.dataset.zhwName.includes(zhwTplState.keyword);
      const show = matchCat && matchKw;
      item.style.display = show ? '' : 'none';
      if (show) visible += 1;
    });
    topic.style.display = visible ? '' : 'none';
    visibleTotal += visible;
  });

  const empty = document.getElementById('zhwTplEmpty');
  if (empty) empty.style.display = visibleTotal ? 'none' : 'block';
}

function zhwInitTemplates() {
  document.querySelectorAll('[data-zhw-cat]').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('[data-zhw-cat]').forEach((el) => el.classList.remove('zhw_ssj_tabitem_active'));
      tab.classList.add('zhw_ssj_tabitem_active');
      zhwTplState.cat = tab.dataset.zhwCat;
      zhwRenderTemplates();
    });
  });

  const search = document.getElementById('zhwTplSearch');
  if (search) {
    search.addEventListener('input', () => {
      zhwTplState.keyword = search.value.trim();
      zhwRenderTemplates();
    });
  }

  document.querySelectorAll('.zhw_ssj_tpl_add').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      zhwToast('已添加模板，可在我的账本中查看');
      setTimeout(() => {
        location.href = 'books.html';
      }, 600);
    });
  });

  zhwRenderTemplates();
}

document.addEventListener('DOMContentLoaded', zhwInitTemplates);
