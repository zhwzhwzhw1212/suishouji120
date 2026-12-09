/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：后台分类管理脚本（列表、搜索、分页、新增、编辑、删除）
 */

const zhwCatState = { page: 1, size: 8, kw: '', type: 0, editingId: 0, list: [] };

/* ---------------- 列表 ---------------- */
async function zhwLoadCategoryPage() {
  const params = new URLSearchParams({
    page: zhwCatState.page,
    size: zhwCatState.size,
    kw: zhwCatState.kw,
    type: zhwCatState.type
  });
  const res = await zhwRequest('/admin/categories?' + params.toString(), { admin: true });
  const tbody = document.getElementById('zhwCategoryTbody');
  if (!res || res.code !== 0) {
    tbody.innerHTML = '<tr><td colspan="8">加载失败</td></tr>';
    return;
  }
  const { list, total, pages } = res.data;
  zhwCatState.list = list;
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:#8a9099;">没有符合条件的分类</td></tr>';
  } else {
    tbody.innerHTML = list.map((item) => `
      <tr>
        <td>${item.id}</td>
        <td>${zhwEscape(item.name)}</td>
        <td><span class="zhw_badge ${Number(item.type) === 1 ? 'zhw_badge_out' : 'zhw_badge_in'}">${Number(item.type) === 1 ? '支出' : '收入'}</span></td>
        <td><span style="display:inline-block;width:14px;height:14px;border-radius:4px;vertical-align:middle;background:${item.color};margin-right:6px;"></span>${zhwEscape(item.color)}</td>
        <td>${zhwEscape(item.icon)}</td>
        <td>${item.sort}</td>
        <td><span class="zhw_badge ${Number(item.status) === 1 ? 'zhw_badge_on' : 'zhw_badge_off'}">${Number(item.status) === 1 ? '启用' : '停用'}</span></td>
        <td>
          <div class="zhw_table_actions">
            <button class="zhw_btn_sm zhw_btn_edit" data-edit="${item.id}">编辑</button>
            <button class="zhw_btn_sm zhw_btn_del" data-del="${item.id}">删除</button>
          </div>
        </td>
      </tr>`).join('');
    tbody.querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', () => zhwOpenCategoryModal(Number(btn.dataset.edit)));
    });
    tbody.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => zhwDeleteCategory(Number(btn.dataset.del)));
    });
  }
  zhwRenderPager(total, pages);
}

/* ---------------- 分页 ---------------- */
function zhwRenderPager(total, pages) {
  const wrap = document.getElementById('zhwAdminPager');
  wrap.innerHTML = `
    <button class="zhw_pager_btn" id="zhwPrev" ${zhwCatState.page <= 1 ? 'disabled' : ''}>上一页</button>
    <span class="zhw_pager_info">第 ${zhwCatState.page} / ${pages || 1} 页 · 共 ${total} 条</span>
    <button class="zhw_pager_btn" id="zhwNext" ${zhwCatState.page >= pages ? 'disabled' : ''}>下一页</button>`;
  document.getElementById('zhwPrev').addEventListener('click', () => {
    if (zhwCatState.page > 1) {
      zhwCatState.page -= 1;
      zhwLoadCategoryPage();
    }
  });
  document.getElementById('zhwNext').addEventListener('click', () => {
    if (zhwCatState.page < pages) {
      zhwCatState.page += 1;
      zhwLoadCategoryPage();
    }
  });
}

/* ---------------- 弹窗 ---------------- */
function zhwOpenCategoryModal(id) {
  zhwCatState.editingId = id || 0;
  document.getElementById('zhwModal').classList.add('zhw_modal_show');
  document.getElementById('zhwModalTitle').textContent = id ? '编辑分类 #' + id : '新增分类';
  document.getElementById('zhwFormError').textContent = '';

  const item = zhwCatState.list.find((row) => Number(row.id) === id);
  if (item) {
    document.getElementById('zhwFormName').value = item.name;
    document.getElementById('zhwFormType').value = item.type;
    document.getElementById('zhwFormColor').value = item.color;
    document.getElementById('zhwFormIcon').value = item.icon;
    document.getElementById('zhwFormSort').value = item.sort;
    document.getElementById('zhwFormStatus').value = item.status;
  } else {
    document.getElementById('zhwFormName').value = '';
    document.getElementById('zhwFormType').value = '1';
    document.getElementById('zhwFormColor').value = '#ff7a2f';
    document.getElementById('zhwFormIcon').value = '';
    document.getElementById('zhwFormSort').value = '';
    document.getElementById('zhwFormStatus').value = '1';
  }
}

function zhwCloseModal() {
  document.getElementById('zhwModal').classList.remove('zhw_modal_show');
}

/* ---------------- 保存 ---------------- */
async function zhwSaveCategory() {
  const name = document.getElementById('zhwFormName').value.trim();
  const errorEl = document.getElementById('zhwFormError');
  if (!name) {
    errorEl.textContent = '请填写分类名称';
    return;
  }
  const data = {
    name,
    type: Number(document.getElementById('zhwFormType').value),
    color: document.getElementById('zhwFormColor').value,
    icon: document.getElementById('zhwFormIcon').value.trim() || 'moren',
    sort: Number(document.getElementById('zhwFormSort').value) || 99,
    status: Number(document.getElementById('zhwFormStatus').value)
  };
  const isEdit = zhwCatState.editingId > 0;
  const res = await zhwRequest(
    isEdit ? '/admin/categories/' + zhwCatState.editingId : '/admin/categories',
    { method: isEdit ? 'PUT' : 'POST', data, admin: true }
  );
  if (!res || res.code !== 0) {
    errorEl.textContent = (res && res.msg) || '保存失败';
    return;
  }
  zhwToast(isEdit ? '修改成功' : '新增成功');
  zhwCloseModal();
  zhwLoadCategoryPage();
}

/* ---------------- 删除 ---------------- */
async function zhwDeleteCategory(id) {
  if (!confirm('删除分类后，该分类下的账目会失去分类信息，确定删除（ID：' + id + '）吗？')) return;
  const res = await zhwRequest('/admin/categories/' + id, { method: 'DELETE', admin: true });
  if (!res || res.code !== 0) {
    zhwToast((res && res.msg) || '删除失败');
    return;
  }
  zhwToast('删除成功');
  zhwLoadCategoryPage();
}

/* ---------------- 初始化 ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  if (!zhwAdminGuard()) return;
  const admin = JSON.parse(localStorage.getItem('zhw_admin_info') || '{}');
  document.getElementById('zhwAdminName').textContent = admin.nickname || admin.username || '管理员';
  zhwLoadCategoryPage();

  document.getElementById('zhwSearchBtn').addEventListener('click', () => {
    zhwCatState.kw = document.getElementById('zhwSearchKw').value.trim();
    zhwCatState.type = Number(document.getElementById('zhwSearchType').value);
    zhwCatState.page = 1;
    zhwLoadCategoryPage();
  });
  document.getElementById('zhwSearchKw').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') document.getElementById('zhwSearchBtn').click();
  });
  document.getElementById('zhwAddBtn').addEventListener('click', () => zhwOpenCategoryModal(0));
  document.getElementById('zhwModalClose').addEventListener('click', zhwCloseModal);
  document.getElementById('zhwModalCancel').addEventListener('click', zhwCloseModal);
  document.getElementById('zhwModalSave').addEventListener('click', zhwSaveCategory);
  document.getElementById('zhwAdminLogout').addEventListener('click', () => {
    zhwClearAdminLogin();
    location.href = 'login.html';
  });
});
