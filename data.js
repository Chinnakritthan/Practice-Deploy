// INT134 System Deployment — Conceptual Study & Verification Data
// Focus: Decode English exam prompts -> Understand WHY -> Command Anatomy -> Self-Verify -> Common Pitfalls

const STUDY_MODULES = [
  {
    id: 'overview',
    navTitle: '🏠 ภาพรวม & กลยุทธ์ห้องสอบ',
    navDesc: 'กฎทอง Closed Book · วิธีใช้ man · ตารางแก้ปัญหา',
    heading: 'ภาพรวม & กลยุทธ์การสอบปฏิบัติ INT134',
    subtitle: 'Ubuntu 24.04 (Noble) · Closed Book · ไม่อนุญาตให้ใช้ Docker · เข้าใจหลักคิดเพื่อทำโจทย์ใหม่ได้เอง',
    type: 'overview',
  },
  {
    id: 'exam-blueprint',
    navTitle: '🏆 แผนผังข้อสอบจริง (Setup + A–E)',
    navDesc: 'Unpack → Nginx → MySQL → Node24 API → Service → Proxy+UFW',
    heading: 'แผนผังข้อสอบจริง (Full-Stack ไม่ใช้ Docker): Setup + A–E',
    subtitle: 'เชื่อมครบทุกส่วนตั้งแต่ Setup (Unpack) → A (Web) → B (DB) → C (API) → D (Service) → E (Firewall & Integrated)',
    intro: 'นี่คือลำดับการทำงานของข้อสอบจริงแบบไม่ใช้ Docker ตามหัวข้อที่อาจารย์แจ้ง: Setup (App Unpacked) → A (Web server and page) → B (DB server) → C (API) → D (Service) → E (Firewall and integrated) ให้ยึดลำดับนี้และเช็กผลทีละพาร์ตก่อนข้ามไปพาร์ตถัดไปเสมอ!',
    setupCmd: `# ข้อสำคัญในห้องสอบจริง:
# 1) ห้ามใช้ Docker — ติดตั้งทุกอย่างลงบน Ubuntu 24.04 โดยตรง
# 2) อ่านชื่อจริงทุกตัวจากใบข้อสอบก่อนพิมพ์: ชื่อโฟลเดอร์ /srv/<app>, ชื่อ DB/User, พอร์ต API, ชื่อ .service, ชื่อโดเมน
# 3) เช็กชื่อ user ในเครื่องด้วย whoami (ปกติคือ sysadmin — ห้ามใช้ "$USER" ถ้ามันว่าง!)`,
    steps: [
      {
        id: 'ex-setup',
        section: 'Setup — App Unpacked',
        num: 'Setup',
        title: 'สร้าง /srv/<app> (2775), แตกไฟล์แบบไม่ใช้ sudo (--strip-components=1), เติม g+w',
        promptEn: 'Setup - App Unpacked: Unpack the application archive into `/srv/<app>` (one directory level, not two), owned by you, group `sysadmin`, group-writable wherever owner can write.',
        promptTh: 'แปล: แตกไฟล์แอปลง /srv/<app> แค่ 1 ชั้น (ไม่ซ้อนโฟลเดอร์), เจ้าของเป็น sysadmin:sysadmin, มี setgid (2775) และทุกไฟล์ที่เจ้าของเขียนได้ กลุ่มต้องเขียนได้ด้วย',
        why: 'ต้องทำ 3 จังหวะนี้ตามลำดับเสมอ: (1) สร้างโฟลเดอร์แม่ก่อนด้วย <code>install -d</code> พร้อม <code>2775</code> เพื่อไม่ให้เป็นของ root, (2) ส่องไฟล์ใน tar ก่อนด้วย <code>tar -tzf</code> แล้วแตกโดย<strong>ไม่ใช้ sudo</strong> พร้อม <code>--strip-components=1</code>, (3) เติมสิทธิ์เขียนให้กลุ่มด้วย <code>find -perm -u+w</code> เพราะ tar คืนสิทธิ์เดิมจาก archive ซึ่งมักเป็น 644/755',
        manTip: 'เช็กก่อนแตกทุกครั้ง: <code>tar -tzf /path/to/app.tar.gz | head -n 5</code> เพื่อดูว่าข้างในมีโฟลเดอร์ครอบ 1 ชั้นไหม และดูโครงสร้างว่ามี <code>frontend/</code>, <code>backend/</code>, <code>db/</code> อะไรบ้าง',
        cmd: `sudo install -d -o sysadmin -g sysadmin -m 2775 /srv/<app>
tar -xzf /path/to/<app>.tar.gz -C /srv/<app> --strip-components=1
find /srv/<app> -perm -u+w -exec chmod g+w {} +`,
        flags: [
          ['-o sysadmin -g sysadmin -m 2775', 'ระบุชื่อ sysadmin ตรงๆ (เลี่ยง "$USER" ที่อาจว่างในคอนเทนเนอร์ซ้อม)'],
          ['--strip-components=1', 'ตัดโฟลเดอร์ชั้นบนสุดออก ไม่ให้ซ้อนเป็น /srv/<app>/<app>/'],
          ['find ... -perm -u+w -exec chmod g+w {} +', 'ให้ group เขียนได้ทุกจุดที่ owner เขียนได้'],
        ],
        verifyCmd: `ls -la /srv/<app>
find /srv/<app> -not -user sysadmin   # ต้องว่างเปล่า!`,
        verifyGood: `เห็น frontend/, backend/ (หรือ index.html) อยู่ชั้นแรกทันที ทุกไฟล์เป็น sysadmin:sysadmin และมีสิทธิ์ group-write (rw-/rws)`,
        verifyBad: `เห็นโฟลเดอร์ชื่อแอปซ้อนข้างในอีกชั้น (ลืม --strip-components=1) หรือมีไฟล์ของ root (เผลอใช้ sudo tar)`,
        pitfalls: [
          'เผลอใช้ <code>sudo tar</code> ทำให้ไฟล์เป็นของ root ทั้งหมดแล้วรัน <code>npm ci</code> หรือแก้ไฟล์ทีหลังติด Permission denied',
          'ลืม <code>find ... -exec chmod g+w {} +</code> ทำให้ตกเช็ก group-writable',
        ],
      },
      {
        id: 'ex-a',
        section: 'A — Web server and page',
        num: 'Part A',
        title: 'ลง Nginx ล่าสุดจาก nginx.org → Publish Frontend ลง /var/www/<app> → เขียน Server Block',
        promptEn: 'A - Web server and page: Install latest nginx from nginx.org, enable and start it, publish a non-group-writable copy to `/var/www/<app>`, configure `config.js` with your 11-digit student ID, disable default.conf (rename, do not delete), serve via `/etc/nginx/conf.d/<app>.conf` with `default_server` and dedicated logs.',
        promptTh: 'แปล: ติดตั้ง nginx ล่าสุดจาก nginx.org, เปิดทั้งตอนบูตและตอนนี้, copy หน้าเว็บไป /var/www/<app> แล้วถอดสิทธิ์ group-write (g-w), ทำ config.js ใส่รหัส 11 หลัก, rename default.conf ทิ้งไว้, และสร้าง server block พร้อม default_server + แยก log',
        why: 'ตัว nginx จาก <strong>nginx.org</strong> ใช้โครงสร้าง <code>/etc/nginx/conf.d/*.conf</code> และ worker รันเป็น user <code>nginx</code> (ไม่ auto-start หลังติดตั้ง ต้อง <code>enable --now</code> เอง) ส่วนไฟล์เว็บใน <code>/var/www/&lt;app&gt;</code> ต้อง copy มาจาก <code>/srv/&lt;app&gt;/frontend/.</code> (หรือ <code>/srv/&lt;app&gt;/.</code> ดูจากโครงสร้างไฟล์จริง!) แล้ว <code>chmod -R g-w</code> เพื่อความปลอดภัย',
        manTip: 'เช็กก่อนเสมอว่าไฟล์หน้าเว็บ (<code>index.html</code>) อยู่ใน <code>/srv/&lt;app&gt;/</code> หรือ <code>/srv/&lt;app&gt;/frontend/</code> แล้วค่อย copy ให้ถูกต้นทาง!',
        cmd: `# 1. เพิ่ม key + repo ของ nginx.org แล้วติดตั้ง
curl -fsSL https://nginx.org/keys/nginx_signing.key \\
  | sudo gpg --dearmor -o /usr/share/keyrings/nginx-archive-keyring.gpg
echo "deb [signed-by=/usr/share/keyrings/nginx-archive-keyring.gpg] http://nginx.org/packages/ubuntu $(lsb_release -cs) nginx" \\
  | sudo tee /etc/apt/sources.list.d/nginx.list
sudo apt update && sudo apt install -y nginx
sudo systemctl enable --now nginx

# 2. Publish frontend (เช็กก่อนว่าต้นทางคือ /srv/<app>/frontend/. หรือ /srv/<app>/.)
sudo mkdir -p /var/www/<app>
sudo cp -r /srv/<app>/frontend/. /var/www/<app>/
sudo chmod -R g-w /var/www/<app>
sudo cp /var/www/<app>/config.js.example /var/www/<app>/config.js
sudo nano /var/www/<app>/config.js   # ใส่รหัสนักศึกษา 11 หลัก (+ เช็ก API URL)
sudo chmod 644 /var/www/<app>/config.js

# 3. ปิด default.conf ด้วยการ rename และสร้าง <app>.conf
sudo mv /etc/nginx/conf.d/default.conf /etc/nginx/conf.d/default.conf.disabled
sudo nano /etc/nginx/conf.d/<app>.conf
# server {
#     listen 80 default_server;
#     server_name <domain>;
#     root /var/www/<app>;
#     index index.html;
#     access_log /var/log/nginx/<app>.access.log;
#     error_log  /var/log/nginx/<app>.error.log;
# }
sudo nginx -t && sudo systemctl reload nginx`,
        flags: [
          ['nginx-archive-keyring.gpg + nginx.list', 'ทำให้ apt ดึง nginx ล่าสุด (1.30.x) จาก nginx.org แทนตัว Ubuntu (1.24.0)'],
          ['cp -r .../frontend/. /var/www/<app>/', 'ใส่ /. เพื่อไม่ให้เกิดโฟลเดอร์ซ้อน'],
          ['chmod -R g-w /var/www/<app>', 'ห้าม group เขียนในโฟลเดอร์เสิร์ฟเว็บ'],
          ['listen 80 default_server;', 'ให้ block นี้เป็นค่าเริ่มต้นโดยไม่อิงลำดับชื่อไฟล์'],
        ],
        verifyCmd: `nginx -v
ps -o user,pid,cmd -C nginx
ls -la /var/www/<app>
curl -I http://localhost/`,
        verifyGood: `nginx/1.30.x, worker user = nginx, เห็น index.html ชั้นแรกใน /var/www/<app>, curl ได้ HTTP/1.1 200 OK`,
        verifyBad: `ได้ 403/404 (index.html ไม่อยู่ชั้นแรก) หรือได้ "Welcome to nginx!" (ลืม rename default.conf หรือลืม reload)`,
        pitfalls: [
          'ลืมรัน <code>sudo apt update</code> หลังเพิ่ม <code>nginx.list</code> ทำให้ลงตัว Ubuntu 1.24.0 แทน',
          'ลืม <code>sudo systemctl reload nginx</code> หลังเขียน <code>.conf</code>',
        ],
      },
      {
        id: 'ex-b',
        section: 'B — DB server',
        num: 'Part B',
        title: 'ติดตั้ง MySQL 8 → เช็ก bind 127.0.0.1:3306 → สร้าง DB (utf8mb4) + User (RANDOM PASSWORD) + GRANT',
        promptEn: 'B - DB server: MySQL 8 installed, enabled, active, listening on localhost only. Create database with `utf8mb4`, create dedicated `@localhost` user with `RANDOM PASSWORD`, grant privileges only on that database.',
        promptTh: 'แปล: ลง MySQL 8, เช็กว่า enabled + active + ฟังเฉพาะ 127.0.0.1:3306 (ไม่เปิดออกเน็ต), สร้าง DB utf8mb4, สร้าง user @localhost ด้วย RANDOM PASSWORD (จดไว้ทันที!), และให้สิทธิ์เฉพาะ DB นั้นเท่านั้น',
        why: 'ฐานข้อมูลต้องไม่เปิดออกสู่เครือข่าย (<code>127.0.0.1:3306</code> เท่านั้น ไม่ต้องเปิดพอร์ต 3306 ใน UFW!) และแอปต้องไม่เชื่อมด้วย <code>root</code> — ต้องสร้าง user ที่มีสิทธิ์เฉพาะ <code>&lt;db&gt;.*</code> เท่านั้น และใช้ <code>RANDOM PASSWORD</code> (20 ตัวอักษรที่โชว์ครั้งเดียว)',
        manTip: 'ถ้าลืมว่าโหลดไฟล์ SQL ยังไง (กรณีแอปมี <code>db/schema.sql</code>): ใช้ <code>mysql -u &lt;user&gt; -p &lt;db&gt; -e "source /srv/&lt;app&gt;/db/schema.sql"</code>',
        cmd: `sudo apt update && sudo apt install -y mysql-server
systemctl is-enabled mysql && systemctl is-active mysql
ss -tln | grep 3306   # ต้องเป็น 127.0.0.1:3306 เท่านั้น!

# สร้าง DB + User (⚠️ จด generated password ทันที มันโชว์แค่ครั้งเดียว!)
sudo mysql -e "CREATE DATABASE <db> CHARACTER SET utf8mb4;"
sudo mysql -e "CREATE USER '<user>'@'localhost' IDENTIFIED BY RANDOM PASSWORD;"
sudo mysql -e "GRANT ALL PRIVILEGES ON <db>.* TO '<user>'@'localhost';"`,
        flags: [
          ['CHARACTER SET utf8mb4', 'รองรับทุกตัวอักษรรวมภาษาไทยและ emoji'],
          ['IDENTIFIED BY RANDOM PASSWORD', 'ให้ MySQL สุ่มรหัสยาว 20 ตัวที่ปลอดภัย (โชว์ครั้งเดียว!)'],
          ['ON <db>.*', 'ให้สิทธิ์เฉพาะฐานข้อมูลของแอปเท่านั้น ห้ามให้ *.*'],
        ],
        verifyCmd: `sudo mysql -e "SELECT VERSION();"
sudo mysql -e "SHOW GRANTS FOR '<user>'@'localhost';"
mysql -u <user> -p -e "SHOW DATABASES;"`,
        verifyGood: `VERSION() = 8.0.x, ss -tln แสดง 127.0.0.1:3306, และเมื่อล็อกอินด้วย <user> จะเห็นแค่ information_schema, performance_schema, <db> (ไม่เห็น mysql!)`,
        verifyBad: `Access denied (จดรหัสผิด) หรือเห็น database 'mysql' (เผลอ GRANT ON *.*)`,
        pitfalls: [
          'ลืมจดรหัสผ่านที่ MySQL สุ่มให้ตอนรัน <code>CREATE USER</code> (ถ้าพลาดให้รัน <code>sudo mysql -e "ALTER USER \'&lt;user&gt;\'@\'localhost\' IDENTIFIED BY RANDOM PASSWORD;"</code> เพื่อสุ่มใหม่)',
          'เผลอเปิดพอร์ต 3306 ใน UFW (ห้ามเปิด!)',
        ],
      },
      {
        id: 'ex-c',
        section: 'C — API (Node.js v24+ & Prisma)',
        num: 'Part C',
        title: 'ลง Node.js v24+ → npm ci → สร้าง .env (chmod 600 + URL-encode รหัส DB!) → Prisma Migrate & Generate',
        promptEn: 'C - API: Install Node.js v24 (or newer), install exact recorded dependencies (`npm ci`), create `.env` (mode 600) with encoded `DATABASE_URL`, apply schema/migration and generate Prisma client.',
        promptTh: 'แปล: ลง Node.js v24+ จาก NodeSource, ลง dependency ด้วย npm ci, สร้าง .env สิทธิ์ 600 (อย่าลืม URL-encode รหัสผ่าน DB!), รัน migration ลง DB และสร้าง Prisma Client',
        why: '<strong>3 กับดักที่สำคัญที่สุดของ Part C (อ่านให้แม่น!):</strong><br>1. <strong>Percent-encode รหัสผ่านใน <code>DATABASE_URL</code>:</strong> รหัสที่ MySQL สุ่มมามักมีอักขระ <code>/</code>, <code>%</code>, <code>@</code>, <code>:</code> ซึ่งพังโครงสร้าง URL! ต้องแปลงด้วย <code>python3 urllib.parse.quote(pw, safe="")</code> <strong>1 ครั้งเท่านั้น</strong> ก่อนเอาไปวางใน <code>DATABASE_URL</code><br>2. <strong>ห้ามใช้ <code>npx prisma migrate dev</code>!</strong> เพราะ <code>migrate dev</code> พยายามสร้าง shadow database ใหม่ ซึ่ง user สิทธิ์จำกัดของเราสร้างไม่ได้ (จะพังด้วย error <code>P3014</code>) — ถ้าแอปมีโฟลเดอร์ <code>prisma/migrations/</code> ให้ใช้ <strong><code>npx prisma migrate deploy</code></strong> แทน! (หรือถ้าสร้างตารางจาก <code>db/schema.sql</code> แล้วให้เช็กด้วย <code>npx prisma migrate diff</code>)<br>3. <strong>ต้องรัน <code>npx prisma generate</code> เสมอ</strong> เพื่อสร้างโค้ด <code>@prisma/client</code> ลงใน <code>node_modules</code>',
        manTip: 'เช็กโครงสร้างไฟล์ใน <code>/srv/&lt;app&gt;/backend</code> ก่อน: ดู <code>ls -la</code>, <code>cat package.json</code> (ดูชื่อไฟล์เริ่มต้นเช่น <code>server.js</code> หรือ <code>src/index.js</code>) และดู <code>cat .env.example</code> ว่าต้องกรอกตัวแปรอะไรบ้าง',
        cmd: `# 1. ลง Node.js v24 จาก NodeSource
curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key \\
  | sudo gpg --dearmor -o /usr/share/keyrings/nodesource.gpg
echo "deb [signed-by=/usr/share/keyrings/nodesource.gpg] https://deb.nodesource.com/node_24.x nodistro main" \\
  | sudo tee /etc/apt/sources.list.d/nodesource.list
sudo apt update && sudo apt install -y nodejs

# 2. ลง dependencies ด้วย npm ci (ห้าม npm install!)
cd /srv/<app>/backend
npm ci

# 3. สร้าง .env และตั้ง chmod 600 ทันทีก่อนใส่รหัส!
cp .env.example .env
chmod 600 .env

# 4. URL-encode รหัสผ่าน MySQL (ทำครั้งเดียวเท่านั้น! ใส่ใน '...' )
python3 -c 'import sys,urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' 'RAW_MYSQL_PASSWORD'

# 5. แก้ .env ใส่ DATABASE_URL="mysql://<user>:<ENCODED_PW>@127.0.0.1:3306/<db>", PORT, HOST, STUDENT_ID
nano .env

# 6. รัน migration ลง DB และสร้าง Prisma client (2 คำสั่ง!)
npx prisma migrate deploy
npx prisma generate`,
        flags: [
          ['npm ci', 'ติดตั้งตาม package-lock.json เป๊ะๆ และไม่แก้ไฟล์ lockfile'],
          ['chmod 600 .env', 'ล็อกให้อ่านเขียนได้เฉพาะ owner (sysadmin) คนเดียว'],
          ['urllib.parse.quote(..., safe="")', 'แปลง /, %, @, : ในรหัสผ่านให้ปลอดภัยสำหรับ URL (ห้าม encode ซ้ำ 2 รอบ!)'],
          ['npx prisma migrate deploy', 'รัน migration ที่มีมากับแอปลง DB จริง โดยไม่ต้องสร้าง shadow DB'],
          ['npx prisma generate', 'สร้าง Prisma Client ใน node_modules ให้ Node import ได้'],
        ],
        verifyCmd: `node -v
ls -l /srv/<app>/backend/.env
mysql -u <user> -p <db> -e "SHOW TABLES;"`,
        verifyGood: `v24.x.x
-rw------- 1 sysadmin sysadmin ... .env  (สิทธิ์ 600!)
SHOW TABLES เห็นตารางของแอป + _prisma_migrations`,
        verifyBad: `Error P1012/P1013 (ลืม URL-encode รหัสผ่านใน DATABASE_URL!)
Error P3014 (เผลอรัน prisma migrate dev แทน migrate deploy!)
Cannot find module '@prisma/client' (ลืมรัน npx prisma generate!)`,
        pitfalls: [
          'ลืม URL-encode รหัสผ่าน (หรือเผลอ encode ซ้ำ 2 รอบจน <code>%40</code> กลายเป็น <code>%2540</code> → Access denied)',
          'ใส่ <code>${VAR}</code> ใน <code>.env</code> — ห้ามทำ! เพราะ systemd <code>EnvironmentFile=</code> ไม่ขยาย <code>${...}</code> ให้ ต้องใส่ค่าจริงตรงๆ',
          'ลืม <code>chmod 600 .env</code>',
        ],
      },
      {
        id: 'ex-d',
        section: 'D — Service (Systemd Unit for API)',
        num: 'Part D',
        title: 'สร้าง Systemd Service ให้ API รันในนาม sysadmin, อ่าน .env, รีสตาร์ทอัตโนมัติ, enable --now',
        promptEn: 'D - Service: Create `/etc/systemd/system/<app>-api.service` running as `sysadmin` (not root), with `WorkingDirectory`, `EnvironmentFile`, absolute `ExecStart`, `Restart=always`, `WantedBy=multi-user.target`. Enable and start it.',
        promptTh: 'แปล: เขียนไฟล์ systemd unit ให้ Node.js backend ทำงานเป็น service จริง รันในนาม sysadmin, โหลดค่าจาก .env, ตายแล้วเริ่มใหม่เอง, เปิดให้รันทั้งตอนบูตและตอนนี้ แล้วเช็ก log กับ API endpoint',
        why: 'จุดต่างสำคัญจาก Mock 2 คือมี 3 directive เพิ่มเข้ามาสำหรับแอปจริง:<br>1. <code>After=network-online.target mysql.service</code> → จัดลำดับให้เริ่มหลัง network และ MySQL<br>2. <code>WorkingDirectory=/srv/&lt;app&gt;/backend</code> → กำหนดโฟลเดอร์ทำงานให้ Node<br>3. <code>EnvironmentFile=/srv/&lt;app&gt;/backend/.env</code> → โหลดตัวแปร <code>DATABASE_URL</code>, <code>PORT</code>, <code>HOST</code>, <code>STUDENT_ID</code> ส่งเข้าแอปตอน start (ถ้าแก้ <code>.env</code> ทีหลังต้อง <code>sudo systemctl restart &lt;app&gt;-api</code> ทุกครั้ง!)',
        manTip: 'เช็ก path ของ node ด้วย <code>which node</code> (ปกติคือ <code>/usr/bin/node</code>) และเช็กชื่อไฟล์ entry point จาก <code>cat /srv/&lt;app&gt;/backend/package.json</code>',
        cmd: `sudo nano /etc/systemd/system/<app>-api.service
# เนื้อหา (เปลี่ยน <app> และชื่อไฟล์ server.js ให้ตรงกับของจริง!):
[Unit]
Description=<app> Backend API
After=network-online.target mysql.service

[Service]
User=sysadmin
WorkingDirectory=/srv/<app>/backend
EnvironmentFile=/srv/<app>/backend/.env
ExecStart=/usr/bin/node /srv/<app>/backend/server.js
Restart=always
RestartSec=5

NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=full
ProtectHome=read-only

[Install]
WantedBy=multi-user.target

# โหลดเข้า systemd และเปิดใช้งานทั้งตอนบูตและตอนนี้
sudo systemctl daemon-reload
sudo systemctl enable --now <app>-api`,
        flags: [
          ['User=sysadmin', 'ห้ามรัน web/API service เป็น root เด็ดขาด'],
          ['EnvironmentFile=.../.env', 'ระบุ path เต็มถึงไฟล์ .env (ไม่ใช่แค่โฟลเดอร์)'],
          ['ExecStart=/usr/bin/node ...', 'ต้องระบุ absolute path ของ node (เช็กจาก which node)'],
          ['Restart=always + RestartSec=5', 'ถ้าแอปตายให้รอ 5 วินาทีแล้วปลุกขึ้นมาใหม่'],
        ],
        verifyCmd: `systemctl is-enabled <app>-api && systemctl is-active <app>-api
journalctl -u <app>-api -n 15 --no-pager
ss -tln | grep <PORT>
curl -s http://127.0.0.1:<PORT>/api/health`,
        verifyGood: `enabled / active
journalctl โชว์ว่า listening บนพอร์ตที่ถูกต้อง (ไม่มี error)
curl /api/health ตอบ JSON {"ok":true,"student":"<รหัส 11 หลัก>",...}`,
        verifyBad: `Active: activating (auto-restart) → ดูสาเหตุจริงใน journalctl -u <app>-api -n 30 (มักเป็น path ใน ExecStart ผิด, ลืม prisma generate, หรือ DATABASE_URL ผิด)`,
        pitfalls: [
          'แก้ <code>.env</code> แล้วลืม <code>sudo systemctl restart &lt;app&gt;-api</code>',
          'แก้ไฟล์ <code>.service</code> แล้วลืม <code>sudo systemctl daemon-reload</code>',
        ],
      },
      {
        id: 'ex-e',
        section: 'E — Firewall and integrated (Nginx Reverse Proxy + UFW Lockdown)',
        num: 'Part E',
        title: 'ทำ Reverse Proxy ใน Nginx (/api/ → Backend) + ล็อก Backend ไว้ที่ 127.0.0.1 + ปิดพอร์ตเกินใน UFW',
        promptEn: 'E - Firewall and integrated: Proxy `/api/` through Nginx on port 80 to the backend on `127.0.0.1:<PORT>`. Bind the backend to `127.0.0.1` only. Ensure UFW is active allowing only SSH (22) and HTTP (80) — close the backend port and never expose MySQL (3306).',
        promptTh: 'แปล: เชื่อมระบบทั้งหมดผ่าน Nginx พอร์ต 80 ช่องทางเดียว (Reverse Proxy ส่งคำขอ /api/ ไปยัง Node.js backend ที่ 127.0.0.1:<PORT>), เปลี่ยน HOST ใน .env เป็น 127.0.0.1 เพื่อไม่ให้คนนอกยิงตรงเข้าพอร์ต API, และตั้ง UFW เปิดแค่ 22 กับ 80 เท่านั้น!',
        why: '<strong>หัวใจของการ Integrate (Lab 5) มี 3 เรื่องที่ต้องเข้าใจเป๊ะๆ:</strong><br>1. <strong>กฎเครื่องหมาย <code>/</code> ท้าย <code>proxy_pass</code> (พลาดกันบ่อยมาก!):</strong><br>&nbsp;&nbsp;• <code>location /api/ { proxy_pass http://127.0.0.1:3400; }</code> (<strong>ไม่มี <code>/</code> ท้าย URL</strong>) → Nginx ส่ง path <code>/api/health</code> ต่อไปให้ Backend <strong>เต็มๆ</strong> (เหมาะเมื่อ Express/Fastify ลงทะเบียน route เป็น <code>/api/health</code>)<br>&nbsp;&nbsp;• <code>location /api/ { proxy_pass http://127.0.0.1:3400/; }</code> (<strong>มี <code>/</code> ท้าย URL</strong>) → Nginx จะ <strong>ตัด <code>/api/</code> ออก</strong> แล้วส่งแค่ <code>/health</code> ไปให้ Backend! (เช็กจาก <code>curl http://127.0.0.1:&lt;PORT&gt;/api/health</code> ก่อนเสมอว่า Backend รอรับ <code>/api/...</code> หรือ <code>/...</code>!)<br>2. <strong>ซ่อน Backend หลัง Nginx:</strong> แก้ <code>HOST=127.0.0.1</code> ใน <code>.env</code> + <code>restart</code> service และ<strong>ปิดพอร์ต API ใน UFW</strong> (ถ้าเคยเปิดไว้ให้ <code>sudo ufw delete allow &lt;PORT&gt;/tcp</code>)<br>3. <strong>Frontend คุยกับ Backend ผ่าน Origin เดียวกัน:</strong> เช็ก <code>/var/www/&lt;app&gt;/config.js</code> ให้ <code>apiBase</code> เป็น <code>/api</code> (หรือค่าที่โจทย์กำหนด) เพื่อไม่ให้ติด CORS และเข้าได้ผ่านพอร์ต 80 ช่องเดียว!',
        manTip: 'ทดสอบเส้นทาง Reverse Proxy ง่ายๆ ด้วย <code>curl -i http://localhost/api/health</code> — ถ้าได้ 200 OK แปลว่า Nginx ส่งต่อไป Backend ถูก path แล้ว! ถ้าได้ 404 ให้เช็กเรื่อง <code>/</code> ท้าย <code>proxy_pass</code> ทันที!',
        cmd: `# 1. เพิ่ม location /api/ ใน /etc/nginx/conf.d/<app>.conf
sudo nano /etc/nginx/conf.d/<app>.conf
# เพิ่มเข้าไปใน server { ... }:
    location /api/ {
        proxy_pass http://127.0.0.1:<PORT>;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

sudo nginx -t && sudo systemctl reload nginx

# 2. ล็อก Backend ให้อยู่แค่ 127.0.0.1 (ไม่รับตรงจากภายนอก)
nano /srv/<app>/backend/.env    # แก้ HOST=127.0.0.1
sudo systemctl restart <app>-api

# 3. เช็ก config.js ของ frontend ให้ชี้ API ไปที่ /api (ถ้ามีตั้งค่า apiBase)
cat /var/www/<app>/config.js

# 4. ตั้งค่า UFW: เปิดเฉพาะ 22/tcp และ 80/tcp (ลบพอร์ต API ออกถ้าเคยเปิดไว้!)
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw enable
sudo ufw status verbose`,
        flags: [
          ['proxy_pass http://127.0.0.1:<PORT>;', 'ส่งต่อคำขอ /api/... ไปยัง Node.js ที่รันบนเครื่องเดียวกัน (ไม่มี / ท้าย = คง /api/ ไว้)'],
          ['proxy_set_header Host / X-Real-IP / X-Forwarded-For', 'ส่งข้อมูล IP และ Host จริงของลูกค้าต่อให้ Backend'],
          ['HOST=127.0.0.1', 'ป้องกันการยิงตรงเข้าพอร์ต Node.js โดยข้าม Nginx'],
          ['ufw allow 22/tcp + 80/tcp', 'เปิดเฉพาะ SSH และ Nginx เท่านั้น (ไม่เปิด 3306 และไม่เปิดพอร์ต Backend!)'],
        ],
        verifyCmd: `# 1. เช็กพอร์ตที่ listen (80 = 0.0.0.0, API & MySQL = 127.0.0.1)
ss -tln

# 2. เช็ก Firewall (ต้องมีแค่ 22/tcp และ 80/tcp)
sudo ufw status verbose

# 3. เช็ก Integrated End-to-End ผ่าน Nginx พอร์ต 80 ช่องเดียว!
curl -I http://localhost/
curl -s http://localhost/api/health`,
        verifyGood: `0.0.0.0:80 (nginx), 127.0.0.1:<PORT> (node), 127.0.0.1:3306 (mysql)
UFW active: มีแค่ 22/tcp และ 80/tcp
curl http://localhost/ → 200 OK (หน้าเว็บ)
curl http://localhost/api/health → 200 OK JSON จาก Node.js + MySQL!`,
        verifyBad: `502 Bad Gateway (Node.js service ตาย หรือใส่พอร์ตใน proxy_pass ผิด!)
404 Not Found จาก /api/health (เช็กเครื่องหมาย / ท้าย proxy_pass!)
0.0.0.0:<PORT> ยังเปิดอยู่ หรือ UFW ยังเปิดพอร์ต API/3306 ค้างไว้`,
        pitfalls: [
          '<strong>502 Bad Gateway</strong> = Nginx คุยกับ Backend ไม่ได้ → เช็ก <code>systemctl status &lt;app&gt;-api</code> และเช็กว่าพอร์ตใน <code>proxy_pass</code> ตรงกับ <code>PORT=</code> ใน <code>.env</code> ไหม',
          '<strong>404 จาก `/api/...`</strong> = ใส่หรือลืมเครื่องหมาย <code>/</code> ท้าย <code>proxy_pass</code> ผิดแบบ → ทดสอบเทียบ <code>curl http://127.0.0.1:&lt;PORT&gt;/api/health</code> vs <code>curl http://localhost/api/health</code>',
          'ลืมแก้ <code>HOST=127.0.0.1</code> หรือลืม <code>sudo ufw delete allow &lt;PORT&gt;/tcp</code> หลังทำ Reverse Proxy เสร็จ',
        ],
      },
    ],
    questions: [],
  },
  {
    id: 'mock1',
    navTitle: '📘 Mock Lab 1',
    navDesc: 'Accounts · setgid · Packages · atd · .bashrc',
    heading: 'Mock Lab 1 — Accounts, Packages and Services',
    subtitle: '11 Outcomes + คำถาม M1–M5 · เข้าใจที่มาทุกคำสั่งและวิธีตรวจเช็กด้วยตัวเอง',
    intro: 'Mock 1 วัดพื้นฐาน 5 เรื่องที่ใช้ต่อในทุกแล็บ: การสร้างผู้ใช้ให้มี home, การแชร์โฟลเดอร์ด้วย setgid, การอัปเดตและลงแพ็กเกจ, ความต่างระหว่าง active กับ enabled ของ systemd, และการตั้งค่า shell ใน ~/.bashrc',
    setupCmd: `# ทำบน VM ปกติ (นอก practice machine) ก่อนเสมอ:
mkdir -p ~/int134/lab01mock
cp /home/public/labs/lab01mock/answers.yaml ~/int134/lab01mock/answers.yaml
nano ~/int134/lab01mock/answers.yaml   # ใส่รหัสนักศึกษา + ชื่อ-นามสกุล

# รีเซ็ตและเข้าเครื่องซ้อม:
int134 practice reset lab01mock
int134 practice lab01mock`,
    steps: [
      {
        id: 'm1-a1',
        section: 'A. The account (บัญชีผู้ใช้)',
        num: '1.1',
        title: 'สร้างบัญชี depot พร้อม Home Directory และเพิ่มเข้ากลุ่ม sysadmin',
        promptEn: 'An account named `depot` exists, and its home directory is `/home/depot`. Creating the account and creating the directory are two different things. `depot` is a member of the `sysadmin` group.',
        promptTh: 'แปล: ต้องมีบัญชีชื่อ depot และมีโฟลเดอร์บ้าน /home/depot (อาจารย์ใบ้ว่า useradd เฉยๆ ไม่สร้างโฟลเดอร์ให้!) และ depot ต้องอยู่ในกลุ่ม sysadmin ด้วย',
        why: 'บน Ubuntu คำสั่งระดับล่าง <code>useradd</code> จะเพิ่มแค่บรรทัดใน <code>/etc/passwd</code> โดยไม่สร้าง <code>/home/&lt;user&gt;</code> และไม่ตั้ง shell เป็น bash ให้โดยอัตโนมัติ (ต่างจาก <code>adduser</code> ที่โต้ตอบทีละคำถาม) ส่วนการเพิ่มกลุ่มเสริมให้ผู้ใช้ที่มีอยู่แล้ว ต้องใช้ <code>usermod -aG</code> โดยต้องมี <code>-a</code> (append) เสมอ เพราะถ้าใส่ <code>-G</code> เดี่ยวๆ ระบบจะลบกลุ่มเดิมทั้งหมดทิ้งแล้วแทนที่ด้วยกลุ่มใหม่',
        manTip: 'ถ้าลืม flag ในห้องสอบ: พิมพ์ <code>useradd --help | grep -E "create-home|shell"</code> หรือ <code>man usermod</code> แล้วกด <code>/-a</code>',
        cmd: `sudo useradd -m -s /bin/bash depot
sudo usermod -aG sysadmin depot`,
        flags: [
          ['-m', '(--create-home) สั่งสร้างโฟลเดอร์ /home/depot พร้อม copy ไฟล์เริ่มต้นจาก /etc/skel'],
          ['-s /bin/bash', 'กำหนด login shell ให้เป็น bash'],
          ['-aG sysadmin', '-a = append (เพิ่มต่อท้ายไม่ลบกลุ่มเดิม), -G = supplementary group'],
        ],
        verifyCmd: `id depot
ls -ld /home/depot`,
        verifyGood: `uid=1001(depot) gid=1001(depot) groups=1001(depot),1000(sysadmin)
drwxr-x--- 2 depot depot 4096 ... /home/depot`,
        verifyBad: `id: 'depot': no such user
หรือ groups=1001(depot) (ไม่มี sysadmin)
หรือ ls: cannot access '/home/depot' (ลืม -m)`,
        pitfalls: [
          'พิมพ์ <code>sudo useradd depot</code> โดยลืม <code>-m</code> ทำให้มี user แต่ไม่มี <code>/home/depot</code>',
          'พิมพ์ <code>sudo usermod -G sysadmin depot</code> โดยลืม <code>-a</code> ทำให้กลุ่มเดิมหาย',
        ],
      },
      {
        id: 'm1-b1',
        section: 'B. The shared directory (โฟลเดอร์แชร์ของกลุ่ม)',
        num: '1.2',
        title: 'สร้าง /srv/depot เป็นของ sysadmin:sysadmin พร้อมเปิดสิทธิ์ setgid (2775)',
        promptEn: '`/srv/depot` belongs to you, owner and group both. Your group is `sysadmin`. Anyone in that group can write in the directory. A file made in `/srv/depot` takes the group of the directory. It does not keep the group of the account that made it.',
        promptTh: 'แปล: /srv/depot ต้องมี owner และ group เป็น sysadmin ทั้งคู่, คนในกลุ่มเขียนได้, และไฟล์ใหม่ที่ถูกสร้างข้างในต้อง "สืบทอด group ของโฟลเดอร์" แทนที่จะใช้ group หลักของคนสร้าง',
        why: 'ปกติใน Linux เวลา user <code>depot</code> สร้างไฟล์ ไฟล์นั้นจะได้ owner=<code>depot</code> และ group=<code>depot</code> (กลุ่มหลักของคนสร้าง) ทำให้คนอื่นในทีม <code>sysadmin</code> แก้ไฟล์ไม่ได้ วิธีแก้ระดับระบบไฟล์คือเปิด <strong>setgid bit (เลข 2 หน้า permission)</strong> บนตัวโฟลเดอร์ → ทุกไฟล์/โฟลเดอร์ใหม่ข้างในจะสืบทอด group ของโฟลเดอร์แม่ (<code>sysadmin</code>) ทันที! และเราใช้ <code>install -d</code> เพื่อให้สร้าง+ตั้งเจ้าของ+ตั้งสิทธิ์เสร็จในจังหวะเดียว (ไม่มีช่องโหว่ช่วงที่โฟลเดอร์ยังเป็นของ root)',
        manTip: 'ถ้าลืม <code>install -d</code> ในห้องสอบ ใช้ 3 คำสั่งแทนได้ผลเหมือนกันเป๊ะ: <code>sudo mkdir -p /srv/depot</code> → <code>sudo chown sysadmin:sysadmin /srv/depot</code> → <code>sudo chmod 2775 /srv/depot</code>',
        cmd: `sudo install -d -o sysadmin -g sysadmin -m 2775 /srv/depot`,
        flags: [
          ['-d', 'สร้างเป็น directory (เหมือน mkdir -p)'],
          ['-o sysadmin -g sysadmin', 'ตั้ง owner และ group เป็น sysadmin ตรงๆ (ใน practice machine ตัวแปร $USER อาจว่างเปล่า จึงควรระบุชื่อ user ตรงๆ หรือใช้ $(whoami))'],
          ['-m 2775', '2 = setgid (สืบทอด group), 7 = owner rwx, 7 = group rwx (กลุ่มเขียนได้), 5 = others r-x'],
        ],
        verifyCmd: `ls -ld /srv/depot`,
        verifyGood: `drwxrwsr-x 2 sysadmin sysadmin 4096 ... /srv/depot
# สังเกตตัว 's' ตัวเล็กตรงช่อง group (rws) = มีทั้ง group-write และ setgid!`,
        verifyBad: `drwxr-xr-x 2 root root ... /srv/depot     (ยังเป็น root และกลุ่มเขียนไม่ได้)
drwxrwxr-x 2 sysadmin sysadmin ...        (ไม่มี 's' = ลืม setgid เลข 2)`,
        pitfalls: [
          'ลืมเลข <code>2</code> ข้างหน้า <code>775</code> ทำให้ไม่มีตัว <code>s</code> และไฟล์ที่ <code>depot</code> สร้างจะมี group เป็น <code>depot</code> แทน <code>sysadmin</code>',
          'ใส่ <code>chmod 2755</code> (ลืมเปิด w ให้ group) ทำให้ <code>depot</code> สร้างไฟล์ข้างในไม่ได้และขึ้น Permission denied',
        ],
      },
      {
        id: 'm1-b2',
        section: 'B. The shared directory (โฟลเดอร์แชร์ของกลุ่ม)',
        num: '1.3',
        title: 'สร้าง /srv/depot/handover.txt ในนามบัญชี depot จริงๆ',
        promptEn: '`/srv/depot/handover.txt` exists, and the `depot` account made it. The file belongs to `depot`, and its group is `sysadmin`. Make it as that account — do not make it as yourself and change the owner afterwards.',
        promptTh: 'แปล: ให้บัญชี depot เป็นคนสร้างไฟล์ /srv/depot/handover.txt เอง (ห้ามสร้างเองแล้วค่อย chown!) เพื่อพิสูจน์ว่าทั้งกลุ่ม sysadmin และ setgid ทำงานจริง',
        why: 'ขั้นตอนนี้คือการ "ทดสอบจริง" ว่าข้อ 1.1 (เอา depot เข้ากลุ่ม sysadmin) และข้อ 1.2 (เปิด g+w และ setgid บน /srv/depot) ทำงานร่วมกันถูกต้อง เพราะถ้าเราสั่ง <code>sudo -u depot touch ...</code> แล้วผ่านโดยไม่ error และได้เจ้าของเป็น <code>depot</code> กลุ่มเป็น <code>sysadmin</code> ทันที แปลว่าสิทธิ์ทุกอย่างตั้งไว้ถูกต้อง 100%',
        manTip: 'เช็ก option ของ sudo ด้วย <code>sudo --help | grep -- -u</code> (-u user = รันคำสั่งในนาม user นั้น)',
        cmd: `sudo -u depot touch /srv/depot/handover.txt`,
        flags: [
          ['sudo -u depot', 'สลับสิทธิ์ไปรันคำสั่งถัดไปในนามผู้ใช้ depot (ไม่ใช่ root)'],
          ['touch /srv/depot/handover.txt', 'สร้างไฟล์เปล่าตาม path ที่กำหนด (จดคำสั่งนี้ไว้ตอบ M4 ด้วย!)'],
        ],
        verifyCmd: `ls -l /srv/depot/handover.txt`,
        verifyGood: `-rw-r--r-- 1 depot sysadmin 0 ... /srv/depot/handover.txt
# owner เป็น depot และ group สืบทอดเป็น sysadmin อัตโนมัติ!`,
        verifyBad: `-rw-r--r-- 1 depot depot 0 ...   (แสดงว่าลืม setgid บน /srv/depot)
touch: Permission denied         (แสดงว่า depot ยังไม่อยู่ใน sysadmin หรือ /srv/depot ไม่เปิด g+w)`,
        pitfalls: [
          'สร้างไฟล์เองแล้วรัน <code>chown depot:sysadmin</code> — ผิดเจตนารมณ์โจทย์และตอบ M4 ไม่ตรงความจริง',
        ],
      },
      {
        id: 'm1-cd',
        section: 'C & D. Packages และ Service (atd)',
        num: '1.4',
        title: 'อัปเดต Package List, ติดตั้ง jq & at, แล้วตั้งให้ atd รันตอนนี้แต่ปิดตอนบูต',
        promptEn: '`jq` is installed, and it is at the newest version this machine is offered. `at` is installed. `atd` is running now. `atd` is disabled, so a restart of the machine leaves it stopped. Running now and starting at boot are two independent things.',
        promptTh: 'แปล: ลง jq เวอร์ชันล่าสุด + ลง at, แล้วทำให้ service atd "กำลังรันอยู่ตอนนี้ (active)" แต่ "ไม่เริ่มเองตอนบูต (disabled)"',
        why: 'ใน Linux (systemd) สถานะ 2 อย่างนี้ <strong>แยกขาดจากกันโดยสิ้นเชิง</strong>: (1) <code>active/inactive</code> = ตอนนี้โปรเซสรันอยู่ไหม (ควบคุมด้วย <code>start/stop</code>), (2) <code>enabled/disabled</code> = รีบูตเครื่องแล้วจะเปิดเองไหม (ควบคุมด้วย <code>enable/disable</code> ซึ่งจริงๆ คือการสร้างหรือลบ symlink ใน <code>/etc/systemd/system/multi-user.target.wants/</code>) และต้องรัน <code>apt update</code> ก่อนลงเสมอเพื่อให้ได้เวอร์ชันล่าสุดจาก repo',
        manTip: 'เช็กสถานะ 2 อย่างด้วย <code>systemctl is-active &lt;unit&gt;</code> และ <code>systemctl is-enabled &lt;unit&gt;</code> — ถ้าจำไม่ได้ดูจาก <code>systemctl --help</code>',
        cmd: `sudo apt update
sudo apt install -y jq at

# ⚠️ หยุดเช็กก่อนทำอะไรต่อ! เพื่อจดคำตอบ M1:
systemctl is-active atd

# ทำตามโจทย์: รันตอนนี้ (active) แต่ไม่รันตอนบูต (disabled)
sudo systemctl start atd
sudo systemctl disable atd   # ⚠️ จด path หลังคำว่า Removed ไว้ตอบ M5!`,
        flags: [
          ['sudo apt update', 'ดึงดัชนีเวอร์ชันแพ็กเกจล่าสุดจากทุก repo (จำเป็นเมื่อโจทย์เน้น newest version)'],
          ['systemctl is-active atd', 'ตรวจว่า service รันอยู่ไหม (รันทันทีหลังลง at เพื่อตอบ M1)'],
          ['systemctl disable atd', 'ลบ symlink ออกจากการบูตเครื่อง แต่ "ไม่หยุด" โปรเซสที่กำลังรันอยู่ตอนนี้ (ถ้าไม่ใส่ --now)'],
        ],
        verifyCmd: `dpkg-query -W -f='\${Package}: \${Status} (\${Version})\\n' jq at
systemctl is-active atd
systemctl is-enabled atd`,
        verifyGood: `jq: install ok installed (1.7.1-...)
at: install ok installed (3.2.5-...)
active
disabled`,
        verifyBad: `inactive   (เผลอใส่ disable --now หรือ stop ไปด้วย!)
enabled    (ยังไม่ได้ disable)`,
        pitfalls: [
          'เผลอพิมพ์ <code>sudo systemctl disable --now atd</code> — คำว่า <code>--now</code> จะไป <code>stop</code> service ด้วย ทำให้ <code>atd is running now</code> FAIL!',
          'ลืมดู <code>systemctl is-active atd</code> ทันทีหลังติดตั้ง หรือลืมจดบรรทัด <code>Removed "..."</code> ตอน <code>disable</code> ทำให้ตอบ M1/M5 ไม่ได้',
        ],
      },
      {
        id: 'm1-e',
        section: 'E. Your shell (~/.bashrc)',
        num: '1.5',
        title: 'ตั้งค่า History (5000 / 10000) และปลดล็อก CTRL+S ใน ~/.bashrc',
        promptEn: 'Your shell keeps `5000` commands in memory and `10000` in its history file. Set this in `~/.bashrc` inside the practice machine. CTRL+S is freed, so it can be used to search your history. Set this in the same file.',
        promptTh: 'แปล: ตั้งค่าใน ~/.bashrc (ข้างใน practice machine) ให้จำคำสั่งใน RAM 5000 บรรทัด, เก็บลงไฟล์ 10000 บรรทัด, และปลดล็อกปุ่ม CTRL+S ให้ใช้ค้นหา history เดินหน้าได้',
        why: 'Bash แยกขนาด history เป็น 2 ตัวแปร: <code>HISTSIZE</code> = จำนวนคำสั่งในหน่วยความจำ (memory) ของ session ปัจจุบัน, <code>HISTFILESIZE</code> = จำนวนบรรทัดที่บันทึกลงไฟล์ <code>~/.bash_history</code> ส่วนปุ่ม <code>CTRL+S</code> ถูก terminal โบราณจองไว้เป็น XOFF (แช่แข็งหน้าจอ — ต้องกด CTRL+Q เพื่อคลาย) การใส่ <code>stty -ixon</code> จะปิด flow control นี้ ทำให้กด <code>CTRL+S</code> เพื่อค้นหา history เดินหน้า (คู่กับ <code>CTRL+R</code>) ได้',
        manTip: 'ถ้าลืมชื่อตัวแปรในห้องสอบ: พิมพ์ <code>grep HIST ~/.bashrc</code> จะเห็น <code>HISTSIZE=1000</code> และ <code>HISTFILESIZE=2000</code> ที่ Ubuntu ใส่ไว้ให้แล้ว!',
        cmd: `nano ~/.bashrc
# แก้บรรทัด HISTSIZE / HISTFILESIZE ที่มีอยู่เดิม (หรือเพิ่มท้ายไฟล์):
HISTSIZE=5000
HISTFILESIZE=10000
stty -ixon`,
        flags: [
          ['HISTSIZE=5000', 'จำนวนคำสั่งที่เก็บใน memory (RAM)'],
          ['HISTFILESIZE=10000', 'จำนวนคำสั่งที่เก็บลงไฟล์ ~/.bash_history'],
          ['stty -ixon', 'ปิด XON/XOFF flow control เพื่อปลดล็อก CTRL+S'],
        ],
        verifyCmd: `grep -nE 'HISTSIZE|HISTFILESIZE|stty' ~/.bashrc`,
        verifyGood: `HISTSIZE=5000
HISTFILESIZE=10000
stty -ixon`,
        verifyBad: `มี HISTSIZE=1000 อยู่ด้านล่างทับ HISTSIZE=5000 ด้านบน (เช็กว่าไม่มีบรรทัดซ้ำด้านล่าง!)
หรือไปแก้ ~/.bashrc บน VM นอก practice machine แทน`,
        pitfalls: [
          'ไปแก้ <code>~/.bashrc</code> บน VM หลักแทนที่จะแก้ <strong>ข้างใน practice machine</strong>',
          'เพิ่ม <code>HISTSIZE=5000</code> ไว้หัวไฟล์ แต่ข้างล่างไฟล์ยังมี <code>HISTSIZE=1000</code> ของเดิมอยู่ มันจะถูกเขียนทับ!',
        ],
      },
    ],
    questions: [
      { key: 'M1', en: 'Straight after installing `at`, before you started anything, what did `systemctl is-active atd` print?', how: 'รัน <code>systemctl is-active atd</code> ทันทีหลัง <code>apt install at</code>', expected: '<code>active</code> (1 คำ)' },
      { key: 'M2', en: 'You ran `id` under `sudo`. What is the uid value?', how: 'รัน <code>sudo id</code> แล้วดูเลขหลัง <code>uid=</code>', expected: '<code>0</code> (root มี uid เป็น 0 เสมอ)' },
      { key: 'M3', en: 'Which program is running as process id 1?', how: 'รัน <code>ps -p 1 -o comm=</code>', expected: '<code>systemd</code>' },
      { key: 'M4', en: 'Which command did you use to make `handover.txt` as the `depot` account?', how: 'เอาคำสั่ง 1 บรรทัดที่ใช้ในข้อ 1.3 มาใส่', expected: '<code>sudo -u depot touch /srv/depot/handover.txt</code>' },
      { key: 'M5', en: 'When you disabled `atd`, `systemctl` printed a line beginning `Removed`. Which path did that line name?', how: 'ดูผลหน้าจอตอนสั่ง <code>sudo systemctl disable atd</code> (ไม่ต้องใส่เครื่องหมายคำพูด)', expected: '<code>/etc/systemd/system/multi-user.target.wants/atd.service</code>' },
    ],
  },

  {
    id: 'mock2',
    navTitle: '📙 Mock Lab 2 (อ่านเฉพาะ Systemd ก็ได้)',
    navDesc: 'อ.แจ้งว่าข้ามได้ · แต่ส่วน Systemd Unit ใช้ใน Part D!',
    heading: 'Mock Lab 2 — Processes and a Service of Your Own',
    subtitle: 'หมายเหตุจาก อ.: อาจไม่ต้องทำ Mock 2 ก็ได้ — แต่อ่านข้อ 2.4 (Systemd Unit File) ไว้เพราะต้องใช้เขียน API Service ใน Part D!',
    intro: 'Mock 2 สอนวิวัฒนาการของการรันโปรแกรมเบื้องหลัง: จากการรันสคริปต์ด้วย nohup ที่รอดตอนปิด terminal → การเข้าใจ Signal (15 vs 9) → จนถึงการเขียน Systemd Unit File เพื่อให้ OS ดูแล รีสตาร์ทอัตโนมัติ และเก็บ log ผ่าน journald ให้ครบวงจร',
    setupCmd: `# บน VM ปกติ (นอก practice machine):
mkdir -p ~/int134/lab02mock
cp /home/public/labs/lab02mock/answers.yaml ~/int134/lab02mock/answers.yaml
nano ~/int134/lab02mock/answers.yaml

int134 practice reset lab02mock
int134 practice lab02mock`,
    steps: [
      {
        id: 'm2-a1',
        section: 'A. A program that outlives its terminal',
        num: '2.1',
        title: 'สร้าง /srv/ticker และเขียนสคริปต์ /srv/ticker/ticker.sh ที่รันวนลูปไม่จบ',
        promptEn: 'Work in `/srv/ticker`, and make it belong to you before you put anything in it. `/srv/ticker/ticker.sh` belongs to you and can be run. It prints one line and waits a few seconds, over and over, and it never ends on its own. Each line it prints is different from the one before.',
        promptTh: 'แปล: สร้าง /srv/ticker เป็นของเราก่อน จากนั้นเขียนสคริปต์ /srv/ticker/ticker.sh ที่รันได้ (executable) พิมพ์ 1 บรรทัดที่ค่าเปลี่ยนไปเรื่อยๆ (เช่น เวลาจาก date) แล้วรอสัก 2–3 วินาที วนไปเรื่อยๆ ไม่จบเอง',
        why: 'สคริปต์ที่จะรันได้โดยตรง (ทั้งผ่าน <code>nohup</code> และผ่าน <code>ExecStart=</code> ของ systemd) ต้องมี 2 อย่างเสมอ: (1) บรรทัดแรกเป็น <strong>shebang</strong> <code>#!/bin/bash</code> เพื่อให้เคอร์เนลรู้ว่าจะเอาโปรแกรมไหนมารันไฟล์นี้, (2) มีสิทธิ์ execute (<code>chmod +x</code>) ส่วนการใช้ <code>date</code> ในลูป <code>while true</code> ทำให้ทุกบรรทัดที่พิมพ์ออกมาต่างจากบรรทัดก่อนหน้าเสมอ',
        manTip: 'ทดสอบสคริปต์สั้นๆ ด้วยการรันตรงๆ แล้วกด <code>Ctrl+C</code> เพื่อเช็กว่ามันพิมพ์เวลาเปลี่ยนไปทุก 3 วินาทีจริง',
        cmd: `sudo install -d -o sysadmin -g sysadmin -m 2775 /srv/ticker
nano /srv/ticker/ticker.sh
# ใส่เนื้อหา 2 บรรทัดนี้:
#!/bin/bash
while true; do date; sleep 3; done

chmod +x /srv/ticker/ticker.sh`,
        flags: [
          ['#!/bin/bash', 'Shebang — จำเป็นมากสำหรับ ExecStart ใน systemd!'],
          ['chmod +x', 'เพิ่มสิทธิ์ execute ให้รันไฟล์นี้เป็นโปรแกรมได้'],
        ],
        verifyCmd: `ls -l /srv/ticker/ticker.sh
head -n 5 /srv/ticker/ticker.sh`,
        verifyGood: `-rwxr-xr-x 1 sysadmin sysadmin ... /srv/ticker/ticker.sh  (มี x และ owner เป็น sysadmin)`,
        verifyBad: `-rw-r--r-- 1 sysadmin sysadmin ... (ลืม chmod +x → systemd จะ start ไม่ขึ้น!)
-rwxr-xr-x 1 root root ...         (เผลอใช้ sudo nano สร้างไฟล์)`,
        pitfalls: [
          'ลืมใส่ <code>#!/bin/bash</code> บรรทัดแรก → รันใน bash อาจเวิร์ก แต่พอเอาไปใส่ <code>ExecStart</code> ของ systemd จะพัง (Exec format error)',
          'ใช้ <code>sudo nano</code> สร้างสคริปต์ ทำให้ owner เป็น <code>root</code> แทนที่จะเป็นคุณ (<code>sysadmin</code>)',
        ],
      },
      {
        id: 'm2-a2',
        section: 'A. A program that outlives its terminal',
        num: '2.2',
        title: 'รัน ticker.sh ด้วย nohup ออกไฟล์ /srv/ticker/ticker.out และให้ group อ่านได้',
        promptEn: 'A copy of `ticker.sh` is running now with no terminal attached. Closing the shell that started it must not end it. `/srv/ticker/ticker.out` has collected what that copy printed. It holds at least three lines, and at least two of them are different from each other. Your group can read the file.',
        promptTh: 'แปล: รัน ticker.sh ทิ้งไว้เบื้องหลังแบบไม่ผูกกับ terminal (ปิด shell แล้วต้องไม่ตาย) ส่งผลลัพธ์ลง /srv/ticker/ticker.out ให้มีอย่างน้อย 3 บรรทัด และ "group ของคุณต้องอ่านไฟล์นี้ได้"',
        why: 'ปกติถ้าเราปิด terminal (หรือ SSH หลุด) shell จะส่งสัญญาณ <code>SIGHUP</code> (Hangup) ไปฆ่าลูกหลานทุกตัวที่มันเปิดไว้ คำสั่ง <code>nohup</code> (No Hangup) จะบอกโปรเซสให้ <strong>เมิน SIGHUP</strong> และเมื่อ shell แม่ตายไป เคอร์เนลจะโอนโปรเซสลูกกำพร้าไปให้ <strong>PID 1 (systemd)</strong> รับเลี้ยงแทน (PPID จึงกลายเป็น 1 — คำตอบ M1!)<br><strong>จุดสำคัญ:</strong> <code>nohup</code> มักสร้างไฟล์ output ด้วยสิทธิ์ <code>600</code> (owner อ่านได้คนเดียว) เราจึงต้อง <code>chmod g+r</code> เพื่อให้ group อ่านได้ตามโจทย์!',
        manTip: 'ลอง <code>exit</code> ออกจาก practice machine แล้วเข้าใหม่ จากนั้นรัน <code>ps -o user,pid,ppid,tty,cmd -C ticker.sh</code> ดูคอลัมน์ <code>TTY</code> จะเป็น <code>?</code> และ <code>PPID</code> จะเป็น <code>1</code>',
        cmd: `nohup /srv/ticker/ticker.sh > /srv/ticker/ticker.out 2>&1 &
sleep 10
chmod g+r /srv/ticker/ticker.out`,
        flags: [
          ['nohup', 'รันโปรแกรมโดยไม่ให้ตายเมื่อได้รับ SIGHUP ตอนปิด shell'],
          ['> /srv/ticker/ticker.out', 'ส่ง stdout ลงไฟล์ที่โจทย์กำหนด (แทนที่จะสร้าง nohup.out)'],
          ['2>&1', 'รวม stderr (2) ไปลงที่เดียวกับ stdout (1)'],
          ['&', 'ส่งไปทำงานพื้นหลัง (background) เพื่อให้เราพิมพ์คำสั่งอื่นต่อได้'],
          ['chmod g+r', 'เพิ่มสิทธิ์อ่านให้ group (แก้กับดักของ nohup!)'],
        ],
        verifyCmd: `ps -o user,pid,ppid,tty,cmd -C ticker.sh
ls -l /srv/ticker/ticker.out
cat /srv/ticker/ticker.out`,
        verifyGood: `sysadmin  2104  1  ?  /bin/bash /srv/ticker/ticker.sh
-rw-r----- 1 sysadmin sysadmin ... /srv/ticker/ticker.out  (ช่อง group มี r!)
(มีเวลาอย่างน้อย 3 บรรทัดที่ต่างกัน)`,
        verifyBad: `-rw------- 1 sysadmin sysadmin ... ticker.out  (group อ่านไม่ได้ → FAIL!)`,
        pitfalls: [
          'ลืม <code>chmod g+r /srv/ticker/ticker.out</code> — ข้อนี้คนตกเยอะมาก!',
          'เช็กผลเร็วเกินไปจนไฟล์ยังพิมพ์ไม่ครบ 3 บรรทัด (รอสัก 10 วินาทีแล้วเช็ก <code>wc -l /srv/ticker/ticker.out</code>)',
        ],
      },
      {
        id: 'm2-b1',
        section: 'B. A script that catches a signal',
        num: '2.3',
        title: 'เขียน /srv/ticker/holdout.sh เพื่อดัก Signal (trap) และทดลองส่ง kill',
        promptEn: '`/srv/ticker/holdout.sh` catches a signal instead of ending on it. It belongs to you, it can be run, and it prints something of your choosing when the signal arrives. Two of the questions at the end are about signals.',
        promptTh: 'แปล: เขียนสคริปต์ /srv/ticker/holdout.sh ที่เป็นของคุณ, รันได้, และใช้ trap ดักสัญญาณ (เช่น SIGTERM) แล้วพิมพ์ข้อความออกมาแทนที่จะยอมปิดตัวลง (ใช้ทดลองเพื่อหาคำตอบ M4 และ M5)',
        why: 'เวลาเราสั่ง <code>kill &lt;PID&gt;</code> โดยไม่ระบุเลข ระบบไม่ได้ "ฆ่าทันที" แต่ส่งสัญญาณ <strong>15 (SIGTERM)</strong> เพื่อขอร้องให้โปรแกรมปิดตัวลงอย่างสุภาพ ซึ่งโปรแกรมสามารถใช้ <code>trap</code> ดักจับแล้วเมินมันได้! แต่ถ้าส่ง <strong>9 (SIGKILL)</strong> เคอร์เนลจะหยุดโปรเซสนั้นทันทีโดยไม่ส่งสัญญาณให้โปรแกรมจับได้เลย จึงไม่มีโปรแกรมไหนดัก signal 9 ได้',
        manTip: 'ถ้าลืมหมายเลข Signal ในห้องสอบ พิมพ์ <code>kill -l</code> (แอลเล็ก) เพื่อดูตารางเลข Signal ทั้งหมดได้เลย!',
        cmd: `nano /srv/ticker/holdout.sh
# ใส่เนื้อหานี้:
#!/bin/bash
trap 'echo "I caught SIGTERM and refused to die!"' TERM
while true; do sleep 5; done

chmod +x /srv/ticker/holdout.sh

# ทดลองรันแล้วส่ง kill ดูพฤติกรรมจริง (ไว้ตอบ M4, M5):
/srv/ticker/holdout.sh &
kill $!       # จะเห็นข้อความ trap เด้งออกมา แต่โปรเซสยังไม่ตาย! (signal 15)
kill -9 $!    # ตายทันที ดักไม่ได้! (signal 9)`,
        flags: [
          ["trap '...' TERM", 'เมื่อได้รับ SIGTERM (15) ให้รันคำสั่งในปีกกาแทนการจบโปรแกรม'],
          ['kill -l', 'แสดงรายชื่อและหมายเลข signal ทั้งหมดในเครื่อง'],
        ],
        verifyCmd: `ls -l /srv/ticker/holdout.sh
kill -l | head -n 5`,
        verifyGood: `-rwxr-xr-x 1 sysadmin sysadmin ... /srv/ticker/holdout.sh
1) SIGHUP ... 9) SIGKILL ... 15) SIGTERM`,
        verifyBad: `ลืม chmod +x หรือลืมคำสั่ง trap ข้างในสคริปต์`,
        pitfalls: [
          'จำสลับระหว่างเลข <code>15</code> (ค่า default ของ <code>kill</code>) กับเลข <code>9</code> (ดักไม่ได้) — เช็กด้วย <code>kill -l</code> เสมอจะได้ไม่พลาด',
        ],
      },
      {
        id: 'm2-cd',
        section: 'C & D. Systemd Unit File & Running Service',
        num: '2.4',
        title: 'เขียน /etc/systemd/system/int134-ticker.service, daemon-reload และ enable --now',
        promptEn: '`/etc/systemd/system/int134-ticker.service` describes a service named `int134-ticker`. It has a `Description`. `ExecStart` is an absolute path to your script. The service runs as `sysadmin`, not as `root`. When the process dies, systemd starts it again. The unit can be enabled at boot. `int134-ticker` starts at boot and is running now.',
        promptTh: 'แปล: สร้าง unit file ชื่อ int134-ticker.service มีครบ 3 section ([Unit], [Service], [Install]) กำหนด Description, ExecStart เป็น absolute path, รันในนาม sysadmin, ตายแล้วรีสตาร์ทเอง, เปิดตอนบูตได้ — จากนั้นโหลดเข้า systemd แล้วเปิดให้รันทั้งตอนนี้และตอนบูต',
        why: 'Unit file ของ systemd แบ่งเป็น 3 ส่วนชัดเจนเหมือนแบบฟอร์ม:<br>1. <code>[Unit]</code> = ข้อมูลทั่วไป (<code>Description=</code>)<br>2. <code>[Service]</code> = วิธีรัน (<code>User=</code>, <code>ExecStart=</code> ต้องเป็น path เต็มเพราะ systemd ไม่รู้จัก ~, <code>Restart=always</code>)<br>3. <code>[Install]</code> = ตอนสั่ง <code>enable</code> จะเอา symlink ไปผูกไว้ target ไหน (<code>WantedBy=multi-user.target</code> = โหมดระบบพร้อมใช้งานปกติ)<br>และทุกครั้งที่สร้าง/แก้ไฟล์ unit บนดิสก์ ต้องบอก systemd ให้อ่านใหม่ด้วย <code>sudo systemctl daemon-reload</code> ก่อนเสมอ! ส่วน output ของสคริปต์ที่รันใต้ systemd จะถูกเก็บอัตโนมัติใน <strong>journald</strong> (ดูด้วย <code>journalctl -u</code>)',
        manTip: 'ถ้าลืมชื่อ key ใน unit file ในห้องสอบ: แอบดูไฟล์ตัวอย่างที่มีอยู่ในเครื่องได้ด้วย <code>cat /usr/lib/systemd/system/ssh.service</code> หรือ <code>man systemd.service</code>',
        cmd: `sudo nano /etc/systemd/system/int134-ticker.service
# ใส่เนื้อหานี้:
[Unit]
Description=INT134 Ticker Service

[Service]
User=sysadmin
ExecStart=/srv/ticker/ticker.sh
Restart=always

[Install]
WantedBy=multi-user.target

# โหลด unit เข้า systemd แล้วเช็ก is-active ก่อน start (ไว้ตอบ M2!):
sudo systemctl daemon-reload
systemctl is-active int134-ticker    # ⚠️ จดคำตอบ M2 (inactive)

# เปิดให้รันทั้งตอนบูตและตอนนี้พร้อมกัน:
sudo systemctl enable --now int134-ticker`,
        flags: [
          ['User=sysadmin', 'บังคับไม่ให้ service รันเป็น root'],
          ['ExecStart=/srv/ticker/ticker.sh', 'ต้องเป็น absolute path ห้ามใช้ ~ หรือ relative path'],
          ['Restart=always', 'ถ้าโปรเซสตาย systemd จะปลุกขึ้นมาใหม่ทันที'],
          ['WantedBy=multi-user.target', 'จำเป็นเพื่อให้คำสั่ง systemctl enable ทำงานได้'],
          ['daemon-reload', 'สั่งให้ systemd อ่านไฟล์ .service ใหม่จากดิสก์ (คำตอบ M3!)'],
        ],
        verifyCmd: `systemctl is-enabled int134-ticker
systemctl is-active int134-ticker
systemctl status int134-ticker --no-pager
journalctl -u int134-ticker -n 5 --no-pager`,
        verifyGood: `enabled
active
Main PID: ... (ticker.sh)  และเห็น User เป็น sysadmin
journalctl แสดงบรรทัดเวลาที่ ticker.sh พิมพ์ออกมา`,
        verifyBad: `Failed to enable unit: Unit file has no installation config (ลืม [Install] / WantedBy=)
Active: failed (ExecStart ผิด path หรือสคริปต์ไม่มี #!/bin/bash หรือลืม chmod +x)`,
        pitfalls: [
          'แก้ unit file แล้วลืมรัน <code>sudo systemctl daemon-reload</code>',
          'ลืมส่วน <code>[Install]</code> ทำให้ <code>systemctl enable</code> ไม่ได้',
          'ใส่ <code>User=root</code> หรือลืมใส่ <code>User=sysadmin</code> (default ของ systemd คือ root!)',
        ],
      },
    ],
    questions: [
      { key: 'M1', en: 'You started `ticker.sh` in the background and left the shell that started it. What is its parent process id now?', how: 'ออกแล้วเข้าใหม่ รัน <code>ps -o pid,ppid,cmd -C ticker.sh</code> ดูคอลัมน์ PPID', expected: '<code>1</code>' },
      { key: 'M2', en: 'You had written the unit file and reloaded systemd, and had not started the service. What did `systemctl is-active int134-ticker` print?', how: 'รันหลัง <code>daemon-reload</code> ก่อน <code>start</code>', expected: '<code>inactive</code>' },
      { key: 'M3', en: 'You changed the unit file. Which command did systemd tell you to run?', how: 'ดูคำเตือนสีเหลืองจาก <code>systemctl status</code> หลังแก้ไฟล์ unit', expected: '<code>systemctl daemon-reload</code>' },
      { key: 'M4', en: 'Which signal number does `kill` send when you name no signal?', how: 'เช็ก <code>kill -l</code> (SIGTERM)', expected: '<code>15</code>' },
      { key: 'M5', en: 'Which signal number can a program not catch?', how: 'เช็ก <code>kill -l</code> (SIGKILL)', expected: '<code>9</code>' },
    ],
  },

  {
    id: 'mock3',
    navTitle: '📗 Mock Lab 3',
    navDesc: 'nginx.org · UFW · Unpack · Virtual Hosts (26 เช็ก)',
    heading: 'Mock Lab 3 — Deploy Static Web (ครบทั้ง 26 เช็กของจริง)',
    subtitle: '21 Machine/Network Checks + 5 คำถาม M1–M5 · ครอบคลุมทุกจุดที่มัก FAIL',
    intro: 'Mock 3 คือแกนหลักของระบบเว็บจริง: ติดตั้ง nginx จากผู้ผลิต (nginx.org) แทนตัวเก่าของ Ubuntu, เปิด Firewall เท่าที่จำเป็น, แตกไฟล์และจัดการ permission ระหว่างโฟลเดอร์ซอร์ส (/srv/board) กับโฟลเดอร์เสิร์ฟ (/var/www/board), และเข้าใจกฎการเลือก Server Block ของ nginx',
    setupCmd: `# บน VM ปกติ (นอก practice machine):
mkdir -p ~/int134/lab03mock
cp /home/public/labs/lab03mock/answers.yaml ~/int134/lab03mock/answers.yaml
nano ~/int134/lab03mock/answers.yaml

int134 practice reset lab03mock
int134 practice lab03mock`,
    steps: [
      {
        id: 'm3-a1',
        section: 'A. The web server (nginx.org)',
        num: '3.1',
        title: 'ติดตั้ง nginx เวอร์ชันล่าสุดจาก nginx.org และเปิดใช้งาน (enable --now)',
        promptEn: 'nginx is installed, and it is the vendor\'s build rather than the one Ubuntu ships. The signing key is stored under `/usr/share/keyrings/`. The repository is described in a file of its own under `/etc/apt/sources.list.d/`. nginx starts at boot, and it is running now.',
        promptTh: 'แปล: ติดตั้ง nginx ตัวล่าสุดจากเว็บ nginx.org (ห้ามลงตัวของ Ubuntu!) โดยเก็บ GPG key ไว้ใน /usr/share/keyrings/ และสร้างไฟล์ repo แยกใน /etc/apt/sources.list.d/ แล้วเปิดให้รันตอนบูต + รันตอนนี้',
        why: 'ตัว nginx ที่มากับ Ubuntu repo จะเก่ากว่า (1.24.0), ใช้โครงสร้าง <code>sites-enabled</code>, และ worker รันเป็น <code>www-data</code> — ต่างจากตัวทางการของ <strong>nginx.org</strong> (1.30.x) ที่ใช้โฟลเดอร์ <code>/etc/nginx/conf.d/*.conf</code> และ worker รันเป็น user <strong><code>nginx</code></strong> (เหมือน official Docker image!) และแพ็กเกจของ nginx.org <strong>ไม่ auto-start หลังติดตั้ง</strong> ทำให้ต้องสั่ง <code>enable --now</code> เอง',
        manTip: 'เช็กก่อนลงด้วย <code>apt-cache policy nginx</code> เพื่อดู 2 อย่าง: (1) เวอร์ชัน Ubuntu เดิมไว้ตอบ <strong>M1</strong>, (2) หลังเพิ่ม repo + <code>apt update</code> แล้ว Candidate ต้องเปลี่ยนเป็น <code>nginx.org</code>!',
        cmd: `# 1. เช็กเวอร์ชัน Ubuntu เดิมก่อน (จดเลข 3 หลัก เช่น 1.24.0 ไว้ตอบ M1!)
apt-cache policy nginx

# 2. โหลด GPG signing key -> แปลงเป็น binary (.gpg)
curl -fsSL https://nginx.org/keys/nginx_signing.key \\
  | sudo gpg --dearmor -o /usr/share/keyrings/nginx-archive-keyring.gpg

# 3. เพิ่ม repo ของ nginx.org โดยผูก signed-by กับ key นั้นเท่านั้น
echo "deb [signed-by=/usr/share/keyrings/nginx-archive-keyring.gpg] http://nginx.org/packages/ubuntu $(lsb_release -cs) nginx" \\
  | sudo tee /etc/apt/sources.list.d/nginx.list

# 4. อัปเดตและติดตั้ง
sudo apt update
sudo apt install -y nginx

# ⚠️ หยุดเช็กก่อน start! เพื่อจดคำตอบ M2 และ M3:
nginx -v                   # จดเลข 3 หลัก (M2)
systemctl is-active nginx  # จดคำตอบ M3 (inactive!)

# 5. เปิดให้รันทั้งตอนบูตและตอนนี้
sudo systemctl enable --now nginx`,
        flags: [
          ['gpg --dearmor', 'แปลง key จากข้อความ (ASCII armor) เป็นไฟล์ไบนารีที่ apt ใช้งานได้'],
          ['signed-by=...', 'ล็อกให้ key นี้ใช้รับรองเฉพาะ repo nginx.org เท่านั้น (ปลอดภัยกว่า apt-key แบบเก่า)'],
          ['$(lsb_release -cs)', 'ดึงชื่อรุ่น Ubuntu อัตโนมัติ (Ubuntu 24.04 = noble)'],
          ['enable --now', 'ทั้ง enable (รันตอนบูต) และ start (รันทันที) ในคำสั่งเดียว'],
        ],
        verifyCmd: `dpkg-query -W -f='\${Status} \${Version}\\n' nginx
systemctl is-enabled nginx && systemctl is-active nginx
ps -o user,pid,ppid,cmd -C nginx`,
        verifyGood: `install ok installed 1.30.x-1~noble   (มี ~noble คือตัว nginx.org!)
enabled
active
root  ... nginx: master process
nginx ... nginx: worker process        ← จด user 'nginx' ไว้ตอบ M4!`,
        verifyBad: `1.24.0-2ubuntu7.15  (อันนี้คือของ Ubuntu ไม่ใช่ nginx.org!)
www-data ... worker process (แสดงว่าลงผิดตัว หรือตอบ M4 ผิดเป็น www-data)`,
        pitfalls: [
          'ลืมรัน <code>sudo apt update</code> หลังสร้าง <code>nginx.list</code> → <code>apt install nginx</code> จะไปลงตัว Ubuntu 1.24.0 แทน!',
          'ตอบ <code>M4</code> ว่า <code>www-data</code> เพราะจำจากเว็บอื่น — ตัวของ nginx.org ใช้ user ชื่อ <strong><code>nginx</code></strong> (เช็กจาก <code>ps -o user,pid,ppid,cmd -C nginx</code> เสมอ!)',
        ],
      },
      {
        id: 'm3-b1',
        section: 'B. Reachable from outside (Firewall)',
        num: '3.2',
        title: 'ตั้งค่า Firewall (UFW): เปิดเฉพาะ SSH (22) และ HTTP (80) แล้วเปิดใช้งาน',
        promptEn: 'The firewall is on. It allows ssh, and it allows port 80. Nothing else is opened.',
        promptTh: 'แปล: เปิด firewall (active) โดยอนุญาตแค่ SSH กับพอร์ต 80 ห้ามเปิดพอร์ตอื่นเกินมา',
        why: '<strong>"Listening ≠ Reachable"</strong> — แม้ <code>ss -tln</code> จะบอกว่า nginx เปิดรับที่ <code>0.0.0.0:80</code> และ <code>curl localhost</code> ตอบได้ แต่เครื่องจากภายนอกจะโดน UFW (ซึ่ง default incoming = deny) ทิ้งแพ็กเก็ตเงียบๆ (timed out) จนกว่าเราจะอนุญาต <code>80/tcp</code> และ <strong>กฎเหล็ก:</strong> ต้องอนุญาต SSH (<code>22/tcp</code> หรือ <code>OpenSSH</code>) ก่อนสั่ง <code>ufw enable</code> เสมอ ไม่งั้นตัดการเชื่อมต่อ SSH ตัวเอง!',
        manTip: 'เช็กกฎที่มีอยู่ก่อนเสมอด้วย <code>sudo ufw status verbose</code> ถ้ามีพอร์ตเกินให้ลบด้วย <code>sudo ufw delete allow &lt;port&gt;/tcp</code>',
        cmd: `sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw enable
sudo ufw status verbose`,
        flags: [
          ['ufw allow 22/tcp', 'เปิดพอร์ต SSH ก่อน enable เสมอ'],
          ['ufw allow 80/tcp', 'เปิดพอร์ต HTTP ให้ภายนอกเข้าถึง nginx ได้'],
          ['ufw enable', 'เปิดการทำงานของ firewall (จะถาม y/n ให้ตอบ y)'],
        ],
        verifyCmd: `sudo ufw status verbose
ss -tln | grep -E ':22|:80'`,
        verifyGood: `Status: active
22/tcp    ALLOW IN    Anywhere
80/tcp    ALLOW IN    Anywhere
(ไม่มีพอร์ตอื่นเกินมา!)`,
        verifyBad: `Status: inactive  (ยังไม่ได้เปิด ufw enable)
มี 8080/tcp หรือ 3306/tcp เกินมา → FAIL ข้อ "nothing else is opened"`,
        pitfalls: [
          'ลืมรัน <code>sudo ufw enable</code> (เพิ่ม rule แล้วแต่ firewall ยังเป็น inactive)',
          'เปิดพอร์ตเกินกว่าที่โจทย์สั่ง',
        ],
      },
      {
        id: 'm3-c1',
        section: 'C. The application on disk (Unpack & Publish)',
        num: '3.3',
        title: 'Unpack แอปลง /srv/board (1 ชั้น!) → Copy ไป /var/www/board (ห้าม group เขียน) → ทำ config.js',
        promptEn: 'The application is unpacked at `/srv/board`. One directory level, not two. It belongs to you rather than to `root`, owner and group both. Anyone in your group can write wherever you can. `/var/www/board` holds the site, and it is a copy. Nothing you deployed into it is group-writable. `/var/www/board/config.js` names you... carries your 11-digit student number, and the web server can read it.',
        promptTh: 'แปล: แตกไฟล์ลง /srv/board แค่ 1 ชั้น (ห้ามซ้อน /srv/board/noticeboard/), เป็นของคุณทั้ง owner/group และ group เขียนได้ทุกจุดที่ owner เขียนได้ → จากนั้น Copy (ห้าม symlink) ไป /var/www/board โดยห้ามมีไฟล์/โฟลเดอร์ใดที่ group เขียนได้ → สร้าง config.js จากไฟล์ตัวอย่าง ใส่รหัส 11 หลัก และให้ nginx อ่านได้',
        why: 'จุดนี้คือ <strong>จุดที่คน FAIL เยอะที่สุดใน Mock 3</strong> มีหลักคิด 4 ข้อ:<br>1. <strong>สร้างโฟลเดอร์ก่อนแล้วแตกไฟล์โดยไม่ใช้ <code>sudo</code></strong> เพื่อให้ไฟล์ทั้งหมดเป็นของเรา ไม่ใช่ของ root<br>2. <strong><code>--strip-components=1</code></strong> เพราะข้างใน <code>.tar.gz</code> มักครอบด้วยโฟลเดอร์ <code>noticeboard/</code> 1 ชั้น ถ้าไม่ตัดออกจะได้ <code>/srv/board/noticeboard/index.html</code> (ซ้อน 2 ชั้น!)<br>3. <strong><code>find /srv/board -perm -u+w -exec chmod g+w {} +</code></strong> เพราะ <code>tar</code> คืนค่า permission เดิมจากไฟล์ archive (มักเป็น 644/755 ซึ่ง group เขียนไม่ได้!) คำสั่งนี้จะเปิด <code>g+w</code> เฉพาะไฟล์ที่ owner เขียนได้เท่านั้น<br>4. <strong>แยก <code>/srv/board</code> (พื้นที่ทำงานของทีม: group เขียนได้) ออกจาก <code>/var/www/board</code> (พื้นที่เสิร์ฟจริง: ถอดสิทธิ์เขียน group ด้วย <code>chmod -R g-w</code>)</strong> เพื่อความปลอดภัย',
        manTip: 'ถ้าลืม flag ของ tar: <code>tar --help | grep strip-components</code> และเช็กโครงสร้างข้างใน archive ก่อนแตกได้ด้วย <code>tar -tzf /home/public/labs/lab03mock/noticeboard.tar.gz | head</code>',
        cmd: `# 1. สร้าง /srv/board ด้วย owner/group เป็นเรา + setgid (2775)
sudo install -d -o sysadmin -g sysadmin -m 2775 /srv/board

# 2. แตกไฟล์โดยไม่ใช้ sudo และตัดชั้นบนสุดออก 1 ชั้น!
tar -xzf /home/public/labs/lab03mock/noticeboard.tar.gz -C /srv/board --strip-components=1

# 3. ให้ group เขียนได้ทุกจุดที่ owner เขียนได้
find /srv/board -perm -u+w -exec chmod g+w {} +

# 4. Copy ไปที่ /var/www/board (สังเกต '/.' ท้าย /srv/board/. เพื่อ copy เนื้อหาข้างใน!)
sudo mkdir -p /var/www/board
sudo cp -r /srv/board/. /var/www/board/
sudo chmod -R g-w /var/www/board

# 5. สร้าง config.js จากไฟล์ตัวอย่าง ใส่รหัส 11 หลัก แล้วเช็กว่าอ่านได้
sudo cp /var/www/board/config.js.example /var/www/board/config.js
sudo nano /var/www/board/config.js   # แก้ใส่รหัสนักศึกษา 11 หลักของคุณ
sudo chmod 644 /var/www/board/config.js`,
        flags: [
          ['-C /srv/board', 'สั่งให้ tar แตกไฟล์ลงไปในโฟลเดอร์ /srv/board'],
          ['--strip-components=1', 'ตัดชื่อโฟลเดอร์ชั้นแรกสุดใน archive ทิ้ง (ไม่ให้ซ้อน 2 ชั้น!)'],
          ['find ... -perm -u+w -exec chmod g+w {} +', 'หาทุกไฟล์/โฟลเดอร์ที่ owner มีสิทธิ์ w แล้วเพิ่ม g+w ให้'],
          ['cp -r /srv/board/. /var/www/board/', 'copy ข้างใน /srv/board ไปลง /var/www/board ตรงๆ (ไม่ให้ซ้อนเป็น /var/www/board/board/)'],
          ['chmod -R g-w /var/www/board', 'ถอดสิทธิ์เขียนของ group ทั้งหมดในโฟลเดอร์ที่เสิร์ฟจริง'],
        ],
        verifyCmd: `ls -la /srv/board
ls -la /var/www/board
find /var/www/board -perm /g+w   # ต้องว่างเปล่า!
cat /var/www/board/config.js`,
        verifyGood: `/srv/board มี index.html, style.css, data/ อยู่ชั้นแรกเลย ทุกตัวเป็น sysadmin:sysadmin และมี g+w (rw-/rws)
/var/www/board มี index.html อยู่ชั้นแรกเลย และ find -perm /g+w ไม่มีอะไรโผล่ออกมา!
config.js มีรหัส 11 หลัก และสิทธิ์ -rw-r--r-- (644)`,
        verifyBad: `ls /var/www/board เห็นโฟลเดอร์ noticeboard/ หรือ board/ แทน index.html → FAIL ทั้ง /srv/board, /var/www/board และหน้าเว็บ 403/404!`,
        pitfalls: [
          'ลืม <code>--strip-components=1</code> → ทำให้ <code>index.html</code> ไปอยู่ลึก 2 ชั้น nginx หาไม่เจอและ FAIL รวดเดียว 4–5 ข้อ!',
          'รัน <code>sudo cp -r /srv/board /var/www/board</code> ทั้งที่ <code>/var/www/board</code> มีอยู่แล้ว → จะได้ <code>/var/www/board/board/index.html</code> ซ้อนอีกชั้น! ต้องใช้ <code>/srv/board/.</code>',
          'ลืม <code>find /srv/board -perm -u+w -exec chmod g+w {} +</code> → ไฟล์ข้างในหลังแตกยังคงเป็น 644 (group เขียนไม่ได้)',
        ],
      },
      {
        id: 'm3-d1',
        section: 'D. Which block answers (Nginx Virtual Hosts)',
        num: '3.4',
        title: 'เขียน board.conf (default_server), status.conf, ปิด default.conf ด้วยการ rename, แล้ว nginx -t + reload',
        promptEn: '`/etc/nginx/conf.d/board.conf` serves the site... keeps its own logs: `board.access.log` and `board.error.log` directly under `/var/log/nginx/`. Your block answers to `board.int134.local`, to the machine\'s own name, and to any name nobody has claimed (do not depend on file order). A second site answers to `status.int134.local` and to that name only, from `/var/www/status`. The block that came with the package is out of service, and still on the machine.',
        promptTh: 'แปล: (1) เขียน board.conf เสิร์ฟ /var/www/board, แยก log ใน /var/log/nginx/board.*.log, ตอบชื่อ board.int134.local + ชื่อเครื่อง + ชื่ออื่นๆ ที่ไม่มีใครจองด้วย keyword default_server, (2) ทำเว็บที่สอง status.int134.local เสิร์ฟจาก /var/www/status, (3) ปิด default.conf ด้วยการเปลี่ยนชื่อ (ห้ามลบ!)',
        why: '<strong>กฎการเลือก Server Block ของ Nginx (จำให้แม่น!):</strong><br>1. Nginx อ่านทุกไฟล์ที่ลงท้ายด้วย <code>.conf</code> ใน <code>/etc/nginx/conf.d/</code><br>2. เมื่อมีคำขอเข้ามา Nginx จะเทียบ header <code>Host:</code> กับ <code>server_name</code> ของทุก block ก่อน → ถ้าตรงชื่อไหน (เช่น <code>status.int134.local</code>) ไป block นั้นทันที!<br>3. ถ้าไม่มี block ไหนตรงชื่อเลย Nginx จะส่งไปที่ block ที่มี <strong><code>listen 80 default_server;</code></strong> (ซึ่งดีกว่าการพึ่งลำดับชื่อไฟล์ และ 1 พอร์ตมี <code>default_server</code> ได้แค่ 1 block เท่านั้น!)<br>4. การเปลี่ยนชื่อ <code>default.conf</code> เป็น <code>default.conf.disabled</code> ทำให้ไม่ลงท้ายด้วย <code>.conf</code> nginx จึงเลิกโหลด แต่ไฟล์ยังอยู่บนเครื่องตามโจทย์',
        manTip: 'ทุกครั้งที่แก้ไฟล์ nginx ต้องรัน <strong><code>sudo nginx -t</code></strong> ก่อนเสมอ ถ้ารัน <code>reload</code> ตอนไฟล์พัง nginx จะไม่ล่มแต่ใช้ config เก่า แต่ถ้าเผลอ <code>restart</code> ตอนไฟล์พังเว็บจะล่มทันที!',
        cmd: `# 1. ปิด default.conf โดยไม่ลบ
sudo mv /etc/nginx/conf.d/default.conf /etc/nginx/conf.d/default.conf.disabled

# 2. เขียน /etc/nginx/conf.d/board.conf
sudo nano /etc/nginx/conf.d/board.conf
# เนื้อหา:
server {
    listen 80 default_server;
    server_name board.int134.local;

    root /var/www/board;
    index index.html;

    access_log /var/log/nginx/board.access.log;
    error_log  /var/log/nginx/board.error.log;
}

# 3. สร้างหน้าเว็บที่สอง /var/www/status และ /etc/nginx/conf.d/status.conf
sudo mkdir -p /var/www/status
echo '<h1>Machine is UP</h1>' | sudo tee /var/www/status/index.html
sudo nano /etc/nginx/conf.d/status.conf
# เนื้อหา (ห้ามใส่ default_server ที่นี่!):
server {
    listen 80;
    server_name status.int134.local;

    root /var/www/status;
    index index.html;
}

# 4. เช็ก syntax และ reload
sudo nginx -t
sudo systemctl reload nginx`,
        flags: [
          ['listen 80 default_server;', 'ทำให้ block นี้รับทุก Host ที่ไม่มีใครจอง (รวมชื่อเครื่อง lvmXXXXX และชื่อสุ่มๆ) โดยไม่อิงลำดับชื่อไฟล์'],
          ['access_log / error_log', 'ต้องวางตรงๆ ใต้ /var/log/nginx/ และลงท้าย .log เพื่อให้ logrotate ทำงานได้'],
          ['mv default.conf default.conf.disabled', 'เอาออกจากบริการโดยไม่ลบไฟล์'],
          ['sudo nginx -t', 'ทดสอบ syntax ก่อน apply (ทดลองลบ ; 1 ตัวแล้วรันคำสั่งนี้เพื่อดูคำใน [ ] สำหรับ M5 แล้วใส่ ; คืน!)'],
        ],
        verifyCmd: `# เทสต์จากข้างใน practice machine ทั้ง 3 เคส:
curl -s -H 'Host: board.int134.local' http://localhost/ | head -n 5
curl -s -H 'Host: nobody.claims.this' http://localhost/ | head -n 5
curl -s -H 'Host: status.int134.local' http://localhost/

# เทสต์จาก VM นอก practice machine (หลัง exit):
curl -I http://127.0.0.1:10080/`,
        verifyGood: `board.int134.local และ nobody.claims.this → ได้หน้า Noticeboard (HTTP 200)
status.int134.local → ได้หน้า Machine is UP (HTTP 200)
http://127.0.0.1:10080/ → HTTP/1.1 200 OK`,
        verifyBad: `ได้ "Welcome to nginx!" (ลืมปิด default.conf หรือลืม reload nginx)
ได้ 403 Forbidden / 404 Not Found (ไม่มี /var/www/board/index.html อยู่ชั้นแรก!)
curl --connect-timeout 5 ค้าง/timed out (ติด UFW firewall!)`,
        pitfalls: [
          'แก้ config เสร็จแล้ว<strong>ลืมรัน <code>sudo systemctl reload nginx</code></strong>',
          'ใส่ <code>default_server</code> ไว้ 2 ไฟล์พร้อมกัน → <code>nginx -t</code> จะ error ทันที',
          'ทดลองลบ <code>;</code> เพื่อหาคำตอบ M5 แล้วลืมใส่ <code>;</code> กลับคืน!',
        ],
      },
    ],
    questions: [
      { key: 'M1', en: 'Before you added the vendor\'s repository, which version of nginx did Ubuntu\'s own repositories offer? (version number only)', how: 'รัน <code>apt-cache policy nginx</code> ก่อนเพิ่ม repo แล้วเอาเฉพาะเลข 3 หลัก (ไม่เอา <code>-2ubuntu...</code>)', expected: 'เช่น <code>1.24.0</code>' },
      { key: 'M2', en: 'Which version of nginx is installed now? (version number only)', how: 'รัน <code>nginx -v</code> เอาเฉพาะเลข 3 หลัก', expected: 'เช่น <code>1.30.4</code> (ดูจากเครื่องจริงของคุณ)' },
      { key: 'M3', en: 'Straight after installing nginx, before you started anything, what did `systemctl is-active nginx` print?', how: 'รันทันทีหลัง <code>apt install nginx</code> ก่อนสั่ง start', expected: '<code>inactive</code>' },
      { key: 'M4', en: 'Which user do the worker processes run as?', how: 'รัน <code>ps -o user,pid,ppid,cmd -C nginx</code> ดูคอลัมน์ USER ของบรรทัด worker process', expected: '<code>nginx</code> (ไม่ใช่ www-data!)' },
      { key: 'M5', en: 'Remove one semicolon from your server block and test the configuration. Which word does nginx print in square brackets?', how: 'ลบ <code>;</code> 1 ตัว → <code>sudo nginx -t</code> → ดูคำใน <code>[...]</code> → ใส่ <code>;</code> คืน + <code>nginx -t</code>', expected: '<code>emerg</code> (ไม่ต้องใส่เครื่องหมาย [ ])' },
    ],
  },

  {
    id: 'core',
    navTitle: '🔥 ชุดเน้นพิเศษจากอาจารย์',
    navDesc: 'Unpack · Nginx.org · MySQL 8 · Node v24 · UFW',
    heading: 'ชุดเน้นพิเศษ: 5 ทักษะหลักที่อาจารย์ย้ำก่อนสอบจริง',
    subtitle: 'เจาะลึกที่มา + วิธีเช็กผลของ Unpack, Nginx ล่าสุด, MySQL 8, Node.js v24+ และ Firewall',
    intro: 'อาจารย์แนะนำพิเศษให้ฝึก 5 เรื่องนี้ให้คล่องมือ: (1) Unpack & Permissions, (2) Nginx เวอร์ชันล่าสุดจาก nginx.org, (3) MySQL 8, (4) Node.js v24 หรือใหม่กว่า, และ (5) การตั้งค่า Firewall — หน้านี้สรุปเหตุผลทุกบรรทัดและวิธีตรวจเช็กด้วยตัวเองครบทั้ง 5 เรื่องครับ',
    setupCmd: `# สามารถฝึกทั้ง 5 เรื่องนี้ในเครื่อง practice machine เปล่าได้เลย เช่น:
int134 practice reset lab03mock
int134 practice lab03mock`,
    steps: [
      {
        id: 'core-1',
        section: '1. Unpack & Permissions',
        num: 'C1',
        title: 'สูตรมาตรฐาน 3 บรรทัด: แตกไฟล์ .tar.gz แบบไม่ซ้อนชั้นและสิทธิ์ไม่พัง',
        promptEn: 'Unpack archive into `/srv/<app>` (one directory level, not two), owned by you, group `sysadmin`, group-writable wherever owner can write. Publish a copy to `/var/www/<app>` that is NOT group-writable.',
        promptTh: 'แปล: แตกไฟล์ลง /srv/<app> แค่ 1 ชั้น เจ้าของเป็นเรา กลุ่ม sysadmin เขียนได้ทุกจุดที่เจ้าของเขียนได้ และถ้าเอาไปเสิร์ฟใน /var/www/<app> ต้อง copy ไปและห้าม group เขียนได้',
        why: 'จำภาพเปรียบเทียบ 2 โฟลเดอร์นี้ไว้ให้ขึ้นใจ:<br>• <strong><code>/srv/&lt;app&gt;</code> (Source / พื้นที่ทำงาน):</strong> โฟลเดอร์แม่เป็น <code>2775</code> (setgid + group-write) → แตกไฟล์แบบ <strong>ไม่ใช้ sudo</strong> พร้อม <code>--strip-components=1</code> → เติม <code>g+w</code> ด้วย <code>find -perm -u+w</code><br>• <strong><code>/var/www/&lt;app&gt;</code> (Published / พื้นที่เสิร์ฟเว็บ):</strong> เป็นสำเนาแยก (<code>cp -r /srv/&lt;app&gt;/. /var/www/&lt;app&gt;/</code>) → ถอดสิทธิ์เขียนของ group ด้วย <code>chmod -R g-w</code> เพื่อให้เว็บเซิร์ฟเวอร์อ่านได้อย่างเดียว',
        manTip: 'เช็กข้างในไฟล์ tar ก่อนแตกทุกครั้งด้วย <code>tar -tzf &lt;file.tar.gz&gt; | head -n 5</code> — ถ้าเห็นขึ้นต้นด้วยชื่อโฟลเดอร์ (เช่น <code>app/index.html</code>) แปลว่าต้องใส่ <code>--strip-components=1</code> แน่นอน!',
        cmd: `# ฝั่ง Source (/srv/<app>):
sudo install -d -o sysadmin -g sysadmin -m 2775 /srv/myapp
tar -xzf /path/to/archive.tar.gz -C /srv/myapp --strip-components=1
find /srv/myapp -perm -u+w -exec chmod g+w {} +

# ฝั่งเสิร์ฟเว็บ (/var/www/<app>) ถ้าเป็น static web:
sudo mkdir -p /var/www/myapp
sudo cp -r /srv/myapp/. /var/www/myapp/
sudo chmod -R g-w /var/www/myapp`,
        flags: [
          ['tar -tzf <file>', '(-t = list) ส่องดูไฟล์ข้างใน archive ก่อนแตกจริง'],
          ['tar -xzf <file> -C <dir> --strip-components=1', 'แตก gzip archive ลง <dir> โดยตัดโฟลเดอร์ชั้นบนสุดออก 1 ชั้น'],
          ['find <dir> -perm -u+w -exec chmod g+w {} +', 'ปลอดภัยกว่า chmod -R g+w เพราะไม่ไปเปิดเขียนให้ไฟล์ read-only (เช่น git objects)'],
        ],
        verifyCmd: `ls -la /srv/myapp
find /srv/myapp -not -user sysadmin      # ต้องว่าง! (ไม่มีไฟล์ของ root ปน)
find /var/www/myapp -perm /g+w          # ต้องว่าง! (ไม่มีไฟล์ที่ group เขียนได้)`,
        verifyGood: `คำสั่ง find ทั้ง 2 บรรทัดว่างเปล่า (ไม่มีไฟล์ผิดสิทธิ์) และ index.html / package.json อยู่ชั้นแรกเลย`,
        verifyBad: `มีไฟล์ของ root โผล่ใน /srv/myapp (เผลอใช้ sudo tar!)
หรือไฟล์ไปซ้อนอยู่ใน /srv/myapp/myapp/... (ลืม --strip-components=1)`,
        pitfalls: [
          'เผลอใส่ <code>sudo</code> หน้า <code>tar</code> ทำให้ไฟล์ข้างในเป็นของ <code>root</code> ทั้งหมด',
          'ลืม <code>/.</code> ตอน <code>cp -r /srv/myapp/. /var/www/myapp/</code> ทำให้ได้โฟลเดอร์ซ้อน <code>/var/www/myapp/myapp/</code>',
        ],
      },
      {
        id: 'core-2',
        section: '2. Nginx เวอร์ชันล่าสุดจาก nginx.org',
        num: 'C2',
        title: 'ลง Nginx จาก nginx.org (3 ขั้นตอนมาตรฐาน Vendor Repo) + เช็กความถูกต้อง',
        promptEn: 'Install the latest nginx from nginx.org (not Ubuntu\'s repository), enable and start it, verify worker user and configuration syntax.',
        promptTh: 'แปล: เพิ่ม GPG key + ไฟล์ repo ของ nginx.org แล้วอัปเดตและติดตั้ง nginx, เปิดใช้งานทั้งตอนบูตและตอนนี้, และเช็กว่าได้ build จาก nginx.org จริง',
        why: 'แพทเทิร์นการลงซอฟต์แวร์จากผู้ผลิต (Vendor APT Repo) บน Ubuntu 24.04 มีแค่ <strong>3 สเต็ปเดิมเสมอ</strong> (ใช้เหมือนกันเป๊ะทั้ง <code>nginx.org</code> และ <code>NodeSource</code>!):<br>1. โหลด GPG key แล้วแปลงด้วย <code>gpg --dearmor -o /usr/share/keyrings/&lt;name&gt;.gpg</code><br>2. สร้างไฟล์ <code>/etc/apt/sources.list.d/&lt;name&gt;.list</code> ที่มี <code>[signed-by=/usr/share/keyrings/&lt;name&gt;.gpg]</code><br>3. รัน <code>sudo apt update && sudo apt install -y &lt;pkg&gt;</code>',
        manTip: 'เช็กที่มาของแพ็กเกจก่อนและหลังลงด้วย <code>apt-cache policy nginx</code> และดูเลขเวอร์ชันด้วย <code>nginx -v</code>',
        cmd: `curl -fsSL https://nginx.org/keys/nginx_signing.key \\
  | sudo gpg --dearmor -o /usr/share/keyrings/nginx-archive-keyring.gpg

echo "deb [signed-by=/usr/share/keyrings/nginx-archive-keyring.gpg] http://nginx.org/packages/ubuntu $(lsb_release -cs) nginx" \\
  | sudo tee /etc/apt/sources.list.d/nginx.list

sudo apt update
sudo apt install -y nginx
sudo systemctl enable --now nginx`,
        flags: [
          ['curl -fsSL', '-f = fail on HTTP error, -sS = เงียบแต่โชว์ error, -L = ตาม redirect'],
          ['http://nginx.org/packages/ubuntu noble nginx', 'repo official สำหรับ Ubuntu 24.04 (noble)'],
        ],
        verifyCmd: `nginx -v
apt-cache policy nginx
systemctl is-enabled nginx && systemctl is-active nginx
sudo nginx -t`,
        verifyGood: `nginx version: nginx/1.30.x (หรือใหม่กว่า)
Installed: 1.30.x-1~noble (จาก nginx.org)
enabled / active
configuration file /etc/nginx/nginx.conf test is successful`,
        verifyBad: `Installed: 1.24.0-2ubuntu... (ยังเป็นตัว Ubuntu — เช็กว่าสร้าง nginx.list ถูกและรัน apt update แล้วหรือยัง)`,
        pitfalls: [
          'ลืม <code>sudo apt update</code> ก่อน <code>apt install nginx</code>',
          'ลืม <code>sudo systemctl enable --now nginx</code> (ตัว nginx.org ไม่ auto-start หลังลง)',
        ],
      },
      {
        id: 'core-3',
        section: '3. MySQL 8 (DBMS)',
        num: 'C3',
        title: 'ติดตั้ง MySQL 8, เช็ก Bind Address (127.0.0.1), สร้าง DB และ User แบบ RANDOM PASSWORD',
        promptEn: 'MySQL 8 is installed, starts at boot, and is running now. It answers on this machine only (not on the network). Create a database with `utf8mb4` and a dedicated user `@localhost` with a server-generated `RANDOM PASSWORD`, granted privileges only on that database.',
        promptTh: 'แปล: ลง MySQL 8 (เปิดทั้ง enabled/active), เช็กว่าฟังแค่ 127.0.0.1:3306 (ไม่เปิดออกเน็ต!), สร้างฐานข้อมูล utf8mb4, สร้าง user เฉพาะ @localhost ที่ให้ MySQL สุ่มรหัสผ่านให้เอง และให้สิทธิ์เฉพาะฐานข้อมูลนั้นเท่านั้น',
        why: 'หลักความปลอดภัยของ Database ใน INT134 มี 3 ข้อ:<br>1. <strong>ไม่เปิด DB ออกเน็ต:</strong> บน Ubuntu 24.04 ตัว <code>mysql-server</code> ผูกอยู่ที่ <code>127.0.0.1:3306</code> เท่านั้น ดังนั้นแอปที่รันบนเครื่องเดียวกันต่อได้ทันที <strong>โดยไม่ต้อง (และห้าม!) เปิดพอร์ต 3306 ใน UFW</strong><br>2. <strong>ไม่ใช้ root กับแอป:</strong> บัญชี <code>root</code> ผูกกับ OS user (เข้าผ่าน <code>sudo mysql</code> ได้เลยไม่ต้องใส่รหัส) แต่แอปต้องใช้บัญชีของตัวเองที่มีสิทธิ์แค่ <code>dbname.*</code> เท่านั้น (ถ้าแอปโดนแฮ็ก จะแตะ DB ก้อนอื่นไม่ได้)<br>3. <strong>ใช้ <code>IDENTIFIED BY RANDOM PASSWORD</code>:</strong> เซิร์ฟเวอร์จะสุ่มรหัสยาว 20 ตัวและแสดงบนจอ <strong>ครั้งเดียวเท่านั้น!</strong> ต้องเก็บใส่ไฟล์ <code>.env</code> (สิทธิ์ <code>600</code>) ทันที',
        manTip: 'เช็กพอร์ตด้วย <code>ss -tln | grep 3306</code> และเช็กสิทธิ์ของ user ด้วย <code>sudo mysql -e "SHOW GRANTS FOR \'board\'@\'localhost\';"</code>',
        cmd: `# 1. ติดตั้ง MySQL 8 (อยู่ใน repo หลักของ Ubuntu 24.04 อยู่แล้ว)
sudo apt update
sudo apt install -y mysql-server

# 2. เช็กว่าเปิดอยู่และ bind เฉพาะเครื่องตัวเอง
systemctl is-enabled mysql && systemctl is-active mysql
ss -tln | grep 3306

# 3. สร้าง Database + User (สุ่มรหัสผ่าน) + Grant เฉพาะ DB นั้น
# ⚠️ จดรหัสผ่านที่โชว์ออกมาทันที (มันโชว์ครั้งเดียว!)
sudo mysql -e "CREATE DATABASE board CHARACTER SET utf8mb4;"
sudo mysql -e "CREATE USER 'board'@'localhost' IDENTIFIED BY RANDOM PASSWORD;"
sudo mysql -e "GRANT ALL PRIVILEGES ON board.* TO 'board'@'localhost';"`,
        flags: [
          ['mysql-server', 'ชื่อแพ็กเกจ MySQL 8 บน Ubuntu 24.04 (ชื่อ service คือ mysql)'],
          ['CHARACTER SET utf8mb4', 'รองรับทุกตัวอักษรรวมภาษาไทยและ Emoji'],
          ['IDENTIFIED BY RANDOM PASSWORD', 'ให้ MySQL สุ่มรหัสผ่านที่ปลอดภัยให้เอง (โชว์ครั้งเดียว!)'],
          ['ON board.*', 'จำกัดสิทธิ์เฉพาะทุกตารางใน database board เท่านั้น (ห้ามใช้ *.*)'],
        ],
        verifyCmd: `sudo mysql -e "SELECT VERSION();"
sudo mysql -e "SHOW GRANTS FOR 'board'@'localhost';"
# ทดสอบล็อกอินด้วยบัญชี board จริงๆ (ใส่รหัสที่จดไว้ตอนถาม password):
mysql -u board -p -e "SHOW DATABASES;"`,
        verifyGood: `VERSION() = 8.0.xx-0ubuntu0.24.04.x
ss -tln แสดง 127.0.0.1:3306 (ไม่ใช่ 0.0.0.0:3306)
ล็อกอินเป็น board แล้ว SHOW DATABASES เห็นแค่ information_schema, performance_schema, board (ไม่เห็น mysql!)`,
        verifyBad: `0.0.0.0:3306 (อันตราย เปิดออกเน็ต!)
เห็น database 'mysql' ตอนล็อกอินเป็น board (แปลว่าเผลอ GRANT ON *.*!)`,
        pitfalls: [
          'ลืมจดรหัสจาก <code>IDENTIFIED BY RANDOM PASSWORD</code> แล้วปิดหน้าจอไป — ดูย้อนหลังไม่ได้ ต้องสั่ง <code>ALTER USER ... IDENTIFIED BY RANDOM PASSWORD;</code> ใหม่',
          'เผลอไปเปิด <code>ufw allow 3306/tcp</code> ทั้งที่แอปอยู่เครื่องเดียวกัน (ห้ามเปิด!)',
          'ใส่รหัสผ่านติดกับ flag <code>mysql -pMyPassword</code> (ไม่ปลอดภัยเพราะคนอื่นเห็นใน <code>ps</code> และติดใน history) — ให้ใช้ <code>mysql -u board -p</code> แล้วพิมพ์ตอนมันถาม หรือส่งผ่าน <code>MYSQL_PWD="..." mysql -u board</code>',
        ],
      },
      {
        id: 'core-4',
        section: '4. Node.js (v24 or newer)',
        num: 'C4',
        title: 'ติดตั้ง Node.js v24 จาก NodeSource + ลง Dependency ด้วย npm ci + ล็อกสิทธิ์ .env (600)',
        promptEn: 'Node.js 24 (or newer) is installed. Ubuntu\'s own repositories do not offer it. Dependencies are installed from the versions recorded with the application. `.env` belongs to you and nobody else on the machine can read it.',
        promptTh: 'แปล: ลง Node.js เวอร์ชัน 24 ขึ้นไป (ตัว Ubuntu เก่ามาก เป็น v18!), ลง dependencies ตามไฟล์ lockfile เป๊ะๆ, และตั้งสิทธิ์ไฟล์ .env ไม่ให้คนอื่นบนเครื่องอ่านได้',
        why: 'ตัว <code>nodejs</code> ใน repo ของ Ubuntu 24.04 คือ <strong>v18</strong> ซึ่งหมดอายุการอัปเดตความปลอดภัยแล้ว เราจึงใช้ <strong>สูตร 3 ขั้นตอน Vendor Repo เดียวกับ nginx.org</strong> เปลี่ยนแค่ URL เป็น <strong>NodeSource (<code>node_24.x</code>)</strong><br>และเวลา Deploy จริง:<br>• ใช้ <strong><code>npm ci</code></strong> (Clean Install) เพราะมันติดตั้งตามเวอร์ชันใน <code>package-lock.json</code> เป๊ะๆ ไม่แอบอัปเกรดแพ็กเกจเองเหมือน <code>npm install</code> (และถ้าไม่มี <code>package-lock.json</code> มันจะ error เตือนทันที)<br>• ไฟล์ <code>.env</code> มีรหัสผ่าน Database จึงต้องตั้ง <strong><code>chmod 600 .env</code></strong> (<code>-rw-------</code> เจ้าของอ่านเขียนได้คนเดียว)',
        manTip: 'จำโครงสร้าง 3 บรรทัดของ NodeSource เทียบกับ nginx.org: ต่างกันแค่ URL key, ชื่อไฟล์ keyring (<code>nodesource.gpg</code>), และบรรทัด repo (<code>https://deb.nodesource.com/node_24.x nodistro main</code>)',
        cmd: `# 1. โหลด GPG key ของ NodeSource
curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key \\
  | sudo gpg --dearmor -o /usr/share/keyrings/nodesource.gpg

# 2. เพิ่ม repo Node.js v24
echo "deb [signed-by=/usr/share/keyrings/nodesource.gpg] https://deb.nodesource.com/node_24.x nodistro main" \\
  | sudo tee /etc/apt/sources.list.d/nodesource.list

# 3. อัปเดตและติดตั้ง
sudo apt update
sudo apt install -y nodejs

# 4. (กรณี deploy backend) ลง package ด้วย npm ci และล็อกสิทธิ์ .env:
# cd /srv/<app>/backend
# npm ci
# cp .env.example .env && chmod 600 .env`,
        flags: [
          ['node_24.x nodistro main', 'ช่องทางของ NodeSource สำหรับ Node.js v24 (ใช้ nodistro แทน noble)'],
          ['npm ci', 'ติดตั้ง dependencies ตรงตาม package-lock.json เป๊ะๆ (มาตรฐาน production)'],
          ['chmod 600 .env', '(-rw-------) ป้องกันไม่ให้ user อื่นบนเครื่องมาแอบอ่านรหัสผ่าน DB'],
        ],
        verifyCmd: `node -v
npm -v
apt-cache policy nodejs`,
        verifyGood: `v24.x.x  (ต้องขึ้นต้นด้วย v24 หรือสูงกว่า!)
11.x.x
Installed: 24.x.x-1nodesource1`,
        verifyBad: `v18.19.1  (ลงจาก Ubuntu repo โดยลืมเพิ่ม NodeSource หรือลืม apt update!)`,
        pitfalls: [
          'ใช้ <code>npm install</code> แทน <code>npm ci</code> (อาจแก้ <code>package-lock.json</code> หรือได้เวอร์ชันไม่ตรงที่ทดสอบไว้)',
          'ลืม <code>chmod 600 .env</code> ทำให้สิทธิ์เป็น <code>644</code> ซึ่งทุกคนบนเครื่องอ่านรหัสผ่าน DB ได้!',
          'ใส่ <code>noble</code> แทน <code>nodistro</code> ในบรรทัด repo ของ NodeSource (NodeSource ใช้คำว่า <code>nodistro main</code>)',
        ],
      },
      {
        id: 'core-5',
        section: '5. Firewall (UFW)',
        num: 'C5',
        title: 'สูตรควบคุม Firewall (UFW) อย่างปลอดภัย + วิธีแยกแยะอาการเชื่อมต่อไม่ได้',
        promptEn: 'The firewall is on. It allows ssh and the required application port(s). Nothing else is opened.',
        promptTh: 'แปล: เปิด UFW โดยอนุญาตเฉพาะ SSH และพอร์ตของบริการที่โจทย์สั่งให้เข้าจากภายนอกได้เท่านั้น (ไม่เปิดพอร์ตเกิน และไม่เปิดพอร์ต DB)',
        why: 'เวลาเทสต์เว็บ/API จากภายนอกไม่ได้ อย่าเพิ่งเดา! ให้ดู <strong>อาการของ error</strong> เพื่อชี้ตัวคนร้ายใน 10 วินาที:<br>• <strong><code>Connection refused</code></strong> → แพ็กเก็ตทะลุ Firewall เข้ามาถึงเครื่องแล้ว แต่ <strong>ไม่มี Service รัน/listen อยู่บนพอร์ตนั้น</strong> (ไปเช็ก <code>systemctl status</code> กับ <code>ss -tln</code>)<br>• <strong><code>Connection timed out</code> (ค้างเงียบๆ)</strong> → แพ็กเก็ตโดน <strong>UFW Firewall ทิ้งกลางทาง</strong> (ไปเช็ก <code>sudo ufw status verbose</code>)<br>• <strong><code>403 Forbidden / 404 Not Found / หน้าผิด</code></strong> → Service และ Firewall ผ่านหมดแล้ว แต่ <strong>Nginx config หรือไฟล์ใน root ผิด</strong> (ไปเช็ก <code>/etc/nginx/conf.d/</code> และ <code>ls -la /var/www/...</code>)',
        manTip: 'เช็กคำสั่ง UFW ได้เสมอด้วย <code>sudo ufw --help</code> หรือ <code>man ufw</code>',
        cmd: `# 1. ดูสถานะและกฎที่มีอยู่ก่อนเสมอ
sudo ufw status verbose

# 2. อนุญาต SSH ก่อนเป็นอันดับแรก! (ห้ามลืมก่อน enable!)
sudo ufw allow 22/tcp

# 3. อนุญาตเฉพาะพอร์ตที่โจทย์ต้องการ (เช่น 80 สำหรับเว็บ)
sudo ufw allow 80/tcp

# 4. เปิดใช้งาน Firewall
sudo ufw enable

# (กรณีต้องการลบพอร์ตที่เปิดเกินหรือต้องปิดทีหลัง):
# sudo ufw delete allow 3400/tcp`,
        flags: [
          ['ufw status verbose', 'แสดงสถานะ active/inactive, default policy (deny incoming), และกฎทั้งหมด'],
          ['ufw allow <port>/tcp', 'เปิดรับเฉพาะ TCP พอร์ตที่ระบุ'],
          ['ufw delete allow <port>/tcp', 'ลบกฎที่เปิดไว้ออก (เช่น ปิดพอร์ต backend หลังใส่ reverse proxy)'],
        ],
        verifyCmd: `sudo ufw status verbose
ss -tln`,
        verifyGood: `Status: active
Default: deny (incoming), allow (outgoing)
มีเฉพาะ 22/tcp และพอร์ตที่โจทย์สั่งเปิดเท่านั้น`,
        verifyBad: `Status: inactive  (ยังไม่เปิด!)
หรือไม่มี 22/tcp (อันตรายมาก เสี่ยงโดนตัด SSH!)`,
        pitfalls: [
          'สั่ง <code>sudo ufw enable</code> ก่อน <code>allow 22/tcp</code>',
          'ลืมลบพอร์ตที่เคยเปิดทดสอบทิ้งไว้ ทำให้ตกเงื่อนไข "Nothing else is opened"',
          'ปิด firewall หนีปัญหา (<code>ufw disable</code>) — ข้อสอบตรวจว่า firewall ต้อง <code>active</code> เสมอ!',
        ],
      },
    ],
    questions: [],
  },
];
