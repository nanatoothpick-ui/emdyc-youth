// ─── DATA ───────────────────────────────────────────────────────────────────
const COLORS = ['#C9933A','#4CAF7D','#5B9CF6','#E07A35','#A67CC5','#E05580','#5BC0C0','#E0A030'];
let db = { members: [], attendance: [], dues: [] };
let filters = { group: 'all', dept: 'all' };
let attFilter = 'all';
let attModalFilter = 'all';

function load() {
  try { const s = localStorage.getItem('emdc_db'); if (s) db = JSON.parse(s); } catch(e) {}
}
function save() {
  try { localStorage.setItem('emdc_db', JSON.stringify(db)); } catch(e) {}
}
function uid() { return Date.now().toString(36) + Math.random().toString(36).substr(2,5); }
function avatarBg(name) { return COLORS[name.charCodeAt(0) % COLORS.length] + '33'; }
function avatarColor(name) { return COLORS[name.charCodeAt(0) % COLORS.length]; }
function initials(name) { return name.split(' ').map(w => w[0]).join('').toUpperCase().substr(0,2); }
function formatDate(d) { if (!d) return '—'; const p = d.split('-'); return p[2]+'/'+p[1]+'/'+p[0]; }
function groupBadge(g) {
  if (!g) return '<span class="badge badge-blue">—</span>';
  if (g === 'Upper Youth') return '<span class="badge badge-upper"><i class="ti ti-users" style="font-size:10px"></i> Upper Youth</span>';
  if (g === 'Lower Youth') return '<span class="badge badge-lower"><i class="ti ti-user" style="font-size:10px"></i> Lower Youth</span>';
  if (g === 'Youth Executive') return '<span class="badge badge-exec"><i class="ti ti-crown" style="font-size:10px"></i> Executive</span>';
  return `<span class="badge badge-blue">${g}</span>`;
}
function groupDot(g) {
  if (g === 'Upper Youth') return '<div class="group-dot dot-upper"></div>';
  if (g === 'Lower Youth') return '<div class="group-dot dot-lower"></div>';
  if (g === 'Youth Executive') return '<div class="group-dot dot-exec"></div>';
  return '<div class="group-dot" style="background:var(--text3)"></div>';
}
function getAge(dob) {
  if (!dob) return null;
  const b = new Date(dob), n = new Date();
  let age = n.getFullYear() - b.getFullYear();
  if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) age--;
  return age;
}
function suggestGroup() {
  const dob = document.getElementById('m-dob').value;
  const note = document.getElementById('group-auto-note');
  const text = document.getElementById('group-auto-text');
  if (!dob) { note.style.display = 'none'; return; }
  const age = getAge(dob);
  if (age === null) { note.style.display = 'none'; return; }
  const sel = document.getElementById('m-group');
  if (age >= 13 && age <= 17) {
    if (!sel.value) sel.value = 'Lower Youth';
    text.textContent = `Age ${age} → suggested group: Lower Youth (13–17)`;
    note.style.display = 'flex';
  } else if (age >= 18 && age <= 35) {
    if (!sel.value) sel.value = 'Upper Youth';
    text.textContent = `Age ${age} → suggested group: Upper Youth (18–35)`;
    note.style.display = 'flex';
  } else {
    text.textContent = `Age ${age} — please select group manually.`;
    note.style.display = 'flex';
  }
}
function waLink(phone, name) {
  const clean = (phone || '').replace(/[^0-9]/g, '');
  if (!clean) return '';
  const msg = encodeURIComponent(`Happy Birthday ${name}! 🎉 Wishing you a wonderful day filled with joy and blessings. With love from the Etherean Mission Dynamic Club 🙏`);
  return `<a href="https://wa.me/${clean}?text=${msg}" target="_blank" style="text-decoration:none"><button class="btn btn-outline btn-sm" style="color:var(--green);border-color:rgba(76,175,125,0.25)"><i class="ti ti-brand-whatsapp"></i> Send Wish</button></a>`;
}

// ─── NAVIGATION ──────────────────────────────────────────────────────────────
function showPage(id, el) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');
  if (el) el.classList.add('active');
  renderAll();
}

