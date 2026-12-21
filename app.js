// INT134 Visual Exam Guide Controller

(function () {
  const STORAGE_KEY = 'int134_visual_checked_v2';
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

  function makeCodeBox(codeText) {
    const id = 'code_' + Math.random().toString(36).slice(2, 9);
    return `
      <div class="code-box">
        <button class="copy-btn" data-copy-target="${id}">คัดลอก</button>
        <pre id="${id}">${esc(codeText)}</pre>
      </div>
    `;
  }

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

  // --- VISUAL OVERVIEW + 1-PAGE BENTO CHEAT SHEET ---
  function renderOverview() {
    $('moduleHeading').textContent = 'ภาพรวมทั้งระบบ & โปสเตอร์จำหน้าเดียว';
    $('moduleSubtitle').textContent = 'ดูภาพเดียวเข้าใจทั้งข้อสอบ (Setup + A–E) · ห้ามใช้ Docker · Ubuntu 24.04 Noble';

    $('contentArea').innerHTML = `
      <!-- 1. ARCHITECTURE FLOW DIAGRAM -->
      <section class="visual-panel">
        <div class="visual-panel-title">🗺️ ภาพใหญ่ทั้งระบบที่ต้อง Deploy ในข้อสอบจริง (จำภาพนี้ไว้แล้วทุกขั้นจะเชื่อมกันหมด!)</div>
        <div class="arch-flow">
          <div class="arch-node c-blue">
            <div class="node-icon">🌐</div>
            <div class="node-name">คนข้างนอก + UFW</div>
            <div class="node-sub">ผ่าน Firewall เข้ามา</div>
            <span class="arch-tag open">เปิดแค่ 22 &amp; 80</span>
          </div>
          <div class="arch-arrow">── :80 ──▶</div>
          <div class="arch-node c-green">
            <div class="node-icon">🟩</div>
            <div class="node-name">Nginx (nginx.org)</div>
            <div class="node-sub"><code>/</code> → <code>/var/www/&lt;app&gt;</code><br><code>/api/</code> → Reverse Proxy</div>
            <span class="arch-tag open">0.0.0.0:80</span>
          </div>
          <div class="arch-arrow">─ proxy_pass ─▶</div>
          <div class="arch-node c-amber">
            <div class="node-icon">🟨</div>
            <div class="node-name">Node.js v24 API</div>
            <div class="node-sub">รันใต้ <code>systemd</code><br>(User=sysadmin, .env 600)</div>
            <span class="arch-tag closed">127.0.0.1:&lt;PORT&gt;</span>
          </div>
          <div class="arch-arrow">─ 127.0.0.1 ─▶</div>
          <div class="arch-node c-purple">
            <div class="node-icon">🟦</div>
            <div class="node-name">MySQL 8</div>
            <div class="node-sub">DB <code>utf8mb4</code><br>User สิทธิ์เฉพาะ DB</div>
            <span class="arch-tag closed">127.0.0.1:3306</span>
          </div>
        </div>
      </section>

      <!-- 2. 1-PAGE BENTO CHEAT SHEET (6 PARTS) -->
      <div class="section-heading">🎯 โปสเตอร์จำสั้นๆ 6 พาร์ต (อ่านทวนก่อนเข้าห้องสอบใน 1 นาที!)</div>
      <div class="bento-grid">
        <div class="bento-card">
          <div class="bento-head"><h3>📦 Setup — App Unpacked</h3><span class="bento-tag">3 บรรทัด</span></div>
          <ul class="bento-mini-list">
            <li>1. <code>sudo install -d -o sysadmin -g sysadmin -m 2775 /srv/&lt;app&gt;</code></li>
            <li>2. <code>tar -xzf ... -C /srv/&lt;app&gt; --strip-components=1</code> <em>(ไม่ sudo!)</em></li>
            <li>3. <code>find /srv/&lt;app&gt; -perm -u+w -exec chmod g+w {} +</code></li>
          </ul>
        </div>
        <div class="bento-card b-green">
          <div class="bento-head"><h3>🟩 Part A — Web Server (nginx.org)</h3><span class="bento-tag">พอร์ต 80</span></div>
          <ul class="bento-mini-list">
            <li>• <code>sudo apt update</code> → คีย์ <code>nginx-archive-keyring.gpg</code> (<code>chmod 644</code>) + <code>nginx.list</code> → <code>update+install</code></li>
            <li>• <code>cp -r /srv/&lt;app&gt;/frontend/. /var/www/&lt;app&gt;/</code> + <code>chmod -R g-w</code> + <code>config.example.js</code> → <code>config.js</code></li>
            <li>• <code>mv default.conf default.conf.disabled</code> + <code>default_server</code> + ใส่ชื่อเครื่องใน <code>server_name</code></li>
          </ul>
        </div>
        <div class="bento-card b-purple">
          <div class="bento-head"><h3>🟦 Part B — DB Server (MySQL 8)</h3><span class="bento-tag">127.0.0.1:3306</span></div>
          <ul class="bento-mini-list">
            <li>• <code>sudo apt install -y mysql-server</code> (เช็ก <code>127.0.0.1:3306</code>)</li>
            <li>• <code>CREATE DATABASE &lt;db&gt; CHARACTER SET utf8mb4;</code></li>
            <li>• <code>CREATE USER ... IDENTIFIED BY RANDOM PASSWORD;</code> + <code>GRANT ON &lt;db&gt;.*</code></li>
          </ul>
        </div>
        <div class="bento-card b-amber">
          <div class="bento-head"><h3>🟨 Part C — API (Node.js v24)</h3><span class="bento-tag">Prisma</span></div>
          <ul class="bento-mini-list">
            <li>• NodeSource <code>node_24.x nodistro main</code> → <code>apt install nodejs</code></li>
            <li>• <code>npm ci</code> (ห้าม npm install!) + <code>chmod 600 .env</code> + <strong>URL-encode รหัส DB</strong></li>
            <li>• <code>npx prisma migrate deploy</code> + <code>npx prisma generate</code></li>
          </ul>
        </div>
        <div class="bento-card b-cyan">
          <div class="bento-head"><h3>⚙️ Part D — Service (Systemd)</h3><span class="bento-tag">.service</span></div>
          <ul class="bento-mini-list">
            <li>• <code>User=sysadmin</code> · <code>WorkingDirectory=</code> · <code>EnvironmentFile=.env</code></li>
            <li>• <code>ExecStart=/usr/bin/node .../server.js</code> · <code>Restart=always</code></li>
            <li>• <code>daemon-reload</code> → <code>enable --now</code> → เช็ก <code>journalctl -u</code></li>
          </ul>
        </div>
        <div class="bento-card b-red">
          <div class="bento-head"><h3>🛡️ Part E — Firewall &amp; Integrated</h3><span class="bento-tag">Proxy + UFW</span></div>
          <ul class="bento-mini-list">
            <li>• เพิ่ม <code>location /api/ { proxy_pass http://127.0.0.1:&lt;PORT&gt;; }</code> ใน Nginx</li>
            <li>• แก้ <code>HOST=127.0.0.1</code> ใน <code>.env</code> + <code>restart</code> API service</li>
            <li>• UFW: <code>allow 22/tcp</code> + <code>allow 80/tcp</code> + <code>enable</code> (<strong>ห้ามเปิด 3306/API!</strong>)</li>
          </ul>
        </div>
      </div>

      <!-- 3. VISUAL ANATOMY OF THE 3 HARDEST SYNTAXES -->
      <div class="section-heading">🔍 แกะสีให้เห็นภาพ: 3 จุดที่คนสอบจำสับสนบ่อยที่สุด</div>

      <section class="visual-panel">
        <div class="visual-panel-title">1) โครงสร้างไฟล์ APT <code>.list</code> (ต้องอยู่ 1 บรรทัดเดียว · ขาดคำสุดท้ายจะขึ้น Malformed entry Component!)</div>
        <div class="anatomy-strip">
          <div class="anat-piece t-blue"><span class="anat-code">deb</span><span class="anat-desc">1. ชนิดแพ็กเกจ</span></div>
          <div class="anat-piece t-purple"><span class="anat-code">[signed-by=/usr/share/keyrings/nginx-archive-keyring.gpg]</span><span class="anat-desc">2. ชื่อไฟล์ key ต้องตรง + chmod 644</span></div>
          <div class="anat-piece t-cyan"><span class="anat-code">http://nginx.org/packages/ubuntu</span><span class="anat-desc">3. URL เว็บผู้ผลิต</span></div>
          <div class="anat-piece t-green"><span class="anat-code">noble</span><span class="anat-desc">4. รุ่น Ubuntu (Node ใช้ nodistro)</span></div>
          <div class="anat-piece t-amber"><span class="anat-code">nginx</span><span class="anat-desc">5. Component (Node ใช้ main)</span></div>
        </div>
      </section>

      <section class="visual-panel">
        <div class="visual-panel-title">2) แตก 1 ชั้น (<code>--strip-components=1</code>) + Copy เฉพาะ <code>frontend/.</code> ไป <code>/var/www/board/</code>!</div>
        <div class="compare-grid">
          <div class="compare-box good">
            <strong>✅ ถูก (/var/www/board มี index.html อยู่ชั้นแรก!)</strong>
            <pre>/srv/board/          → backend/, frontend/
/var/www/board/      ← cp -r /srv/board/frontend/. /var/www/board/
  ├── index.html
  ├── style.css
  ├── config.example.js  → cp เป็น config.js (ใส่รหัส 11 หลัก)
  └── data/</pre>
          </div>
          <div class="compare-box bad">
            <strong>❌ พลาด (ซ้อนโฟลเดอร์ หรือติด backend/ มาด้วย → FAIL!)</strong>
            <pre>/srv/board/noticeboard/...   ← ลืม --strip-components=1!
/var/www/board/
  ├── backend/       ← พลาด! เผลอ copy /srv/board/. ทั้งก้อน!
  └── frontend/      ← nginx หา index.html ไม่เจอ (403/404)!</pre>
          </div>
        </div>
      </section>

      <section class="visual-panel">
        <div class="visual-panel-title">3) ความหมายตัวเลข Permission <code>2775</code> และ <code>600</code> + ตารางสรุป <code>chmod</code> / <code>chown</code> หลังแตกไฟล์</div>
        <div class="anatomy-strip">
          <div class="anat-piece t-purple"><span class="anat-code">2</span><span class="anat-desc">setgid (ไฟล์ใหม่สืบทอดกลุ่ม · ขึ้นตัว s)</span></div>
          <div class="anat-piece t-green"><span class="anat-code">7 (rwx)</span><span class="anat-desc">Owner: อ่าน+เขียน+เข้าได้</span></div>
          <div class="anat-piece t-cyan"><span class="anat-code">7 (rwx)</span><span class="anat-desc">Group: ทีมเขียนไฟล์ข้างในได้</span></div>
          <div class="anat-piece t-blue"><span class="anat-code">5 (r-x)</span><span class="anat-desc">Others: อ่านได้อย่างเดียว</span></div>
          <div class="anat-piece t-red"><span class="anat-code">600 (-rw-------)</span><span class="anat-desc">ใช้กับ .env (เจ้าของอ่านเขียนคนเดียว!)</span></div>
        </div>
        <table class="data-table" style="margin-top:12px;">
          <thead>
            <tr><th>คำสั่ง chmod / chown</th><th>สิทธิ์ที่ได้</th><th>ใช้กับจุดไหน</th><th>เหตุผล (จำง่าย!)</th></tr>
          </thead>
          <tbody>
            <tr><td><code>sudo chmod 2775 /srv/&lt;app&gt;</code></td><td><code>drwxrwsr-x</code></td><td>โฟลเดอร์หลัก <code>/srv/&lt;app&gt;</code></td><td>ให้ทีมเขียนได้ + ไฟล์ใหม่สืบทอดกลุ่ม (<code>s</code>)</td></tr>
            <tr><td><code>find /srv/&lt;app&gt; -perm -u+w -exec chmod g+w {} +</code></td><td>เติม <code>w</code> ช่องกลุ่ม</td><td>ทุกไฟล์ใต้ <code>/srv/&lt;app&gt;</code> หลังแตก tar</td><td>เพราะ <code>tar</code> คืนสิทธิ์ 644/755 ซึ่งกลุ่มเขียนไม่ได้</td></tr>
            <tr><td><code>sudo chmod -R g-w /var/www/&lt;app&gt;</code></td><td>เอา <code>w</code> ช่องกลุ่มออก</td><td>โฟลเดอร์เสิร์ฟเว็บ <code>/var/www/&lt;app&gt;</code></td><td>เว็บที่ publish ห้ามกลุ่มเขียนได้</td></tr>
            <tr><td><code>sudo chmod 644 &lt;file&gt;</code></td><td><code>-rw-r--r--</code></td><td><code>config.js</code>, <code>*.gpg</code>, ไฟล์เว็บ</td><td>ให้ user <code>nginx</code> / <code>_apt</code> (others) อ่านได้</td></tr>
            <tr><td><code>chmod 600 .env</code></td><td><code>-rw-------</code></td><td><code>backend/.env</code>, <code>db/*.env</code></td><td>ซ่อนรหัสผ่าน DB จากคนอื่นบนเครื่อง</td></tr>
            <tr><td><code>sudo chown -R sysadmin:sysadmin /srv/&lt;app&gt;</code></td><td>เปลี่ยนเจ้าของ+กลุ่มทั้งก้อน</td><td>แก้ตอนเผลอใช้ <code>sudo</code> สร้าง/แตกไฟล์</td><td>คืนสิทธิ์ทั้งหมดกลับมาเป็นของ <code>sysadmin</code> (+ เติม <code>find ... -type d -exec chmod g+s {} +</code> ถ้าลูกไม่มี <code>s</code>)</td></tr>
          </tbody>
        </table>
      </section>

      <!-- 4. FAST ERROR DIAGNOSTIC TABLE -->
      <div class="section-heading">🚑 เห็น Error แบบนี้ → แก้ตรงนี้ทันทีใน 5 วินาที!</div>
      <table class="data-table">
        <thead>
          <tr><th>Error ที่โผล่บนจอ</th><th>แปลว่าอะไร</th><th>คำสั่งแก้ทันที</th></tr>
        </thead>
        <tbody>
          <tr><td><code>Unable to locate package ...</code></td><td>เครื่องซ้อมเพิ่งรีเซ็ต ยังไม่มีดัชนี apt</td><td><code>sudo apt update</code> ก่อน 1 รอบ!</td></tr>
          <tr><td><code>install: invalid user ''</code></td><td>ตัวแปร <code>$USER</code> ว่างใน practice container</td><td>พิมพ์ชื่อ <code>sysadmin</code> ตรงๆ แทน <code>"$USER"</code></td></tr>
          <tr><td><code>Malformed entry 1 (Component)</code></td><td>ไฟล์ <code>.list</code> ขาดคำสุดท้าย หรือโดน nano ตัด 2 บรรทัด</td><td>ใช้ <code>echo "..." | sudo tee ...list</code> หรือ <code>sudo nano -w</code> ให้ครบ 1 บรรทัด</td></tr>
          <tr><td><code>NO_PUBKEY 2FD21310B49F6B46</code></td><td>ชื่อไฟล์ใน <code>signed-by=</code> ไม่ตรง หรือไฟล์ <code>.gpg</code> ว่าง/อ่านไม่ได้</td><td>โหลด key ใหม่ + <code>sudo chmod 644 /usr/share/keyrings/nginx-archive-keyring.gpg</code> + เช็กชื่อให้ตรงกับ <code>nginx.list</code></td></tr>
          <tr><td><code>socket() [::]:80 failed</code> (Address family)</td><td>เผลอลง nginx ตัวเก่าของ Ubuntu (1.24.0) ซึ่งเปิด IPv6</td><td><code>sudo apt purge -y 'nginx*' && sudo apt autoremove -y</code> → เช็ก <code>apt-cache policy nginx</code> เป็น <code>nginx.org</code> แล้วลงใหม่</td></tr>
          <tr><td><code>Failed to connect 127.0.0.1:10080</code></td><td>เผลอเทสต์พอร์ต 10080 ข้างใน <code>[practice]</code></td><td>พิมพ์ <code>exit</code> ออกมาบน VM หลักก่อนแล้วค่อย <code>curl -I http://127.0.0.1:10080/</code></td></tr>
          <tr><td><code>Connection refused</code></td><td>Service ยังไม่ได้รัน หรือพอร์ตผิด</td><td><code>systemctl status ...</code> + <code>ss -tln</code></td></tr>
          <tr><td><code>Connection timed out</code> (ค้าง)</td><td>ติด <strong>UFW Firewall</strong></td><td><code>sudo ufw status verbose</code> → <code>sudo ufw allow 80/tcp</code></td></tr>
          <tr><td><code>502 Bad Gateway</code></td><td>Nginx คุยกับ Node.js API ไม่ได้</td><td>เช็ก <code>journalctl -u &lt;app&gt;-api</code> และพอร์ตใน <code>proxy_pass</code></td></tr>
          <tr><td><code>Error P1012 / P1013</code></td><td>รหัสผ่านใน <code>DATABASE_URL</code> มี <code>/ % @ :</code></td><td>URL-encode รหัสด้วย <code>python3 urllib.parse.quote</code> 1 รอบ</td></tr>
          <tr><td><code>Error P3014</code> (shadow DB)</td><td>เผลอรัน <code>prisma migrate dev</code></td><td>เปลี่ยนไปใช้ <code>npx prisma migrate deploy</code> แทน!</td></tr>
        </tbody>
      </table>
    `;
  }

  // --- CLEAN STEP CARD ---
  function renderStepCard(step, showModuleTag = false) {
    const isChecked = state.checkedIds.has(step.id);
    const hideCmd = state.selfTest && !state.revealedIds.has(step.id);

    const anatomyHtml = (step.anatomy && step.anatomy.length)
      ? `<div class="anatomy-strip">${step.anatomy.map(([code, desc, cls]) =>
          `<div class="anat-piece ${cls}"><span class="anat-code">${esc(code)}</span><span class="anat-desc">${esc(desc)}</span></div>`
        ).join('')}</div>`
      : '';

    const bulletsHtml = (step.bullets && step.bullets.length)
      ? `<div class="key-bullets">${step.bullets.map(([head, text]) =>
          `<div class="key-bullet"><strong>${esc(head)}</strong>${esc(text)}</div>`
        ).join('')}</div>`
      : '';

    const cmdHtml = hideCmd
      ? `<div class="cmd-hidden-cover">
           <div>🧠 ลองนึกคำสั่งจากสูตรจำด้านบนก่อน แล้วค่อยกดเปิดเช็กครับ</div>
           <button data-reveal-id="${step.id}">👁 เปิดดูคำสั่ง</button>
         </div>`
      : makeCodeBox(step.cmd);

    const pitfallsHtml = (step.pitfalls || []).map(p => `<li>${p}</li>`).join('');

    return `
      <article class="step-card ${isChecked ? 'checked' : ''}" id="step-${step.id}">
        <div class="step-header">
          <div class="step-title-wrap">
            <span class="step-num">${esc(step.num)}</span>
            <div>
              ${showModuleTag ? `<div class="muted" style="font-size:11px;">${esc(step.moduleTitle)} · ${esc(step.section)}</div>` : ''}
              <h3 class="step-title">${esc(step.title)}</h3>
            </div>
          </div>
          <label class="check-toggle">
            <input type="checkbox" data-step-check="${step.id}" ${isChecked ? 'checked' : ''} />
            <span>${isChecked ? 'จำได้แล้ว ✓' : 'ติ๊กเมื่อเข้าใจ'}</span>
          </label>
        </div>

        <div class="step-body">
          <div class="prompt-card">
            <div class="prompt-card-label">📄 โจทย์ภาษาอังกฤษ &amp; แปลไทย</div>
            <div class="prompt-card-en">"${esc(step.promptEn)}"</div>
            ${step.promptTh ? `<div class="prompt-card-th">🇹🇭 ${esc(step.promptTh)}</div>` : ''}
          </div>
          <div class="tldr-bar"><span>⚡</span>${esc(step.tldr)}</div>
          ${anatomyHtml}
          ${bulletsHtml}
          ${cmdHtml}

          <div class="verify-box">
            <div class="verify-head">🔍 เช็กผลด้วยตัวเองบน VM</div>
            ${makeCodeBox(step.verifyCmd)}
            <div class="compare-grid">
              <div class="compare-box good"><strong>✅ แบบนี้ผ่าน:</strong><pre>${esc(step.verifyGood)}</pre></div>
              <div class="compare-box bad"><strong>❌ แบบนี้พลาด:</strong><pre>${esc(step.verifyBad)}</pre></div>
            </div>
          </div>

          <details class="deep-drawer">
            <summary>⚠️ จุดตายที่ทำให้ FAIL · 🔎 ทริคเปิด man / --help ในห้องสอบ</summary>
            <div class="drawer-grid">
              ${step.manTip ? `<div>🔎 <strong>ตัวช่วยในห้องสอบ:</strong> ${step.manTip}</div>` : ''}
              ${pitfallsHtml ? `<ul class="drawer-pitfalls">${pitfallsHtml}</ul>` : ''}
            </div>
          </details>
        </div>
      </article>
    `;
  }

  function renderModule(mod) {
    $('moduleHeading').textContent = mod.heading;
    $('moduleSubtitle').textContent = mod.subtitle;

    const tocHtml = (mod.steps || []).map(s =>
      `<a class="toc-chip" href="#step-${s.id}">${esc(s.num)} ${esc(s.section.split('—')[0].trim())}</a>`
    ).join('');

    let html = `
      <div class="visual-panel" style="border-left:4px solid var(--accent);">
        <div style="font-size:13.5px;color:var(--muted);">${esc(mod.intro)}</div>
        <div class="toc-chips">${tocHtml}</div>
      </div>
    `;

    let lastSection = null;
    for (const step of (mod.steps || [])) {
      if (step.section !== lastSection) {
        html += `<div class="section-heading">${esc(step.section)}</div>`;
        lastSection = step.section;
      }
      html += renderStepCard(step, false);
    }

    if (mod.questions && mod.questions.length) {
      html += `<div class="section-heading">📝 ตารางคำตอบ M1–M${mod.questions.length} (answers.yaml)</div>`;
      html += `
        <table class="data-table">
          <thead><tr><th style="width:55px;">Key</th><th>ถามเรื่องอะไร</th><th>ดูจากคำสั่งไหน</th><th style="width:200px;">แนวคำตอบ</th></tr></thead>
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

  function renderSearch(query) {
    const q = query.toLowerCase();
    $('moduleHeading').textContent = `ผลการค้นหา: "${query}"`;
    $('moduleSubtitle').textContent = 'ค้นหาจากทุกบท';

    const matched = allSteps().filter(s => {
      const blob = [s.title, s.section, s.tldr, s.promptEn, s.cmd, s.verifyCmd, s.verifyBad, ...(s.pitfalls || [])].join(' ').toLowerCase();
      return blob.includes(q);
    });

    if (!matched.length) {
      $('contentArea').innerHTML = `<div class="empty-search">ไม่พบ "${esc(query)}" ลองคำอื่น เช่น <code>2775</code>, <code>strip</code>, <code>nginx</code>, <code>mysql</code>, <code>node</code>, <code>ufw</code>, <code>502</code></div>`;
      return;
    }
    $('contentArea').innerHTML = matched.map(s => renderStepCard(s, true)).join('');
  }

  function wireContentEvents() {
    $('contentArea').querySelectorAll('input[data-step-check]').forEach(cb => {
      cb.addEventListener('change', () => {
        if (cb.checked) state.checkedIds.add(cb.dataset.stepCheck);
        else state.checkedIds.delete(cb.dataset.stepCheck);
        saveChecked();
        renderAll();
      });
    });

    $('contentArea').querySelectorAll('button[data-reveal-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.revealedIds.add(btn.dataset.revealId);
        renderAll();
      });
    });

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
    if (!confirm('ต้องการล้างติ๊กทั้งหมดหรือไม่?')) return;
    state.checkedIds.clear();
    saveChecked();
    renderAll();
  });

  applyTheme();
  renderAll();
})();
