/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：记一笔脚本（分类切换、表单校验、新增账目接口）
 */

let zhwCategoryAll = [];
let zhwCurrentType = 1;
let zhwSelectedCategory = 0;

/* ---------------- 渲染分类九宫格 ---------------- */
function zhwRenderCategories() {
  const grid = document.getElementById('zhwCatGrid');
  const list = zhwCategoryAll.filter((item) => Number(item.type) === zhwCurrentType);
  if (!list.length) {
    grid.innerHTML = '<div class="zhw_empty" style="grid-column: span 4;">该类型暂无分类</div>';
    return;
  }
  if (!list.some((item) => Number(item.id) === zhwSelectedCategory)) {
    zhwSelectedCategory = Number(list[0].id);
  }
  grid.innerHTML = list.map((item) => `
    <div class="zhw_cat_cell ${Number(item.id) === zhwSelectedCategory ? 'zhw_cat_active' : ''}" data-id="${item.id}">
      <span class="zhw_cat_dot_big" style="background:${item.color}">${zhwEscape(item.name).slice(0, 1)}</span>
      <span>${zhwEscape(item.name)}</span>
    </div>`).join('');

  grid.querySelectorAll('.zhw_cat_cell').forEach((cell) => {
    cell.addEventListener('click', () => {
      zhwSelectedCategory = Number(cell.dataset.id);
      grid.querySelectorAll('.zhw_cat_cell').forEach((c) => c.classList.remove('zhw_cat_active'));
      cell.classList.add('zhw_cat_active');
      const category = zhwCategoryAll.find((item) => Number(item.id) === zhwSelectedCategory);
      const titleInput = document.getElementById('zhwTitle');
      if (category && !titleInput.value) titleInput.placeholder = '例如：' + category.name;
    });
  });
}

/* ---------------- 加载分类 ---------------- */
async function zhwLoadCategories() {
  const res = await zhwRequest('/category/list');
  if (!res || res.code !== 0) {
    document.getElementById('zhwCatGrid').innerHTML = '<div class="zhw_empty" style="grid-column: span 4;">分类加载失败</div>';
    return;
  }
  zhwCategoryAll = res.data.list || [];
  zhwRenderCategories();
}

/* ---------------- 表单校验并提交 ---------------- */
function zhwValidateForm(amount) {
  if (!zhwSelectedCategory) return '请选择分类';
  if (!/^\d+(\.\d{1,2})?$/.test(amount)) return '金额格式不正确，最多两位小数';
  if (!(Number(amount) > 0)) return '金额必须大于 0';
  if (Number(amount) > 999999) return '金额过大，请检查输入';
  return '';
}

async function zhwSubmitRecord() {
  const amount = document.getElementById('zhwAmount').value.trim();
  const errorEl = document.getElementById('zhwAddError');
  const message = zhwValidateForm(amount);
  if (message) {
    errorEl.textContent = message;
    zhwToast(message);
    return;
  }
  errorEl.textContent = '';
  if (!zhwRequireLogin('登录后才能记账')) return;

  const category = zhwCategoryAll.find((item) => Number(item.id) === zhwSelectedCategory);
  const dateValue = document.getElementById('zhwDate').value;
  const button = document.getElementById('zhwSubmit');
  button.disabled = true;
  button.textContent = '保存中…';

  const res = await zhwRequest('/record/add', {
    method: 'POST',
    data: {
      category_id: zhwSelectedCategory,
      amount: Number(amount),
      title: document.getElementById('zhwTitle').value.trim() || (category ? category.name : ''),
      account: document.getElementById('zhwAccount').value,
      tags: document.getElementById('zhwTags').value.trim(),
      remark: document.getElementById('zhwRemark').value.trim(),
      record_date: dateValue ? dateValue.replace('T', ' ') : ''
    }
  });

  button.disabled = false;
  button.textContent = '保存这笔账';
  if (!res || res.code !== 0) {
    errorEl.textContent = (res && res.msg) || '保存失败';
    return;
  }
  zhwToast('记账成功');
  setTimeout(() => {
    location.href = 'detail.html?id=' + res.data.record.id;
  }, 700);
}

/* ---------------- 初始化 ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('zhwDate').value = zhwNowInput();
  zhwLoadCategories();

  document.querySelectorAll('#zhwTypeSwitch .zhw_type_item').forEach((item) => {
    item.addEventListener('click', () => {
      document.querySelectorAll('#zhwTypeSwitch .zhw_type_item').forEach((i) => i.classList.remove('zhw_type_active'));
      item.classList.add('zhw_type_active');
      zhwCurrentType = Number(item.dataset.type);
      zhwSelectedCategory = 0;
      zhwRenderCategories();
    });
  });

  document.getElementById('zhwSubmit').addEventListener('click', zhwSubmitRecord);
});