// ─── MODALS ──────────────────────────────────────────────────────────────────
function openModal(id) {
  if (id === 'take-attendance') {
    document.getElementById('att-date').value = new Date().toISOString().split('T')[0];
    document.getElementById('att-program').value = '';
    attModalFilter = 'all';
    document.querySelectorAll('.att-tab').forEach(t => t.classList.remove('active'));
    document.querySelector('.att-tab').classList.add('active');
    renderAttChecklist();
  }
  if (id === 'add-dues') {
    document.getElementById('dues-date').value = new Date().toISOString().split('T')[0];
    const sel = document.getElementById('dues-member');
    sel.innerHTML = '<option value="">Select member...</option>';
    [...db.members].filter(m => m.status === 'Active')
      .sort((a, b) => a.name.localeCompare(b.name))
      .forEach(m => { sel.innerHTML += `<option value="${m.id}">${m.name} (${m.group||'—'})</option>`; });
  }
  document.getElementById('modal-' + id).classList.add('open');
}
function closeModal(id) { document.getElementById('modal-' + id).classList.remove('open'); }

// ─── SAVE MEMBER ─────────────────────────────────────────────────────────────
function saveMember() {
  const fname = document.getElementById('m-fname').value.trim();
  const lname = document.getElementById('m-lname').value.trim();
  const group = document.getElementById('m-group').value;
  if (!fname || !lname) { alert('Please enter first and last name.'); return; }
  if (!group) { alert('Please select a youth group.'); return; }
  const m = {
    id: uid(), name: fname + ' ' + lname,
    dob: document.getElementById('m-dob').value,
    gender: document.getElementById('m-gender').value,
    phone: document.getElementById('m-phone').value.trim(),
    group, dept: document.getElementById('m-dept').value,
    address: document.getElementById('m-address').value.trim(),
    ecName: document.getElementById('m-ec-name').value.trim(),
    ecPhone: document.getElementById('m-ec-phone').value.trim(),
    tier: document.getElementById('m-tier').value,
    status: document.getElementById('m-status').value,
    joined: new Date().toISOString().split('T')[0]
  };
  db.members.push(m); save();
  ['m-fname','m-lname','m-dob','m-phone','m-address','m-ec-name','m-ec-phone'].forEach(i => document.getElementById(i).value = '');
  ['m-gender','m-dept','m-tier','m-group'].forEach(i => document.getElementById(i).value = '');
  document.getElementById('m-status').value = 'Active';
  document.getElementById('group-auto-note').style.display = 'none';
  closeModal('add-member'); renderAll();
}

// ─── VIEW MEMBER ─────────────────────────────────────────────────────────────
function viewMember(id) {
  const m = db.members.find(x => x.id === id); if (!m) return;
  document.getElementById('view-member-name').textContent = m.name;
  document.getElementById('view-member-group-badge').innerHTML = groupBadge(m.group);
  const av = document.getElementById('view-member-avatar');
  av.textContent = initials(m.name);
  av.style.background = avatarBg(m.name);
  av.style.color = avatarColor(m.name);
  const totalSessions = db.attendance.length;
  const present = db.attendance.filter(s => s.present.includes(id)).length;
  const totalDues = db.dues.filter(d => d.memberId === id).reduce((s, d) => s + d.amount, 0);
  const age = m.dob ? getAge(m.dob) : null;
  document.getElementById('view-member-body').innerHTML = `
    <div class="detail-row">
      <div class="detail-item"><div class="lbl">Date of Birth</div><div class="val">${m.dob ? formatDate(m.dob) + (age !== null ? ` (age ${age})` : '') : '—'}</div></div>
      <div class="detail-item"><div class="lbl">Gender</div><div class="val">${m.gender||'—'}</div></div>
      <div class="detail-item"><div class="lbl">Phone</div><div class="val">${m.phone||'—'}</div></div>
      <div class="detail-item"><div class="lbl">Department</div><div class="val">${m.dept||'—'}</div></div>
      <div class="detail-item"><div class="lbl">Address</div><div class="val">${m.address||'—'}</div></div>
      <div class="detail-item"><div class="lbl">Dues Tier</div><div class="val" style="color:var(--gold)">${m.tier||'Not set'}</div></div>
      <div class="detail-item"><div class="lbl">Emergency Contact</div><div class="val">${m.ecName||'—'}</div></div>
      <div class="detail-item"><div class="lbl">Emergency Phone</div><div class="val">${m.ecPhone||'—'}</div></div>
      <div class="detail-item"><div class="lbl">Status</div><div class="val"><span class="badge ${m.status==='Active'?'badge-green':'badge-red'}">${m.status}</span></div></div>
      <div class="detail-item"><div class="lbl">Joined</div><div class="val">${m.joined ? formatDate(m.joined) : '—'}</div></div>
    </div>
    <div class="stats-mini">
      <div class="stats-mini-item"><div class="stats-mini-val" style="color:var(--gold)">${totalSessions > 0 ? Math.round(present/totalSessions*100)+'%' : '—'}</div><div class="stats-mini-lbl">Attendance</div></div>
      <div class="stats-mini-item"><div class="stats-mini-val" style="color:var(--green)">GH₵${totalDues.toFixed(0)}</div><div class="stats-mini-lbl">Dues Paid</div></div>
      <div class="stats-mini-item"><div class="stats-mini-val" style="color:var(--blue)">${present}/${totalSessions}</div><div class="stats-mini-lbl">Sessions</div></div>
    </div>`;
  document.getElementById('view-delete-btn').onclick = () => {
    if (confirm('Delete ' + m.name + '? This cannot be undone.')) {
      db.members = db.members.filter(x => x.id !== id); save(); closeModal('view-member'); renderAll();
    }
  };
  openModal('view-member');
}

