// INT134 System Deployment — Conceptual Study Guide Controller

(function () {
  const STORAGE_KEY = 'int134_study_checked_v1';
  const THEME_KEY = 'int134_study_theme_v1';

  const state = {
    currentModuleId: 'overview',
    searchQuery: '',
    selfTest: false,
    revealedIds: new Set(),
    checkedIds: new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')),
    theme: localStorage.getItem(THEME_KEY) || 'dark',
  };

  const $ = (id) => document.getElementById(id);

  function saveChecked() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.checkedIds]));
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    $('themeToggleBtn').textContent = state.theme === 'dark' ? '☀️ โหมดสว่าง' : '🌙 โหมดมืด';
    localStorage.setItem(THEME_KEY, state.theme);
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function allSteps() {
    return STUDY_MODULES.flatMap(m => (m.steps || []).map(s => ({ ...s, moduleId: m.id, moduleTitle: m.navTitle })));
  }

  // --- SIDEBAR & PROGRESS ---
  function renderSidebar() {
    const navList = $('navList');
    navList.innerHTML = '';

    for (const mod of STUDY_MODULES) {
      const btn = document.createElement('button');
      btn.className = `nav-btn ${state.currentModuleId === mod.id && !state.searchQuery ? 'active' : ''}`;

      let pillHtml = '';
      if (mod.steps && mod.steps.length) {
        const done = mod.steps.filter(s => state.checkedIds.has(s.id)).length;
        const allDone = done === mod.steps.length;
        pillHtml = `<span class="nav-pill ${allDone ? 'done' : ''}">${done}/${mod.steps.length}</span>`;
      }

      btn.innerHTML = `
        <div class="nav-btn-top">
          <span>${esc(mod.navTitle)}</span>
          ${pillHtml}
        </div>
        <div class="nav-btn-desc">${esc(mod.navDesc)}</div>
      `;
      btn.addEventListener('click', () => {
        state.currentModuleId = mod.id;
        state.searchQuery = '';
        $('searchInput').value = '';
        closeMobileSidebar();
        renderAll();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      navList.appendChild(btn);
    }

    const total = allSteps().length;
    const done = allSteps().filter(s => state.checkedIds.has(s.id)).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    $('overallPct').textContent = `${pct}% (${done}/${total})`;
    $('overallBar').style.width = `${pct}%`;
  }

  // --- COPY BUTTON HELPER ---
  function makeCodeBox(codeText) {
    const id = 'code_' + Math.random().toString(36).slice(2, 9);
    return `
      <div class="code-box">
        <button class="copy-btn" data-copy-target="${id}">คัดลอก</button>
        <pre id="${id}">${esc(codeText)}</pre>
      </div>
    `;
  }

  // --- OVERVIEW PAGE ---
  function renderOverview() {
    $('moduleHeading').textContent = 'ภาพรวม & กลยุทธ์การสอบปฏิบัติ INT134';
    $('moduleSubtitle').textContent = 'Ubuntu 24.04 (Noble) · Closed Book · เข้าใจวิธีคิดเพื่อทำโจทย์ใหม่ได้เองโดยไม่ต้องท่องจำ';

    $('contentArea').innerHTML = `
      <div class="intro-banner">
        <h2>🎯 วิธีใช้เว็บนี้ให้สอบผ่านแบบ Closed Book</h2>
        <p>ข้อสอบจริงจะ<strong>ไม่บอกคำสั่ง</strong> แต่จะเขียนเป็น <em>ผลลัพธ์ (Outcomes)</em> และเปลี่ยนชื่อ path/user/port ใหม่ทั้งหมดจากแล็บที่เคยทำ ให้ฝึกอ่านทีละการ์ดตามลำดับ: <strong>แปลโจทย์ → เข้าใจว่าทำไมต้องใช้คำสั่งนี้ → ลองคิดเอง (เปิดสวิตช์ "โหมดฝึกคิดเอง" มุมขวาบน) → ตรวจเช็กผลด้วยตัวเองบน VM</strong></p>
      </div>

      <div class="section-heading">4 กฎทองในห้องสอบปฏิบัติ (พลาดบ่อยที่สุด!)</div>
      <div class="grid-2">
        <div class="info-card">
          <h3>1. อ่านชื่อจากโจทย์ใหม่ทุกตัว — ห้ามจำจากแล็บเก่า</h3>
          <p>ทุกชื่อในข้อสอบจริงจะถูกเปลี่ยนใหม่หมด (เช่น <code>/srv/board</code>, <code>depot</code>, <code>board.conf</code>) เช็กชื่อ path, user, port, log filename จากใบข้อสอบก่อนพิมพ์ทุกครั้ง</p>
        </div>
        <div class="info-card">
          <h3>2. จด "ค่าที่หายไปทันที" ก่อนกดคำสั่งถัดไป</h3>
          <ul>
            <li><code>apt-cache policy nginx</code> → จดเวอร์ชัน Ubuntu <strong>ก่อน</strong>เพิ่ม repo</li>
            <li><code>systemctl is-active &lt;svc&gt;</code> → จด <strong>ก่อน</strong>สั่ง start</li>
            <li><code>systemctl disable &lt;svc&gt;</code> → จด path หลัง <code>Removed</code></li>
            <li><code>IDENTIFIED BY RANDOM PASSWORD</code> → จดทันที! โชว์ครั้งเดียว</li>
          </ul>
        </div>
        <div class="info-card">
          <h3>3. แยก 3 สถานะให้ออก: Installed ≠ Active ≠ Enabled</h3>
          <ul>
            <li><strong>Installed:</strong> แค่มีไฟล์บนดิสก์ (<code>dpkg-query -W</code>)</li>
            <li><strong>Active:</strong> กำลังรันอยู่ตอนนี้ (<code>start/stop</code>, <code>is-active</code>)</li>
            <li><strong>Enabled:</strong> เปิดอัตโนมัติตอนบูต (<code>enable/disable</code>, <code>is-enabled</code>)</li>
          </ul>
        </div>
        <div class="info-card">
          <h3>4. Listening ≠ Reachable (เช็ก 2 ชั้นเสมอ)</h3>
          <p><code>curl localhost</code> ได้ไม่ได้แปลว่าข้างนอกเข้าได้! ต้องเช็กคู่กันเสมอ: <code>ss -tln</code> (บริการเปิดพอร์ตอยู่ไหม) + <code>sudo ufw status verbose</code> (Firewall เปิดให้ผ่านไหม)</p>
        </div>
      </div>

      <div class="section-heading">แพทเทิร์น 3 ขั้นตอนลง Vendor Repo (Nginx.org vs Node.js v24 ใช้สูตรเดียวกันเป๊ะ!)</div>
      <table class="data-table">
        <thead>
          <tr>
            <th>ขั้นตอน</th>
            <th>Nginx ล่าสุด (nginx.org)</th>
            <th>Node.js v24+ (NodeSource)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>1. โหลด GPG Key</strong><br><span class="muted">เก็บไว้ที่ /usr/share/keyrings/</span></td>
            <td><code>curl -fsSL https://nginx.org/keys/nginx_signing.key | sudo gpg --dearmor -o /usr/share/keyrings/nginx-archive-keyring.gpg</code></td>
            <td><code>curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | sudo gpg --dearmor -o /usr/share/keyrings/nodesource.gpg</code></td>
          </tr>
          <tr>
            <td><strong>2. เพิ่มไฟล์ Repo</strong><br><span class="muted">เก็บไว้ที่ /etc/apt/sources.list.d/</span></td>
            <td><code>deb [signed-by=/usr/share/keyrings/nginx-archive-keyring.gpg] http://nginx.org/packages/ubuntu noble nginx</code><br>→ <code>nginx.list</code></td>
            <td><code>deb [signed-by=/usr/share/keyrings/nodesource.gpg] https://deb.nodesource.com/node_24.x nodistro main</code><br>→ <code>nodesource.list</code></td>
          </tr>
          <tr>
            <td><strong>3. อัปเดต &amp; ติดตั้ง</strong></td>
            <td><code>sudo apt update && sudo apt install -y nginx</code><br>เช็ก: <code>nginx -v</code> (1.30.x), worker = <code>nginx</code></td>
            <td><code>sudo apt update && sudo apt install -y nodejs</code><br>เช็ก: <code>node -v</code> (v24.x)</td>
          </tr>
        </tbody>
      </table>

      <div class="section-heading">ตารางวินิจฉัยปัญหา (Troubleshooting Decision Tree)</div>
      <table class="data-table">
        <thead>
          <tr>
            <th>อาการที่เจอ</th>
            <th>สาเหตุที่แท้จริง</th>
            <th>คำสั่งเช็ก &amp; แก้ทันที</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>curl: (7) Connection refused</code></td>
            <td>Service ไม่ได้รัน หรือไม่ได้ listen บนพอร์ตนั้น</td>
            <td><code>systemctl status nginx</code> · <code>ss -tln</code> → <code>sudo systemctl start ...</code></td>
          </tr>
          <tr>
            <td><code>curl: (28) Connection timed out</code> (ค้างเงียบ)</td>
            <td><strong>UFW Firewall</strong> บล็อกพอร์ตนั้นอยู่!</td>
            <td><code>sudo ufw status verbose</code> → <code>sudo ufw allow 80/tcp</code></td>
          </tr>
          <tr>
            <td>เข้าเว็บได้แต่เจอ <strong>Welcome to nginx!</strong></td>
            <td><code>default.conf</code> ยังทำงานอยู่ หรือ block ของเราไม่ใช่ <code>default_server</code> หรือลืม <code>reload</code></td>
            <td><code>sudo mv /etc/nginx/conf.d/default.conf .../default.conf.disabled</code> + <code>listen 80 default_server;</code> + <code>sudo nginx -t && sudo systemctl reload nginx</code></td>
          </tr>
          <tr>
            <td>เข้าเว็บได้แต่เจอ <strong>403 Forbidden / 404 Not Found</strong></td>
            <td>ไฟล์ <code>index.html</code> ไม่ได้อยู่ชั้นแรกของ <code>root</code> (แตกไฟล์ซ้อนโฟลเดอร์เพราะลืม <code>--strip-components=1</code>) หรือสิทธิ์ไฟล์ไม่ให้อื่นอ่าน</td>
            <td><code>ls -la /var/www/board</code> → เช็กว่าเห็น <code>index.html</code> ตรงๆ และมีสิทธิ์อ่าน (<code>644</code>)</td>
          </tr>
          <tr>
            <td><code>Permission denied</code> ตอนแตกไฟล์ / แก้ไฟล์ใน <code>/srv/...</code></td>
            <td>สร้างโฟลเดอร์ด้วย <code>root</code> แล้วยังไม่เปลี่ยน owner หรือเผลอใช้ <code>sudo tar</code></td>
            <td><code>ls -ld /srv/...</code> → สร้างด้วย <code>sudo install -d -o sysadmin -g sysadmin -m 2775</code> ก่อนเสมอ แล้วแตกไฟล์โดย<strong>ไม่ใช้ sudo</strong></td>
          </tr>
        </tbody>
      </table>

      <div class="section-heading">ตัวช่วยที่ "อนุญาตให้ใช้ได้" ในห้องสอบ Closed Book</div>
      <div class="info-card">
        <ul>
          <li><code>&lt;cmd&gt; --help | grep &lt;คำค้น&gt;</code> — เร็วกว่าเปิด man เช่น <code>tar --help | grep strip</code>, <code>useradd --help</code></li>
          <li><code>man &lt;cmd&gt;</code> — เปิดคู่มือ แล้วกด <code>/</code> พิมพ์คำค้น, กด <code>n</code> เลื่อนหาตัวถัดไป, กด <code>q</code> ออก</li>
          <li><code>kill -l</code> — ดูตารางหมายเลข Signal ทั้งหมด (15 = SIGTERM, 9 = SIGKILL)</li>
          <li><code>cat /usr/lib/systemd/system/ssh.service</code> — แอบดูโครงสร้างไฟล์ systemd unit ของระบบเวลาลืมชื่อ section <code>[Unit]/[Service]/[Install]</code></li>
        </ul>
      </div>
    `;
  }

  // --- STEP CARD RENDERER ---
  function renderStepCard(step, showModuleTag = false) {
    const isChecked = state.checkedIds.has(step.id);
    const hideCmd = state.selfTest && !state.revealedIds.has(step.id);

    const flagsHtml = (step.flags || []).map(([flag, desc]) =>
      `<div class="flag-item"><code>${esc(flag)}</code><span>— ${esc(desc)}</span></div>`
    ).join('');

    const pitfallsHtml = (step.pitfalls || []).map(p => `<li>${p}</li>`).join('');

    const cmdBlockContent = hideCmd
      ? `<div class="cmd-hidden-cover">
           <div>🧠 ลองคิดคำสั่งและ flag เองจากโจทย์ + วิธีคิดด้านบนก่อนนะครับ</div>
           <button data-reveal-id="${step.id}">👁 เปิดดูคำสั่งและคำอธิบาย Flag</button>
         </div>`
      : `${makeCodeBox(step.cmd)}
         ${flagsHtml ? `<div class="flags-list">${flagsHtml}</div>` : ''}`;

    return `
      <article class="step-card ${isChecked ? 'checked' : ''}" id="step-${step.id}">
        <div class="step-header">
          <div class="step-title-wrap">
            <span class="step-num">${esc(step.num)}</span>
            <div>
              ${showModuleTag ? `<div class="muted" style="font-size:11.5px;margin-bottom:2px;">${esc(step.moduleTitle)} · ${esc(step.section)}</div>` : ''}
              <h3 class="step-title">${esc(step.title)}</h3>
            </div>
          </div>
          <label class="check-toggle">
            <input type="checkbox" data-step-check="${step.id}" ${isChecked ? 'checked' : ''} />
            <span>${isChecked ? 'เข้าใจ & เช็กแล้ว ✓' : 'ทำเครื่องหมายว่าเข้าใจ'}</span>
          </label>
        </div>

        <div class="step-body">
          <div class="block block-prompt">
            <div class="block-label">📄 โจทย์ภาษาอังกฤษ &amp; การถอดรหัส</div>
            <div class="prompt-en">"${esc(step.promptEn)}"</div>
            <div class="prompt-th">${esc(step.promptTh)}</div>
          </div>

          <div class="block block-why">
            <div class="block-label">🧠 วิธีคิด: ขั้นตอนนี้มายังไง? (Why)</div>
            <p>${step.why}</p>
            ${step.manTip ? `<div class="man-tip">🔎 <strong>วิธีนึกออกในห้องสอบ Closed Book:</strong> ${step.manTip}</div>` : ''}
          </div>

          <div class="block block-cmd">
            <div class="block-label"><span>⌨️ คำสั่ง &amp; แกะความหมายทุก Flag</span></div>
            ${cmdBlockContent}
          </div>

          <div class="block block-verify">
            <div class="block-label">🔍 วิธีเช็กผลด้วยตัวเองบน VM (ก่อนรัน int134 check)</div>
            ${makeCodeBox(step.verifyCmd)}
            <div class="verify-grid">
              <div class="verify-good">
                <strong>✅ แบบนี้คือผ่าน (GOOD):</strong>
                <pre>${esc(step.verifyGood)}</pre>
              </div>
              <div class="verify-bad">
                <strong>❌ แบบนี้คือพลาด (BAD):</strong>
                <pre>${esc(step.verifyBad)}</pre>
              </div>
            </div>
          </div>

          ${pitfallsHtml ? `
          <div class="block block-pitfall">
            <div class="block-label">⚠️ จุดตายที่ทำให้ FAIL บ่อย</div>
            <ul>${pitfallsHtml}</ul>
          </div>` : ''}
        </div>
      </article>
    `;
  }

  // --- MODULE PAGE ---
  function renderModule(mod) {
    $('moduleHeading').textContent = mod.heading;
    $('moduleSubtitle').textContent = mod.subtitle;

    const tocHtml = (mod.steps || []).map(s =>
      `<a class="toc-chip" href="#step-${s.id}">${esc(s.num)} ${esc(s.title.split(' ')[0])}...</a>`
    ).join('');

    let html = `
      <div class="intro-banner">
        <h2>ภาพรวมของบทนี้</h2>
        <p>${esc(mod.intro)}</p>
        <div class="toc-chips">${tocHtml}</div>
      </div>
    `;

    if (mod.setupCmd) {
      html += `
        <div class="info-card">
          <h3>🚀 ขั้นที่ 0: Setup ก่อนเริ่มทำ (รันบน VM ปกติ นอก practice machine)</h3>
          ${makeCodeBox(mod.setupCmd)}
        </div>
      `;
    }

    let lastSection = null;
    for (const step of (mod.steps || [])) {
      if (step.section !== lastSection) {
        html += `<div class="section-heading">${esc(step.section)}</div>`;
        lastSection = step.section;
      }
      html += renderStepCard(step, false);
    }

    if (mod.questions && mod.questions.length) {
      html += `<div class="section-heading">📝 ถอดรหัสคำถาม M1–M${mod.questions.length} (answers.yaml)</div>`;
      html += `
        <table class="data-table">
          <thead>
            <tr>
              <th style="width:65px;">Key</th>
              <th>คำถามในโจทย์ (อังกฤษ)</th>
              <th>วิธีหาคำตอบจากเครื่องจริง</th>
              <th style="width:220px;">แนวคำตอบ / Shape</th>
            </tr>
          </thead>
          <tbody>
            ${mod.questions.map(q => `
              <tr>
                <td><strong><code>${esc(q.key)}</code></strong></td>
                <td>${esc(q.en)}</td>
                <td>${q.how}</td>
                <td>${q.expected}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }

    $('contentArea').innerHTML = html;
  }

  // --- SEARCH RESULTS ---
  function renderSearch(query) {
    const q = query.toLowerCase();
    $('moduleHeading').textContent = `ผลการค้นหา: "${query}"`;
    $('moduleSubtitle').textContent = 'ค้นหาจากทุกบท (Mock 1–3 + ชุดเน้นพิเศษ)';

    const matched = allSteps().filter(s => {
      const blob = [s.title, s.section, s.promptEn, s.promptTh, s.why, s.cmd, s.verifyCmd, ...(s.pitfalls || [])].join(' ').toLowerCase();
      return blob.includes(q);
    });

    if (!matched.length) {
      $('contentArea').innerHTML = `<div class="empty-search">ไม่พบหัวข้อที่ตรงกับ "<strong>${esc(query)}</strong>" ลองคำอื่น เช่น <code>setgid</code>, <code>strip</code>, <code>nginx</code>, <code>mysql</code>, <code>node</code>, <code>ufw</code>, <code>daemon-reload</code></div>`;
      return;
    }

    $('contentArea').innerHTML = matched.map(s => renderStepCard(s, true)).join('');
  }

  function wireContentEvents() {
    // Checkboxes
    $('contentArea').querySelectorAll('input[data-step-check]').forEach(cb => {
      cb.addEventListener('change', () => {
        const id = cb.dataset.stepCheck;
        if (cb.checked) state.checkedIds.add(id);
        else state.checkedIds.delete(id);
        saveChecked();
        renderAll();
      });
    });

    // Reveal buttons (Self-test mode)
    $('contentArea').querySelectorAll('button[data-reveal-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.revealedIds.add(btn.dataset.revealId);
        renderAll();
      });
    });

    // Copy buttons
    $('contentArea').querySelectorAll('button[data-copy-target]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const target = document.getElementById(btn.dataset.copyTarget);
        if (!target) return;
        try {
          await navigator.clipboard.writeText(target.textContent);
          btn.textContent = 'คัดลอกแล้ว ✓';
          setTimeout(() => { btn.textContent = 'คัดลอก'; }, 1400);
        } catch {
          btn.textContent = 'คัดลอกไม่ได้';
        }
      });
    });
  }

  function renderAll() {
    renderSidebar();
    if (state.searchQuery.trim()) {
      renderSearch(state.searchQuery.trim());
    } else {
      const mod = STUDY_MODULES.find(m => m.id === state.currentModuleId) || STUDY_MODULES[0];
      if (mod.type === 'overview') renderOverview();
      else renderModule(mod);
    }
    wireContentEvents();
  }

  // Mobile sidebar helpers
  function closeMobileSidebar() {
    $('sidebar').classList.remove('open');
    $('sidebarBackdrop').classList.add('hidden');
  }

  $('mobileMenuBtn').addEventListener('click', () => {
    $('sidebar').classList.add('open');
    $('sidebarBackdrop').classList.remove('hidden');
  });
  $('sidebarBackdrop').addEventListener('click', closeMobileSidebar);

  $('searchInput').addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderAll();
  });

  $('selfTestToggle').addEventListener('change', (e) => {
    state.selfTest = e.target.checked;
    state.revealedIds.clear();
    renderAll();
  });

  $('themeToggleBtn').addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
  });

  $('resetProgressBtn').addEventListener('click', () => {
    if (!confirm('ต้องการล้างเครื่องหมายติ๊ก "เข้าใจแล้ว" ทั้งหมดหรือไม่?')) return;
    state.checkedIds.clear();
    saveChecked();
    renderAll();
  });

  applyTheme();
  renderAll();
})();
