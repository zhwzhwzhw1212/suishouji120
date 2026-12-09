/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：后台用户管理脚本（列表、搜索、分页、新增、编辑、删除）
 */

const zhwUserState = { page: 1, size: 8, kw: '', editingId: 0, list: [] };

/* ---------------- 列表 ---------------- */
async function zhwLoadUsers() {
  const params = new URLSearchParams({
    page: zhwUserState.page,
    size: zhwUserState.size,
    kw: zhwUserState.kw
  });
  const res = await zhwRequest('/admin/users?' + params.toString(), { admin: true });
  const tbody = document.getElementById('zhwUserTbody');
  if (!res || res.code !== 0) {
    tbody.innerHTML = '<tr><td colspan="9">加载失败</td></tr>';
    return;
  }
  const { list, total, pages } = res.data;
  zhwUserState.list = list;
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:#8a9099;">没有符合条件的用户</td></tr>';
  } else {
    tbody.innerHTML = list.map((item) => `
      <tr>
        <td>${item.id}</td>
        <td>${zhwEscape(item.username)}</td>
        <td>${zhwEscape(item.nickname)}</td>
        <td>${zhwEscape(item.email) || '-'}</td>
        <td>${zhwEscape(item.phone) || '-'}</td>
        <td><span class="zhw_badge ${Number(item.role) === 1 ? 'zhw_badge_in' : 'zhw_badge_off'}">${Number(item.role) === 1 ? '管理员' : '普通用户'}</span></td>
        <td><span class="zhw_badge ${Number(item.status) === 1 ? 'zhw_badge_on' : 'zhw_badge_out'}">${Number(item.status) === 1 ? '正常' : '禁用'}</span></td>
        <td>${zhwEscape(item.created_at)}</td>
        <td>
          <div class="zhw_table_actions">
            <button class="zhw_btn_sm zhw_btn_edit" data-edit="${item.id}">编辑</button>
            <button class="zhw_btn_sm zhw_btn_del" data-del="${item.id}">删除</button>
          </div>
        </td>
      </tr>`).join('');
    tbody.querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', () => zhwOpenUserModal(Number(btn.dataset.edit)));
    });
    tbody.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => zhwDeleteUser(Number(btn.dataset.del)));
    });
  }
  zhwRenderPager(total, pages);
}

/* ---------------- 分页 ---------------- */
function zhwRenderPager(total, pages) {
  const wrap = document.getElementById('zhwAdminPager');
  wrap.innerHTML = `
    <button class="zhw_pager_btn" id="zhwPrev" ${zhwUserState.page <= 1 ? 'disabled' : ''}>上一页</button>
    <span class="zhw_pager_info">第 ${zhwUserState.page} / ${pages || 1} 页 · 共 ${total} 条</span>
    <button class="zhw_pager_btn" id="zhwNext" ${zhwUserState.page >= pages ? 'disabled' : ''}>下一页</button>`;
  document.getElementById('zhwPrev').addEventListener('click', () => {
    if (zhwUserState.page > 1) {
      zhwUserState.page -= 1;
      zhwLoadUsers();
    }
  });
  document.getElementById('zhwNext').addEventListener('click', () => {
    if (zhwUserState.page < pages) {
      zhwUserState.page += 1;
      zhwLoadUsers();
    }
  });
}

