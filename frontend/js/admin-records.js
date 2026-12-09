/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：后台账目管理脚本（列表、搜索、分页、新增、编辑、删除）
 */

const zhwRecState = { page: 1, size: 8, kw: '', type: 0, editingId: 0 };
let zhwCategories = [];

/* ---------------- 分类下拉 ---------------- */
async function zhwLoadCategories() {
  const res = await zhwRequest('/category/list');
  if (!res || res.code !== 0) return;
  zhwCategories = res.data.list || [];
  document.getElementById('zhwFormCategory').innerHTML = zhwCategories
    .map((item) => `<option value="${item.id}">${zhwEscape(item.name)}（${Number(item.type) === 1 ? '支出' : '收入'}）</option>`)
    .join('');
}

/* ---------------- 列表 ---------------- */
async function zhwLoadRecords() {
  const params = new URLSearchParams({
    page: zhwRecState.page,
    size: zhwRecState.size,
    kw: zhwRecState.kw,
    type: zhwRecState.type
  });
  const res = await zhwRequest('/admin/records?' + params.toString(), { admin: true });
  const tbody = document.getElementById('zhwRecordTbody');
  if (!res || res.code !== 0) {
    tbody.innerHTML = '<tr><td colspan="9">加载失败</td></tr>';
    return;
  }
  const { list, total, pages } = res.data;
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:#8a9099;">没有符合条件的账目</td></tr>';
  } else {
    tbody.innerHTML = list.map((item) => `
      <tr>
        <td>${item.id}</td>
        <td>${zhwEscape(item.title)}</td>
        <td>${zhwEscape(item.category_name)}</td>
        <td><span class="zhw_badge ${Number(item.type) === 1 ? 'zhw_badge_out' : 'zhw_badge_in'}">${Number(item.type) === 1 ? '支出' : '收入'}</span></td>
        <td>¥${zhwMoney(item.amount)}</td>
        <td>${zhwEscape(item.account)}</td>
        <td>${zhwEscape(item.record_date)}</td>
        <td>${zhwEscape(item.user_nickname || '-')}</td>
        <td>
          <div class="zhw_table_actions">
            <button class="zhw_btn_sm zhw_btn_edit" data-edit="${item.id}">编辑</button>
            <button class="zhw_btn_sm zhw_btn_del" data-del="${item.id}">删除</button>
          </div>
        </td>
      </tr>`).join('');
    tbody.querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', () => zhwOpenRecordModal(Number(btn.dataset.edit), list));
    });
    tbody.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => zhwDeleteRecord(Number(btn.dataset.del)));
    });
  }
  zhwRenderPager(total, pages);
}

/* ---------------- 分页 ---------------- */
function zhwRenderPager(total, pages) {
  const wrap = document.getElementById('zhwAdminPager');
  wrap.innerHTML = `
    <button class="zhw_pager_btn" id="zhwPrev" ${zhwRecState.page <= 1 ? 'disabled' : ''}>上一页</button>
    <span class="zhw_pager_info">第 ${zhwRecState.page} / ${pages || 1} 页 · 共 ${total} 条</span>
    <button class="zhw_pager_btn" id="zhwNext" ${zhwRecState.page >= pages ? 'disabled' : ''}>下一页</button>`;
  document.getElementById('zhwPrev').addEventListener('click', () => {
    if (zhwRecState.page > 1) {
      zhwRecState.page -= 1;
      zhwLoadRecords();
    }
  });
  document.getElementById('zhwNext').addEventListener('click', () => {
    if (zhwRecState.page < pages) {
      zhwRecState.page += 1;
      zhwLoadRecords();
    }
  });
}

