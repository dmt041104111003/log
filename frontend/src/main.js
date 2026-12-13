import 'bootstrap/dist/css/bootstrap.min.css';

const $ = id => document.getElementById(id);
const statuses = { SUCCESS: 'Thành công', FAILED: 'Thất bại', ERROR: 'Lỗi' };
const label = value => Object.hasOwn(statuses, value) ? statuses[value] : value;
const size = 20;
let entries = [
  { timestamp: '2026-12-14 09:15', module: 'Đơn hàng', action: 'Duyệt đơn', actor: 'Quản lý mẫu', resourceId: 'DEMO-001', status: 'SUCCESS', before: { status: 'Chờ duyệt' }, after: { status: 'Đã duyệt' } },
  { timestamp: '2026-12-14 09:10', module: 'Kho', action: 'Tạo phiếu nhập', actor: 'Nhân viên mẫu', resourceId: 'DEMO-002', status: 'SUCCESS', after: { quantity: 120, unit: 'kg' } },
  { timestamp: '2026-12-14 09:02', module: 'Vận chuyển', action: 'Xác nhận xuất kho', actor: 'Nhân viên mẫu', resourceId: 'DEMO-003', status: 'FAILED', message: 'Số lượng yêu cầu vượt tồn kho.', before: { available: 20 }, after: { available: 20 } },
], page = 0, loadId = 0;

function cell(parent, tag, value, classes = '') {
  const node = document.createElement(tag);
  node.className = classes;
  node.textContent = value;
  parent.append(node);
  return node;
}

function render() {
  const query = $('search').value.trim().toLocaleLowerCase('vi');
  const status = $('status').value;
  const filtered = entries.filter(row => (!status || row.status === status) &&
    [row.timestamp, row.module, row.action, row.actor, row.resourceId, row.requestId, row.message]
      .some(value => String(value ?? '').toLocaleLowerCase('vi').includes(query)));
  const pages = Math.max(1, Math.ceil(filtered.length / size));
  page = Math.min(page, pages - 1);
  $('rows').replaceChildren();
  for (const entry of filtered.slice(page * size, (page + 1) * size)) {
    const row = cell($('rows'), 'tr', '');
    for (const key of ['timestamp', 'module', 'action', 'actor']) cell(row, 'td', String(entry[key] ?? '—'));
    cell(cell(row, 'td', ''), 'span', label(entry.status ?? '—'),
      `badge ${entry.status === 'SUCCESS' ? 'text-bg-success' : ['ERROR', 'FAILED'].includes(entry.status) ? 'text-bg-danger' : 'text-bg-secondary'}`);
    const button = cell(cell(row, 'td', ''), 'button', 'Xem', 'btn btn-sm btn-outline-primary');
    button.onclick = () => {
      const { before, after, ...metadata } = entry;
      for (const [key, value] of Object.entries({ metadata, before, after })) {
        $(key).textContent = value == null ? '—' : JSON.stringify(value, null, 2);
      }
      $('detail').showModal();
    };
  }
  if (!filtered.length) cell(cell($('rows'), 'tr', ''), 'td', 'Không có bản ghi phù hợp.').colSpan = 6;
  $('page').textContent = `${page + 1}/${pages} · ${filtered.length} bản ghi`;
  $('prev').disabled = !page;
  $('next').disabled = page + 1 >= pages;
  $('metrics').replaceChildren();
  for (const [title, count] of [['Tổng bản ghi', entries.length], ['Thành công', entries.filter(x => x.status === 'SUCCESS').length], ['Thất bại / Lỗi', entries.filter(x => ['ERROR', 'FAILED'].includes(x.status)).length]]) {
    const card = cell(cell($('metrics'), 'div', '', 'col-12 col-md-4'), 'div', '', 'card card-body');
    cell(card, 'span', title, 'text-body-secondary');
    cell(card, 'strong', count, 'fs-3');
  }
}

$('file').onchange = async () => {
  const id = ++loadId;
  const file = $('file').files[0];
  if (!file) return;
  try {
    if (file.size > 10 * 1024 * 1024) throw new Error('Tệp vượt giới hạn 10 MB.');
    const text = (await file.text()).trim();
    if (id !== loadId) return;
    let data;
    try {
      const json = JSON.parse(text);
      data = Array.isArray(json) ? json : [json];
    } catch {
      data = text.split(/\r?\n/).flatMap((line, index) => {
        if (!line.trim()) return [];
        try { return [JSON.parse(line)]; }
        catch { throw new Error(`JSON không hợp lệ ở dòng ${index + 1}.`); }
      });
    }
    if (data.some(row => !row || typeof row !== 'object' || Array.isArray(row))) throw new Error('Mỗi bản ghi phải là một đối tượng JSON.');
    entries = data;
    $('status').replaceChildren(new Option('Tất cả', ''),
      ...[...new Set(entries.map(row => row.status).filter(value => typeof value === 'string' && value))].map(value => new Option(label(value), value)));
    $('notice').textContent = `Đã nhập ${entries.length} bản ghi.`;
    page = 0;
    render();
  } catch (error) {
    if (id === loadId) $('notice').textContent = `${error.message} Dữ liệu trước đó được giữ nguyên.`;
  }
};
$('search').oninput = $('status').onchange = () => { page = 0; render(); };
$('prev').onclick = () => { page--; render(); };
$('next').onclick = () => { page++; render(); };
$('status').append(new Option('Thành công', 'SUCCESS'), new Option('Thất bại', 'FAILED'));
$('notice').textContent = 'Đang hiển thị dữ liệu minh họa. Không kết nối backend.';
render();