/* ---------------- 弹窗 ---------------- */
function zhwOpenUserModal(id) {
  zhwUserState.editingId = id || 0;
  document.getElementById('zhwModal').classList.add('zhw_modal_show');
  document.getElementById('zhwModalTitle').textContent = id ? '编辑用户 #' + id : '新增用户';
  document.getElementById('zhwFormError').textContent = '';
  document.getElementById('zhwPasswordField').style.display = id ? 'none' : 'flex';

  const item = zhwUserState.list.find((row) => Number(row.id) === id);
  if (item) {
    document.getElementById('zhwFormUsername').value = item.username;
    document.getElementById('zhwFormUsername').disabled = true;
    document.getElementById('zhwFormNickname').value = item.nickname;
    document.getElementById('zhwFormEmail').value = item.email || '';
    document.getElementById('zhwFormPhone').value = item.phone || '';
    document.getElementById('zhwFormRole').value = item.role;
    document.getElementById('zhwFormStatus').value = item.status;
  } else {
    document.getElementById('zhwFormUsername').value = '';
    document.getElementById('zhwFormUsername').disabled = false;
    document.getElementById('zhwFormNickname').value = '';
    document.getElementById('zhwFormPassword').value = '';
    document.getElementById('zhwFormEmail').value = '';
    document.getElementById('zhwFormPhone').value = '';
    document.getElementById('zhwFormRole').value = '0';
    document.getElementById('zhwFormStatus').value = '1';
  }
}

function zhwCloseModal() {
  document.getElementById('zhwModal').classList.remove('zhw_modal_show');
}

/* ---------------- 保存 ---------------- */
async function zhwSaveUser() {
  const errorEl = document.getElementById('zhwFormError');
  const isEdit = zhwUserState.editingId > 0;
  const data = {
    username: document.getElementById('zhwFormUsername').value.trim(),
    nickname: document.getElementById('zhwFormNickname').value.trim(),
    email: document.getElementById('zhwFormEmail').value.trim(),
    phone: document.getElementById('zhwFormPhone').value.trim(),
    role: Number(document.getElementById('zhwFormRole').value),
    status: Number(document.getElementById('zhwFormStatus').value)
  };
  if (!isEdit) {
    data.password = document.getElementById('zhwFormPassword').value;
    if (!/^[a-zA-Z0-9_]{4,20}$/.test(data.username)) {
      errorEl.textContent = '账号需为 4-20 位字母、数字或下划线';
      return;
    }
    if (String(data.password).length < 6) {
      errorEl.textContent = '密码长度不能少于 6 位';
      return;
    }
  }
  const res = await zhwRequest(
    isEdit ? '/admin/users/' + zhwUserState.editingId : '/admin/users',
    { method: isEdit ? 'PUT' : 'POST', data, admin: true }
  );
  if (!res || res.code !== 0) {
    errorEl.textContent = (res && res.msg) || '保存失败';
    return;
  }
  zhwToast(isEdit ? '修改成功' : '新增成功');
  zhwCloseModal();
  zhwLoadUsers();
}

/* ---------------- 删除 ---------------- */
async function zhwDeleteUser(id) {
  if (!confirm('确定删除该用户（ID：' + id + '）吗？')) return;
  const res = await zhwRequest('/admin/users/' + id, { method: 'DELETE', admin: true });
  if (!res || res.code !== 0) {
    zhwToast((res && res.msg) || '删除失败');
    return;
  }
  zhwToast('删除成功');
  zhwLoadUsers();
}

/* ---------------- 初始化 ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  if (!zhwAdminGuard()) return;
  const admin = JSON.parse(localStorage.getItem('zhw_admin_info') || '{}');
  document.getElementById('zhwAdminName').textContent = admin.nickname || admin.username || '管理员';
  zhwLoadUsers();

  document.getElementById('zhwSearchBtn').addEventListener('click', () => {
    zhwUserState.kw = document.getElementById('zhwSearchKw').value.trim();
    zhwUserState.page = 1;
    zhwLoadUsers();
  });
  document.getElementById('zhwSearchKw').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') document.getElementById('zhwSearchBtn').click();
  });
  document.getElementById('zhwAddBtn').addEventListener('click', () => zhwOpenUserModal(0));
  document.getElementById('zhwModalClose').addEventListener('click', zhwCloseModal);
  document.getElementById('zhwModalCancel').addEventListener('click', zhwCloseModal);
  document.getElementById('zhwModalSave').addEventListener('click', zhwSaveUser);
  document.getElementById('zhwAdminLogout').addEventListener('click', () => {
    zhwClearAdminLogin();
    location.href = 'login.html';
  });
});