// ─── ATTENDANCE ───────────────────────────────────────────────────────────────
function setAttModalTab(filter, el) {
  attModalFilter = filter;
  document.querySelectorAll('.att-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  renderAttChecklist();
}
function renderAttChecklist() {
  const c = document.getElementById('att-checklist');
  let members = db.members.filter(m => m.status === 'Active');
  if (attModalFilter !== 'all') members = members.filter(m => m.group === attModalFilter);
  members.sort((a, b) => a.name.localeCompare(b.name));
  if (!members.length) { c.innerHTML = '<div class="empty-state">No active members in this group</div>'; return; }
  c.innerHTML = members.map(m => `
    <label class="att-check-item" id="att-item-${m.id}" onclick="updatePresentCount()">
      <input type="checkbox" value="${m.id}" onchange="toggleCheckItem('${m.id}',this.checked)">
      ${groupDot(m.group)}
      <div class="avatar" style="background:${avatarBg(m.name)};color:${avatarColor(m.name)}">${initials(m.name)}</div>
      <div style="flex:1"><span style="font-size:13px;color:var(--text)">${m.name}</span></div>
      <span style="font-size:11px;color:var(--text3)">${m.dept||''}</span>
      ${groupBadge(m.group)}
    </label>`).join('');
  updatePresentCount();
}
function toggleCheckItem(id, checked) {
  const el = document.getElementById('att-item-' + id);
  if (el) el.classList.toggle('checked', checked);
  updatePresentCount();
}
function updatePresentCount() {
  const count = document.querySelectorAll('#att-checklist input:checked').length;
  document.getElementById('att-present-count').textContent = count + ' marked present';
}
function markAll(state) {
  document.querySelectorAll('#att-checklist input[type=checkbox]').forEach(cb => {
    cb.checked = state;
    const el = document.getElementById('att-item-' + cb.value);
    if (el) el.classList.toggle('checked', state);
  });
  updatePresentCount();
}
function saveAttendance() {
  const prog = document.getElementById('att-program').value.trim();
  const date = document.getElementById('att-date').value;
  if (!prog || !date) { alert('Please enter a program name and date.'); return; }
  const checked = [...document.querySelectorAll('#att-checklist input:checked')].map(i => i.value);
  // All active members across all groups
  const allActive = db.members.filter(m => m.status === 'Active').map(m => m.id);
  const session = { id: uid(), program: prog, date, present: checked, absent: allActive.filter(id => !checked.includes(id)) };
  db.attendance.push(session); save();
  closeModal('take-attendance'); renderAll();
}
function setAttTab(tab, el) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('att-tab-records').style.display = tab === 'records' ? 'block' : 'none';
  document.getElementById('att-tab-summary').style.display = tab === 'summary' ? 'block' : 'none';
  if (tab === 'summary') renderAttSummary();
}
function setAttFilter(f, el) {
  attFilter = f;
  document.querySelectorAll('#att-tab-summary .filter-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  renderAttSummary();
}

// ─── DUES ─────────────────────────────────────────────────────────────────────
function saveDues() {
  const mid = document.getElementById('dues-member').value;
  const amount = parseFloat(document.getElementById('dues-amount').value);
  if (!mid || !amount || amount <= 0) { alert('Please select a member and enter a valid amount.'); return; }
  const m = db.members.find(x => x.id === mid);
  const entry = {
    id: uid(), memberId: mid, memberName: m ? m.name : 'Unknown',
    memberGroup: m ? m.group : '',
    amount, tier: document.getElementById('dues-tier').value,
    date: document.getElementById('dues-date').value,
    note: document.getElementById('dues-note').value.trim()
  };
  db.dues.push(entry); save();
  document.getElementById('dues-amount').value = '';
  document.getElementById('dues-note').value = '';
  closeModal('add-dues'); renderAll();
}

// ─── FILTERS ─────────────────────────────────────────────────────────────────
function setFilter(type, val, el) {
  filters[type] = val;
  // Only deactivate chips in the same group
  const chips = el.parentElement.querySelectorAll('.filter-chip');
  // Find group: chips before and after divider are separate groups
  let inSameGroup = true;
  chips.forEach(c => {
    if (c.classList.contains('chip-divider')) { inSameGroup = false; return; }
    if (type === 'group' && !c.classList.contains('chip-divider') && (c.classList.contains('upper-chip') || c.classList.contains('lower-chip') || c.classList.contains('exec-chip') || c.textContent.trim() === 'All Groups')) {
      c.classList.remove('active');
    }
    if (type === 'dept' && !c.classList.contains('chip-divider') && (!c.classList.contains('upper-chip') && !c.classList.contains('lower-chip') && !c.classList.contains('exec-chip') && c.textContent.trim() !== 'All Groups')) {
      c.classList.remove('active');
    }
  });
  el.classList.add('active');
  renderMembersTable();
}

// ─── RENDER FUNCTIONS ─────────────────────────────────────────────────────────
function renderAll() {
  renderDashboard();
  renderMembersTable();
  renderAttendanceTable();
  renderDuesTable();
  renderBirthdays();
}

function renderDashboard() {
  const now = new Date(); const cm = now.getMonth() + 1;
  const upper = db.members.filter(m => m.group === 'Upper Youth').length;
  const lower = db.members.filter(m => m.group === 'Lower Youth').length;
  const exec = db.members.filter(m => m.group === 'Youth Executive').length;
  document.getElementById('stat-total').textContent = db.members.length;
  document.getElementById('stat-group-breakdown').textContent = `${upper} Upper · ${lower} Lower · ${exec} Exec`;
  document.getElementById('gc-upper').textContent = upper;
  document.getElementById('gc-lower').textContent = lower;
  document.getElementById('gc-exec').textContent = exec;
  const lastSession = db.attendance[db.attendance.length - 1];
  document.getElementById('stat-present').textContent = lastSession ? lastSession.present.length : '—';
  document.getElementById('stat-last-session').textContent = lastSession ? lastSession.program : 'No sessions yet';
  const monthStr = now.toISOString().substr(0, 7);
  const monthDues = db.dues.filter(d => d.date && d.date.substr(0,7) === monthStr).reduce((s,d) => s+d.amount, 0);
  document.getElementById('stat-dues').textContent = 'GH₵' + monthDues.toFixed(0);
  document.getElementById('stat-dues-month').textContent = now.toLocaleString('default',{month:'long',year:'numeric'});
  const bdays = db.members.filter(m => m.dob && parseInt(m.dob.split('-')[1]) === cm).length;
  document.getElementById('stat-bdays').textContent = bdays;
  document.getElementById('bday-count-badge').textContent = bdays;
  // Birthdays
  const bdayMembers = db.members.filter(m => m.dob && parseInt(m.dob.split('-')[1]) === cm)
    .sort((a,b) => parseInt(a.dob.split('-')[2]) - parseInt(b.dob.split('-')[2]));
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  document.getElementById('dash-birthdays').innerHTML = bdayMembers.length
    ? bdayMembers.slice(0,5).map(m => {
        const d = m.dob.split('-');
        return `<div class="birthday-item"><div class="bday-date" style="color:var(--gold)">${months[parseInt(d[1])-1]} ${parseInt(d[2])}</div>
          <div class="avatar" style="background:${avatarBg(m.name)};color:${avatarColor(m.name)}">${initials(m.name)}</div>
          <div style="flex:1"><div class="bday-name">${m.name}</div><div class="bday-sub">${m.group||'—'}</div></div>
          ${groupDot(m.group)}</div>`;
      }).join('')
    : '<div class="empty-state">No birthdays this month</div>';
  // Dues overview
  const duesEl = document.getElementById('dash-dues-overview');
  if (!db.dues.length) { duesEl.innerHTML = '<div class="empty-state">No dues recorded yet</div>'; }
  else {
    const byMember = {};
    db.dues.forEach(d => { byMember[d.memberId] = (byMember[d.memberId]||0) + d.amount; });
    const top = Object.entries(byMember).map(([id,amt]) => {
      const m = db.members.find(x => x.id === id);
      return { name: m ? m.name : 'Unknown', group: m ? m.group : '', amt };
    }).sort((a,b) => b.amt - a.amt).slice(0,5);
    const max = top[0]?.amt || 1;
    duesEl.innerHTML = top.map(p => `
      <div class="dues-row">
        <div style="flex:1"><div style="display:flex;align-items:center;gap:6px;margin-bottom:4px"><span style="font-size:13px;color:var(--text)">${p.name}</span>${groupDot(p.group)}</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${p.amt/max*100}%;background:var(--gold)"></div></div></div>
        <span style="color:var(--green);font-weight:600;margin-left:12px">GH₵${p.amt.toFixed(0)}</span>
      </div>`).join('');
  }
  // Recent members
  const tbody = document.getElementById('dash-members-table');
  const recent = db.members.slice(-6).reverse();
  if (!recent.length) { tbody.innerHTML = '<tr><td colspan="5" class="empty-td">No members yet. Add your first member!</td></tr>'; return; }
  tbody.innerHTML = recent.map(m => `
    <tr style="cursor:pointer" onclick="viewMember('${m.id}')">
      <td><div class="member-cell"><div class="avatar" style="background:${avatarBg(m.name)};color:${avatarColor(m.name)}">${initials(m.name)}</div>
        <div><div class="member-name">${m.name}</div></div></div></td>
      <td>${groupBadge(m.group)}</td>
      <td>${m.dept||'—'}</td>
      <td>${m.phone||'—'}</td>
      <td><span class="badge ${m.status==='Active'?'badge-green':'badge-red'}">${m.status}</span></td>
    </tr>`).join('');
}

function renderMembersTable() {
  const q = (document.getElementById('member-search')||{value:''}).value.toLowerCase();
  let data = db.members.filter(m => {
    const matchQ = !q || m.name.toLowerCase().includes(q) || m.phone.includes(q) || (m.dept||'').toLowerCase().includes(q) || (m.group||'').toLowerCase().includes(q);
    const matchGroup = filters.group === 'all' || m.group === filters.group;
    const matchDept = filters.dept === 'all' || m.dept === filters.dept;
    return matchQ && matchGroup && matchDept;
  });
  document.getElementById('members-count-sub').textContent = `${db.members.length} registered members`;
  const tbody = document.getElementById('members-table');
  if (!data.length) { tbody.innerHTML = '<tr><td colspan="8" class="empty-td">No members found</td></tr>'; return; }
  tbody.innerHTML = data.map(m => `
    <tr style="cursor:pointer" onclick="viewMember('${m.id}')">
      <td><div class="member-cell"><div class="avatar" style="background:${avatarBg(m.name)};color:${avatarColor(m.name)}">${initials(m.name)}</div>
        <div><div class="member-name">${m.name}</div></div></div></td>
      <td>${groupBadge(m.group)}</td>
      <td>${m.dob ? formatDate(m.dob) : '—'}</td>
      <td>${m.gender||'—'}</td>
      <td>${m.phone||'—'}</td>
      <td>${m.dept||'—'}</td>
      <td><span class="badge badge-gold">${m.tier||'Not set'}</span></td>
      <td><span class="badge ${m.status==='Active'?'badge-green':'badge-red'}">${m.status}</span></td>
    </tr>`).join('');
}

function renderAttendanceTable() {
  const tbody = document.getElementById('attendance-sessions-table');
  if (!db.attendance.length) { tbody.innerHTML = '<tr><td colspan="8" class="empty-td">No sessions recorded yet</td></tr>'; return; }
  const sorted = [...db.attendance].sort((a,b) => new Date(b.date) - new Date(a.date));
  const getGroup = (ids, group) => ids.filter(id => { const m = db.members.find(x => x.id===id); return m && m.group === group; }).length;
  tbody.innerHTML = sorted.map(s => {
    const total = s.present.length + s.absent.length;
    const rate = total > 0 ? Math.round(s.present.length / total * 100) : 0;
    const upP = getGroup(s.present, 'Upper Youth');
    const loP = getGroup(s.present, 'Lower Youth');
    const exP = getGroup(s.present, 'Youth Executive');
    return `<tr>
      <td>${formatDate(s.date)}</td>
      <td style="color:var(--text)">${s.program}</td>
      <td><span class="badge badge-upper">${upP}</span></td>
      <td><span class="badge badge-lower">${loP}</span></td>
      <td><span class="badge badge-exec">${exP}</span></td>
      <td><strong>${s.present.length}</strong></td>
      <td><div style="display:flex;align-items:center;gap:8px"><div class="progress-bar"><div class="progress-fill" style="width:${rate}%;background:${rate>=75?'var(--green)':rate>=50?'var(--gold)':'var(--red)'}"></div></div><span style="font-size:12px">${rate}%</span></div></td>
      <td><button class="btn btn-outline btn-sm" onclick="viewSession('${s.id}')">View</button></td>
    </tr>`;
  }).join('');
}

function renderAttSummary() {
  const tbody = document.getElementById('att-summary-table');
  const total = db.attendance.length;
  if (!total) { tbody.innerHTML = '<tr><td colspan="5" class="empty-td">No sessions yet</td></tr>'; return; }
  let members = db.members.filter(m => m.status === 'Active');
  if (attFilter !== 'all') members = members.filter(m => m.group === attFilter);
  const data = members.map(m => {
    const present = db.attendance.filter(s => s.present.includes(m.id)).length;
    const absent = db.attendance.filter(s => s.absent.includes(m.id)).length;
    const rate = total > 0 ? Math.round(present / total * 100) : 0;
    return { m, present, absent, rate };
  }).sort((a,b) => b.rate - a.rate);
  tbody.innerHTML = data.map(({m,present,absent,rate}) => `
    <tr onclick="viewMember('${m.id}')" style="cursor:pointer">
      <td><div class="member-cell"><div class="avatar" style="background:${avatarBg(m.name)};color:${avatarColor(m.name)}">${initials(m.name)}</div>
        <span style="color:var(--text)">${m.name}</span></div></td>
      <td>${groupBadge(m.group)}</td>
      <td><span class="badge badge-green">${present}</span></td>
      <td><span class="badge badge-red">${absent}</span></td>
      <td><div style="display:flex;align-items:center;gap:8px"><div class="progress-bar" style="min-width:80px"><div class="progress-fill" style="width:${rate}%;background:${rate>=75?'var(--green)':rate>=50?'var(--gold)':'var(--red)'}"></div></div><span style="font-size:12px">${rate}%</span></div></td>
    </tr>`).join('');
}

function viewSession(id) {
  const s = db.attendance.find(x => x.id === id); if (!s) return;
  const getName = (mid) => { const m = db.members.find(x => x.id === mid); return m ? m.name : 'Unknown'; };
  const getGrp = (mid) => { const m = db.members.find(x => x.id === mid); return m ? m.group : ''; };
  const groupList = (ids) => {
    const groups = ['Upper Youth','Lower Youth','Youth Executive'];
    return groups.map(g => {
      const inGroup = ids.filter(id => getGrp(id) === g);
      if (!inGroup.length) return '';
      return `<div class="session-group-row">${groupBadge(g)}<span style="font-size:12px;color:var(--text2)">${inGroup.map(getName).join(', ')}</span></div>`;
    }).join('');
  };
  document.getElementById('view-session-title').textContent = s.program + ' — ' + formatDate(s.date);
  document.getElementById('view-session-body').innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
      <div><div class="card-title" style="margin-bottom:10px;color:var(--green)">Present (${s.present.length})</div>${groupList(s.present)||'<div class="empty-state">None</div>'}</div>
      <div><div class="card-title" style="margin-bottom:10px;color:var(--red)">Absent (${s.absent.length})</div>${groupList(s.absent)||'<div class="empty-state">None</div>'}</div>
    </div>`;
  document.getElementById('delete-session-btn').onclick = () => {
    if (confirm('Delete this session?')) { db.attendance = db.attendance.filter(x => x.id !== id); save(); closeModal('view-session'); renderAll(); }
  };
  openModal('view-session');
}

function renderDuesTable() {
  const tbody = document.getElementById('dues-table');
  if (!db.dues.length) { tbody.innerHTML = '<tr><td colspan="6" class="empty-td">No payments recorded yet</td></tr>'; return; }
  const sorted = [...db.dues].sort((a,b) => new Date(b.date) - new Date(a.date));
  tbody.innerHTML = sorted.map(d => `
    <tr>
      <td><div class="member-cell"><div class="avatar" style="background:${avatarBg(d.memberName)};color:${avatarColor(d.memberName)}">${initials(d.memberName)}</div>
        <span style="color:var(--text)">${d.memberName}</span></div></td>
      <td>${groupBadge(d.memberGroup||'')}</td>
      <td style="color:var(--green);font-weight:600">GH₵${d.amount.toFixed(2)}</td>
      <td><span class="badge badge-gold">${d.tier}</span></td>
      <td>${d.date ? formatDate(d.date) : '—'}</td>
      <td style="color:var(--text3)">${d.note||'—'}</td>
    </tr>`).join('');
  const total = db.dues.reduce((s,d) => s+d.amount, 0);
  document.getElementById('dues-total').textContent = 'GH₵' + total.toFixed(2);
  const now = new Date(); const monthStr = now.toISOString().substr(0,7);
  const monthDues = db.dues.filter(d => d.date && d.date.substr(0,7) === monthStr);
  const monthTotal = monthDues.reduce((s,d) => s+d.amount, 0);
  document.getElementById('dues-month').textContent = 'GH₵' + monthTotal.toFixed(2);
  document.getElementById('dues-month-label').textContent = now.toLocaleString('default',{month:'long',year:'numeric'});
  const paidIds = new Set(monthDues.map(d => d.memberId));
  const active = db.members.filter(m => m.status === 'Active').length;
  document.getElementById('dues-paid-count').textContent = paidIds.size;
  document.getElementById('dues-pending-count').textContent = Math.max(0, active - paidIds.size);
}

function renderBirthdays() {
  const now = new Date(); const cm = now.getMonth()+1; const nm = cm===12?1:cm+1;
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const withDob = db.members.filter(m => m.dob);
  const sortByDay = (a,b) => parseInt(a.dob.split('-')[2]) - parseInt(b.dob.split('-')[2]);
  const thisMonth = withDob.filter(m => parseInt(m.dob.split('-')[1])===cm).sort(sortByDay);
  const nextMonth = withDob.filter(m => parseInt(m.dob.split('-')[1])===nm).sort(sortByDay);
  document.getElementById('bday-this-month-count').textContent = thisMonth.length;
  document.getElementById('bday-next-month-count').textContent = nextMonth.length;
  const bdayCard = m => {
    const d = m.dob.split('-');
    return `<div class="birthday-item">
      <div class="bday-date" style="color:var(--gold)">${months[parseInt(d[1])-1]}<br>${parseInt(d[2])}</div>
      <div class="avatar" style="background:${avatarBg(m.name)};color:${avatarColor(m.name)}">${initials(m.name)}</div>
      <div style="flex:1"><div class="bday-name">${m.name}</div><div class="bday-sub">${m.group||'—'}</div></div>
      ${waLink(m.phone, m.name)}
    </div>`;
  };
  document.getElementById('bdays-this-month').innerHTML = thisMonth.length ? thisMonth.map(bdayCard).join('') : '<div class="empty-state">No birthdays this month</div>';
  document.getElementById('bdays-next-month').innerHTML = nextMonth.length ? nextMonth.map(bdayCard).join('') : '<div class="empty-state">No birthdays next month</div>';
  const allSorted = [...withDob].sort((a,b) => {
    const am = parseInt(a.dob.split('-')[1]), bm = parseInt(b.dob.split('-')[1]);
    return am !== bm ? am - bm : parseInt(a.dob.split('-')[2]) - parseInt(b.dob.split('-')[2]);
  });
  const tbody = document.getElementById('all-birthdays-table');
  if (!allSorted.length) { tbody.innerHTML = '<tr><td colspan="6" class="empty-td">No birthdays on record. Add member dates of birth.</td></tr>'; return; }
  tbody.innerHTML = allSorted.map(m => {
    const parts = m.dob.split('-');
    return `<tr>
      <td><div class="member-cell"><div class="avatar" style="background:${avatarBg(m.name)};color:${avatarColor(m.name)}">${initials(m.name)}</div>
        <span style="color:var(--text)">${m.name}</span></div></td>
      <td>${groupBadge(m.group)}</td>
      <td style="color:var(--gold)">${months[parseInt(parts[1])-1]} ${parseInt(parts[2])}</td>
      <td>${m.dept||'—'}</td>
      <td>${m.phone||'—'}</td>
      <td>${waLink(m.phone, m.name)}</td>
    </tr>`;
  }).join('');
}

// ─── EXPORT / BACKUP ─────────────────────────────────────────────────────────
function downloadCSV(filename, rows) {
  const csv = rows.map(r => r.map(v => `"${(v||'').toString().replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
}
function exportMembers() {
  const headers = ['Name','Group','DOB','Gender','Phone','Department','Address','Emergency Name','Emergency Phone','Dues Tier','Status','Date Joined'];
  const rows = db.members.map(m => [m.name,m.group,m.dob,m.gender,m.phone,m.dept,m.address,m.ecName,m.ecPhone,m.tier,m.status,m.joined]);
  downloadCSV('emdc_members.csv', [headers,...rows]);
}
function exportCSV(type) {
  if (type === 'members') return exportMembers();
  if (type === 'attendance') {
    const headers = ['Date','Program','Present Count','Absent Count','Upper Present','Lower Present','Exec Present'];
    const getGroup = (ids, group) => ids.filter(id => { const m = db.members.find(x => x.id===id); return m && m.group===group; }).length;
    const rows = db.attendance.map(s => [s.date,s.program,s.present.length,s.absent.length,getGroup(s.present,'Upper Youth'),getGroup(s.present,'Lower Youth'),getGroup(s.present,'Youth Executive')]);
    downloadCSV('emdc_attendance.csv', [headers,...rows]);
  }
  if (type === 'dues') {
    const headers = ['Member','Group','Amount','Category','Date','Note'];
    const rows = db.dues.map(d => [d.memberName,d.memberGroup||'',d.amount,d.tier,d.date,d.note]);
    downloadCSV('emdc_dues.csv', [headers,...rows]);
  }
}
function exportBackup() {
  const blob = new Blob([JSON.stringify(db, null, 2)], {type:'application/json'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = `emdc_backup_${new Date().toISOString().split('T')[0]}.json`; a.click();
}
function restoreBackup(input) {
  const file = input.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      if (!data.members || !data.attendance || !data.dues) { alert('Invalid backup file.'); return; }
      if (confirm(`Restore backup? This will replace all current data.\n\nBackup contains: ${data.members.length} members, ${data.attendance.length} sessions, ${data.dues.length} dues records.`)) {
        db = data; save(); renderAll(); alert('Backup restored successfully!');
      }
    } catch(err) { alert('Could not read backup file. Please check the file and try again.'); }
  };
  reader.readAsText(file);
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
load(); renderAll();
document.querySelectorAll('.modal-overlay').forEach(m => {
  m.addEventListener('click', function(e) { if (e.target === this) this.classList.remove('open'); });
});