/* ---------------- 弹窗 ---------------- */
function zhwOpenRecordModal(id, list) {
  zhwRecState.editingId = id || 0;
  document.getElementById('zhwModal').classList.add('zhw_modal_show');
  document.getElementById('zhwModalTitle').textContent = id ? '编辑账目 #' + id : '新增账目';
  document.getElementById('zhwFormError').textContent = '';

  if (id) {
    const record = list.find((item) => Number(item.id) === id);
    if (record) {
      document.getElementById('zhwFormTitle').value = record.title || '';
      document.getElementById('zhwFormCategory').value = record.category_id;
      document.getElementById('zhwFormAmount').value = record.amount;
      document.getElementById('zhwFormAccount').value = record.account;
      document.getElementById('zhwFormDate').value = String(record.record_date).replace(' ', 'T').slice(0, 16);
      document.getElementById('zhwFormTags').value = record.tags || '';
      document.getElementById('zhwFormRemark').value = record.remark || '';
    }
  } else {
    document.getElementById('zhwFormTitle').value = '';
    document.getElementById('zhwFormCategory').selectedIndex = 0;
    document.getElementById('zhwFormAmount').value = '';
    document.getElementById('zhwFormAccount').value = '微信';
    document.getElementById('zhwFormDate').value = zhwNowInput();
    document.getElementById('zhwFormTags').value = '';
    document.getElementById('zhwFormRemark').value = '';
  }
}

function zhwCloseModal() {
  document.getElementById('zhwModal').classList.remove('zhw_modal_show');
}

/* ---------------- 保存 ---------------- */
async function zhwSaveRecord() {
  const amount = document.getElementById('zhwFormAmount').value.trim();
  const errorEl = document.getElementById('zhwFormError');
  if (!/^\d+(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) {
    errorEl.textContent = '请输入正确金额（最多两位小数）';
    return;
  }
  const data = {
    category_id: Number(document.getElementById('zhwFormCategory').value),
    title: document.getElementById('zhwFormTitle').value.trim(),
    amount: Number(amount),
    account: document.getElementById('zhwFormAccount').value,
    record_date: (document.getElementById('zhwFormDate').value || '').replace('T', ' '),
    tags: document.getElementById('zhwFormTags').value.trim(),
    remark: document.getElementById('zhwFormRemark').value.trim()
  };
  if (!data.title) {
    errorEl.textContent = '请填写账目名称';
    return;
  }
  const isEdit = zhwRecState.editingId > 0;
  const res = await zhwRequest(
    isEdit ? '/admin/records/' + zhwRecState.editingId : '/admin/records',
    { method: isEdit ? 'PUT' : 'POST', data, admin: true }
  );
  if (!res || res.code !== 0) {
    errorEl.textContent = (res && res.msg) || '保存失败';
    return;
  }
  zhwToast(isEdit ? '修改成功' : '新增成功');
  zhwCloseModal();
  zhwLoadRecords();
}

/* ---------------- 删除 ---------------- */
async function zhwDeleteRecord(id) {
  if (!confirm('确定删除该账目（ID：' + id + '）吗？')) return;
  const res = await zhwRequest('/admin/records/' + id, { method: 'DELETE', admin: true });
  if (!res || res.code !== 0) {
    zhwToast((res && res.msg) || '删除失败');
    return;
  }
  zhwToast('删除成功');
  zhwLoadRecords();
}

/* ---------------- 初始化 ---------------- */
document.addEventListener('DOMContentLoaded', async () => {
  if (!zhwAdminGuard()) return;
  const admin = JSON.parse(localStorage.getItem('zhw_admin_info') || '{}');
  document.getElementById('zhwAdminName').textContent = admin.nickname || admin.username || '管理员';

  await zhwLoadCategories();
  zhwLoadRecords();

  document.getElementById('zhwSearchBtn').addEventListener('click', () => {
    zhwRecState.kw = document.getElementById('zhwSearchKw').value.trim();
    zhwRecState.type = Number(document.getElementById('zhwSearchType').value);
    zhwRecState.page = 1;
    zhwLoadRecords();
  });
  document.getElementById('zhwSearchKw').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') document.getElementById('zhwSearchBtn').click();
  });
  document.getElementById('zhwAddBtn').addEventListener('click', () => zhwOpenRecordModal(0));
  document.getElementById('zhwModalClose').addEventListener('click', zhwCloseModal);
  document.getElementById('zhwModalCancel').addEventListener('click', zhwCloseModal);
  document.getElementById('zhwModalSave').addEventListener('click', zhwSaveRecord);
  document.getElementById('zhwAdminLogout').addEventListener('click', () => {
    zhwClearAdminLogin();
    location.href = 'login.html';
  });
});
