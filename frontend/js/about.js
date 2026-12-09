/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：关于页脚本（手风琴问答交互）
 */

document.addEventListener('DOMContentLoaded', () => {
  const items = document.querySelectorAll('#zhwAccordion .zhw_acc_item');
  items.forEach((item) => {
    item.querySelector('.zhw_acc_head').addEventListener('click', () => {
      const isOpen = item.classList.contains('zhw_acc_open');
      items.forEach((other) => other.classList.remove('zhw_acc_open'));
      if (!isOpen) item.classList.add('zhw_acc_open');
    });
  });
});
