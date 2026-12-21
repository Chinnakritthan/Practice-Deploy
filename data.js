// INT134 Visual Exam Guide — Ultra-scannable, visual anatomy & short memory recipes

const STUDY_MODULES = [
  {
    id: 'overview',
    navTitle: '🎨 ภาพรวม + โปสเตอร์จำหน้าเดียว',
    navDesc: 'แผนภาพระบบ · แกะสี 4 สูตรหลัก · แก้ Error ไว',
    heading: 'ภาพรวมทั้งระบบ & โปสเตอร์จำหน้าเดียว (Setup + A–E)',
    subtitle: 'Ubuntu 24.04 (Noble) · Closed Book · ห้ามใช้ Docker · ดูภาพเดียวเข้าใจทั้งข้อสอบ',
    type: 'overview',
  },
  {
    id: 'exam-blueprint',
    navTitle: '🏆 ข้อสอบจริง: Setup + A–E',
    navDesc: 'Unpack → Nginx → MySQL → Node24 → Service → Proxy+UFW',
    heading: 'ลำดับทำข้อสอบจริง: Setup + A → B → C → D → E',
    subtitle: 'สูตรสั้น จำง่าย เช็กผลทีละพาร์ต (ใช้ sysadmin ตรงๆ + nano -w + apt update ก่อนเสมอ)',
    intro: 'ทำเรียงตามลำดับ 6 ขั้นนี้และรันคำสั่งเช็กผลทุกขั้นก่อนข้ามไปขั้นถัดไป — ใช้เวลา 1 นาทีเช็กแต่ละขั้น ดีกว่าไปนั่งงมหาบั๊กตอนจบ!',
    steps: [
      {
        id: 'ex-setup',
        section: 'Setup — App Unpacked',
        num: 'Setup',
        title: 'สร้าง /srv/<app> + แตกไฟล์ 1 ชั้น + เติมสิทธิ์กลุ่มเขียนได้',
        tldr: 'สูตรจำ 3 บรรทัด: "สร้าง 2775 → แตกไม่ใช้ sudo + strip=1 → find เติม g+w"',
        anatomy: [
          ['2', 'setgid (สืบทอดกลุ่ม)', 't-purple'],
          ['7', 'owner rwx', 't-green'],
          ['7', 'group rwx', 't-cyan'],
          ['5', 'other r-x', 't-blue'],
          ['--strip-components=1', 'ตัดโฟลเดอร์ชั้นบนทิ้ง', 't-amber'],
        ],
        bullets: [
          ['ทำไมต้องสร้างก่อนแตก?', 'เพื่อไม่ให้โฟลเดอร์เป็นของ root และเปิด setgid (2775) ไว้รอเลย'],
          ['ทำไมห้าม sudo tar?', 'ถ้าใช้ sudo ไฟล์ข้างในจะเป็นของ root หมด จะแก้/ลง npm ไม่ได้'],
          ['ทำไมต้อง find ... g+w?', 'tar คืนสิทธิ์เดิมจากไฟล์ zip (644) ซึ่งกลุ่มเขียนไม่ได้ ต้องเติมทีหลัง'],
        ],
        cmd: `# ส่องดูข้างในไฟล์ tar ก่อน (ถ้ามีโฟลเดอร์ครอบ 1 ชั้น → ใส่ --strip-components=1)
tar -tzf /path/to/<app>.tar.gz | head -n 5

# สูตรมาตรฐาน 3 บรรทัด:
sudo install -d -o sysadmin -g sysadmin -m 2775 /srv/<app>
tar -xzf /path/to/<app>.tar.gz -C /srv/<app> --strip-components=1
find /srv/<app> -perm -u+w -exec chmod g+w {} +`,
        verifyCmd: `ls -la /srv/<app>
find /srv/<app> -not -user sysadmin`,
        verifyGood: `เห็น frontend/, backend/ (หรือ index.html) อยู่ชั้นแรกทันที
คำสั่ง find -not -user sysadmin ว่างเปล่า (ไม่มีไฟล์ root ปน)`,
        verifyBad: `เห็นโฟลเดอร์ชื่อแอปซ้อนข้างในอีกชั้น → ลืม --strip-components=1!`,
        promptEn: 'Setup - App Unpacked: Unpack the application archive into `/srv/<app>` (one directory level, not two), owned by you, group `sysadmin`, group-writable wherever owner can write.',
        promptTh: 'แปล: แตกไฟล์แอปลง /srv/<app> แค่ 1 ชั้น (ไม่ซ้อนโฟลเดอร์), เจ้าของเป็น sysadmin:sysadmin, มี setgid (2775) และทุกไฟล์ที่เจ้าของเขียนได้ กลุ่มต้องเขียนได้ด้วย',
        manTip: 'ลืม flag? พิมพ์ <code>tar --help | grep strip</code>',
        pitfalls: [
          'อย่าใช้ <code>"$USER"</code> ใน practice machine เพราะตัวแปรอาจว่าง ให้พิมพ์ <code>sysadmin</code> ตรงๆ',
          'ห้ามใส่ <code>sudo</code> หน้า <code>tar</code> เด็ดขาด',
        ],
      },
      {
        id: 'ex-a',
        section: 'A — Web server and page',
        num: 'Part A',
        title: 'ลง Nginx ล่าสุดจาก nginx.org → Copy หน้าเว็บ (g-w) → ตั้ง Server Block',
        tldr: 'สูตรจำ: "apt update → คีย์ .gpg + ไฟล์ .list 4 คำ → update+install → enable --now → copy /. + g-w → rename default.conf → nginx -t + reload"',
        anatomy: [
          ['deb', 'ชนิด repo', 't-blue'],
          ['[signed-by=/usr/share/keyrings/nginx-archive-keyring.gpg]', 'ผูกกุญแจ + chmod 644', 't-purple'],
          ['http://nginx.org/packages/ubuntu', 'URL', 't-cyan'],
          ['noble', 'รุ่น Ubuntu 24.04', 't-green'],
          ['nginx', 'Component (ห้ามลืม!)', 't-amber'],
        ],
        bullets: [
          ['ทำไมต้อง nginx.org?', 'ได้เวอร์ชันใหม่ (1.30.x), ใช้ /etc/nginx/conf.d/*.conf, worker = nginx (ไม่ใช่ www-data!)'],
          ['ทำไม copy ด้วย frontend/.', 'ls -la /srv/<app> ก่อนเสมอ! copy เฉพาะ frontend/. จะไม่ติด backend/ เข้าไปใน /var/www/'],
          ['server_name ต้องมีชื่อเครื่อง!', 'ใส่ทั้งชื่อโดเมน + ชื่อเครื่อง (practice และ lvmXXXXX) คู่กับ listen 80 default_server;'],
        ],
        cmd: `# 1. อัปเดตก่อนเสมอ (ไม่งั้น apt-cache จะหา nginx ไม่เจอ!)
sudo apt update
apt-cache policy nginx    # จดเลขเวอร์ชัน Ubuntu เดิม (เช่น 1.24.0) ไว้ถ้ามีถาม!

# 2. โหลดคีย์ + ตั้ง chmod 644 + เขียน nginx.list (ใช้ tee กัน nano ตัดบรรทัด!)
curl -fsSL https://nginx.org/keys/nginx_signing.key | sudo gpg --dearmor -o /usr/share/keyrings/nginx-archive-keyring.gpg
sudo chmod 644 /usr/share/keyrings/nginx-archive-keyring.gpg
echo "deb [signed-by=/usr/share/keyrings/nginx-archive-keyring.gpg] http://nginx.org/packages/ubuntu noble nginx" | sudo tee /etc/apt/sources.list.d/nginx.list

# 3. อัปเดต → เช็ก policy ว่าเปลี่ยนเป็น nginx.org แล้ว → ค่อย install!
sudo apt update
apt-cache policy nginx    # ⚠️ ต้องเห็น Candidate: 1.30.x-1~noble จาก nginx.org!
sudo apt install -y nginx
systemctl is-active nginx          # จดก่อน start (ได้ inactive!)
sudo systemctl enable --now nginx

# 4. Copy เฉพาะ frontend/. ไป /var/www/<app> + ถอดสิทธิ์กลุ่มเขียน + ทำ config.js
sudo mkdir -p /var/www/<app>
sudo cp -r /srv/<app>/frontend/. /var/www/<app>/
sudo chmod -R g-w /var/www/<app>
ls -la /var/www/<app>              # เช็กชื่อไฟล์ตัวอย่าง (เช่น config.example.js)
sudo cp /var/www/<app>/config.example.js /var/www/<app>/config.js
sudo nano /var/www/<app>/config.js   # ใส่รหัส 11 หลัก
sudo chmod 644 /var/www/<app>/config.js

# 5. ปิด default.conf + เขียน <app>.conf (ใส่ชื่อเครื่องใน server_name ด้วย!) + reload
sudo mv /etc/nginx/conf.d/default.conf /etc/nginx/conf.d/default.conf.disabled
sudo nano /etc/nginx/conf.d/<app>.conf
# server {
#     listen 80 default_server;
#     server_name <domain> practice lvmXXXXX lvmXXXXX.sit.kmutt.ac.th;
#     root /var/www/<app>;
#     index index.html;
#     access_log /var/log/nginx/<app>.access.log;
#     error_log  /var/log/nginx/<app>.error.log;
# }
sudo nginx -t && sudo systemctl reload nginx`,
        verifyCmd: `nginx -v && ps -o user,pid,cmd -C nginx
ls -la /var/www/<app>
curl -I http://localhost/`,
        verifyGood: `nginx/1.30.x · worker = nginx · เห็น index.html ชั้นแรก · HTTP/1.1 200 OK`,
        verifyBad: `Malformed entry (Component) → ขาดคำว่า nginx ท้ายไฟล์ .list หรือโดนตัดบรรทัด!
Welcome to nginx! → ลืม rename default.conf หรือลืม reload nginx`,
        promptEn: 'A - Web server and page: Install latest nginx from nginx.org, enable & start it, publish non-group-writable copy to `/var/www/<app>`, set `config.js`, serve via `/etc/nginx/conf.d/<app>.conf` as `default_server`, disable `default.conf` by renaming.',
        promptTh: 'แปล: ลง nginx ล่าสุดจาก nginx.org, เปิดทั้งตอนบูตและตอนนี้, copy เฉพาะหน้าเว็บไป /var/www/<app> แล้วถอดสิทธิ์กลุ่มเขียน (g-w), ทำ config.js ใส่รหัส 11 หลัก, rename default.conf, และตั้ง server block เป็น default_server + ใส่ชื่อเครื่องใน server_name',
        manTip: 'ลืม `--dearmor`? พิมพ์ <code>gpg --help | grep armor</code>',
        pitfalls: [
          'ห้ามพิมพ์ <code>$(lsb_release -cs)</code> ลงใน <code>nano</code> ตรงๆ ให้พิมพ์ <code>noble</code> ไปเลย',
          'เช็กต้นทางก่อน copy ว่าไฟล์เว็บอยู่ <code>/srv/&lt;app&gt;/frontend/</code> หรือ <code>/srv/&lt;app&gt;/</code>',
        ],
      },
      {
        id: 'ex-b',
        section: 'B — DB server',
        num: 'Part B',
        title: 'ติดตั้ง MySQL 8 → เช็ก 127.0.0.1:3306 → สร้าง DB + User (RANDOM PASSWORD) + GRANT',
        tldr: 'สูตรจำ: "ลง mysql-server → เช็ก 127.0.0.1:3306 (ห้ามเปิด UFW!) → CREATE DB utf8mb4 → CREATE USER RANDOM PASSWORD (จดทันที!) → GRANT ON db.*"',
        anatomy: [
          ['CREATE DATABASE <db>', 'CHARACTER SET utf8mb4', 't-blue'],
          ['CREATE USER \'<u\'>@\'localhost\'', 'IDENTIFIED BY RANDOM PASSWORD', 't-amber'],
          ['GRANT ALL PRIVILEGES', 'ON <db>.* TO \'<u\'>@\'localhost\'', 't-green'],
        ],
        bullets: [
          ['ทำไมไม่ต้องเปิดพอร์ต 3306?', 'MySQL ฟังแค่ 127.0.0.1 แอปในเครื่องต่อได้เอง ห้ามเปิดออกเน็ต!'],
          ['ทำไมต้อง RANDOM PASSWORD?', 'สุ่ม 20 ตัวที่ปลอดภัย (โชว์ครั้งเดียว! จดไว้ทันที)'],
          ['ทำไมต้อง ON <db>.*?', 'จำกัดให้แอปแตะได้เฉพาะ DB ตัวเอง ไม่ให้เห็น DB mysql ของระบบ'],
        ],
        cmd: `sudo apt update && sudo apt install -y mysql-server
systemctl is-enabled mysql && systemctl is-active mysql
ss -tln | grep 3306    # ต้องเป็น 127.0.0.1:3306

# ⚠️ จดรหัสผ่านที่โชว์ออกมาทันที (โชว์ครั้งเดียว!)
sudo mysql -e "CREATE DATABASE <db> CHARACTER SET utf8mb4;"
sudo mysql -e "CREATE USER '<user>'@'localhost' IDENTIFIED BY RANDOM PASSWORD;"
sudo mysql -e "GRANT ALL PRIVILEGES ON <db>.* TO '<user>'@'localhost';"`,
        verifyCmd: `sudo mysql -e "SHOW GRANTS FOR '<user>'@'localhost';"
mysql -u <user> -p -e "SHOW DATABASES;"`,
        verifyGood: `เห็นแค่ information_schema, performance_schema, <db> (ไม่เห็น mysql!)`,
        verifyBad: `เห็น database 'mysql' → เผลอให้สิทธิ์ *.*! หรือ Access denied → จดรหัสผิด`,
        promptEn: 'B - DB server: MySQL 8 installed, enabled, active, listening on localhost only. Create `utf8mb4` database and `@localhost` user with server-generated `RANDOM PASSWORD` granted only on that database.',
        promptTh: 'แปล: ลง MySQL 8 (enabled + active + ฟังเฉพาะ 127.0.0.1:3306 ไม่เปิดออกเน็ต), สร้าง DB utf8mb4, สร้าง user @localhost ให้ระบบสุ่มรหัสผ่าน (RANDOM PASSWORD) และให้สิทธิ์เฉพาะ DB นั้นเท่านั้น',
        manTip: 'ถ้าพลาดลืมจดรหัส ให้สุ่มใหม่ได้ด้วย <code>sudo mysql -e "ALTER USER \'&lt;u&gt;\'@\'localhost\' IDENTIFIED BY RANDOM PASSWORD;"</code>',
        pitfalls: [
          'ห้ามรัน <code>sudo ufw allow 3306/tcp</code> เด็ดขาด',
          'ห้ามพิมพ์รหัสผ่านติด <code>-p</code> เช่น <code>mysql -p1234</code> ให้พิมพ์ <code>-p</code> เฉยๆ แล้วค่อยป้อน',
        ],
      },
      {
        id: 'ex-c',
        section: 'C — API (Node.js v24+ & Prisma)',
        num: 'Part C',
        title: 'ลง Node.js v24 → npm ci → .env (chmod 600 + encode รหัส!) → Prisma Deploy + Generate',
        tldr: 'สูตรจำ: "คีย์ node.gpg + node_24.x nodistro main → npm ci → chmod 600 .env → python quote รหัส 1 รอบ → prisma migrate deploy + prisma generate"',
        anatomy: [
          ['mysql://', 'โปรโตคอล', 't-blue'],
          ['user:', 'ชื่อผู้ใช้ DB', 't-cyan'],
          ['ENCODED_PW', 'ต้อง URL-encode 1 ครั้ง!', 't-red'],
          ['@127.0.0.1:3306/', 'เครื่อง + พอร์ต', 't-purple'],
          ['dbname', 'ชื่อฐานข้อมูล', 't-green'],
        ],
        bullets: [
          ['ทำไมต้อง URL-encode รหัส?', 'รหัสสุ่มมักมี / % @ : ซึ่งพัง URL → แปลงด้วย python 1 รอบก่อนวางใน .env'],
          ['ทำไมห้าม migrate dev?', 'migrate dev จะสร้าง shadow DB แล้วพัง P3014 → ใช้ migrate deploy แทน!'],
          ['ทำไมต้อง npm ci?', 'ติดตั้งตรงตาม package-lock.json เป๊ะๆ (ห้ามใช้ npm install)'],
        ],
        cmd: `# 1. ลง Node.js v24 จาก NodeSource (ใช้ nodistro main! + chmod 644 + tee)
curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | sudo gpg --dearmor -o /usr/share/keyrings/nodesource.gpg
sudo chmod 644 /usr/share/keyrings/nodesource.gpg
echo "deb [signed-by=/usr/share/keyrings/nodesource.gpg] https://deb.nodesource.com/node_24.x nodistro main" | sudo tee /etc/apt/sources.list.d/nodesource.list
sudo apt update && sudo apt install -y nodejs

# 2. ลง dependency + สร้าง .env ล็อกสิทธิ์ 600
cd /srv/<app>/backend
npm ci
cp .env.example .env && chmod 600 .env

# 3. แปลงรหัสผ่าน MySQL ให้ปลอดภัยสำหรับ URL (ทำ 1 ครั้งเท่านั้น!)
python3 -c 'import sys,urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' 'วางรหัสผ่านดิบตรงนี้'

# 4. กรอก .env (DATABASE_URL, PORT, HOST=127.0.0.1, STUDENT_ID)
nano .env

# 5. สร้างตาราง + สร้าง Prisma Client (2 คำสั่ง!)
npx prisma migrate deploy
npx prisma generate`,
        verifyCmd: `node -v
ls -l /srv/<app>/backend/.env
mysql -u <user> -p <db> -e "SHOW TABLES;"`,
        verifyGood: `v24.x.x · สิทธิ์ .env เป็น -rw------- (600) · SHOW TABLES เห็นตารางแอป + _prisma_migrations`,
        verifyBad: `P1012/P1013 → ลืม encode รหัส! | P3014 → เผลอใช้ migrate dev! | Cannot find @prisma/client → ลืม prisma generate!`,
        promptEn: 'C - API: Install Node.js 24 (or newer), install locked dependencies (`npm ci`), create `.env` (mode 600) with URL-encoded `DATABASE_URL`, apply migrations and generate Prisma client.',
        promptTh: 'แปล: ลง Node.js v24 ขึ้นไปจาก NodeSource, ลง dependency ตาม lockfile (npm ci), สร้าง .env สิทธิ์ 600 (อย่าลืม URL-encode รหัส DB!), รัน migration ลง DB (migrate deploy) และสร้าง Prisma Client',
        manTip: 'ถ้าแอปมีไฟล์ <code>db/schema.sql</code> แทน <code>prisma/migrations/</code> ให้โหลด SQL ด้วย <code>mysql -u &lt;u&gt; -p &lt;db&gt; -e "source /srv/&lt;app&gt;/db/schema.sql"</code> แล้วรัน <code>npx prisma generate</code>',
        pitfalls: [
          'ห้าม encode รหัสผ่านซ้ำ 2 รอบ (<code>%40</code> จะกลายเป็น <code>%2540</code> → Access denied)',
          'ห้ามใช้ <code>${VAR}</code> ใน <code>.env</code> เพราะ systemd ไม่ขยายตัวแปรให้',
        ],
      },
      {
        id: 'ex-d',
        section: 'D — Service (Systemd for Backend API)',
        num: 'Part D',
        title: 'เขียนไฟล์ .service (User=sysadmin, EnvironmentFile=.env) → daemon-reload → enable --now',
        tldr: 'สูตรจำ 3 ช่อง: "[Unit] After=mysql → [Service] User=sysadmin + WorkingDirectory + EnvironmentFile + ExecStart=/usr/bin/node ... + Restart=always → [Install] WantedBy=multi-user.target"',
        anatomy: [
          ['[Unit]', 'Description + After=mysql.service', 't-blue'],
          ['[Service]', 'User + WorkingDir + EnvFile + ExecStart + Restart', 't-green'],
          ['[Install]', 'WantedBy=multi-user.target', 't-purple'],
        ],
        bullets: [
          ['เช็กก่อนเขียน', 'รัน which node (ได้ /usr/bin/node) และ cat package.json เพื่อดูชื่อไฟล์เริ่มต้น'],
          ['แก้ไฟล์ .service', 'ต้องรัน sudo systemctl daemon-reload ทุกครั้ง'],
          ['แก้ไฟล์ .env', 'ต้องรัน sudo systemctl restart <app>-api เพื่อให้โหลดค่าใหม่'],
        ],
        cmd: `sudo nano /etc/systemd/system/<app>-api.service
# เนื้อหา (เช็กชื่อไฟล์ server.js จาก package.json ด้วย!):
[Unit]
Description=<app> API
After=network-online.target mysql.service

[Service]
User=sysadmin
WorkingDirectory=/srv/<app>/backend
EnvironmentFile=/srv/<app>/backend/.env
ExecStart=/usr/bin/node /srv/<app>/backend/server.js
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target

# โหลดเข้า systemd และเปิดใช้งาน:
sudo systemctl daemon-reload
sudo systemctl enable --now <app>-api`,
        verifyCmd: `systemctl is-enabled <app>-api && systemctl is-active <app>-api
journalctl -u <app>-api -n 10 --no-pager
curl -s http://127.0.0.1:<PORT>/api/health`,
        verifyGood: `enabled / active · journalctl ไม่มี error · /api/health ตอบ JSON ที่มีรหัสนักศึกษา 11 หลัก`,
        verifyBad: `Active: activating (auto-restart) → ดูบรรทัดแดงใน journalctl -u <app>-api -n 30 ทันที!`,
        promptEn: 'D - Service: Create `/etc/systemd/system/<app>-api.service` running as `sysadmin` (not root), loading `.env`, auto-restarting when it dies, enabled at boot and active now.',
        promptTh: 'แปล: เขียนไฟล์ systemd service ให้รัน Node.js API ในนาม sysadmin (ห้าม root), โหลดค่าจาก .env, ตายแล้วปลุกเอง, และเปิดใช้งานทั้งตอนบูตและตอนนี้',
        manTip: 'ลืมรูปแบบไฟล์ unit? แอบดูตัวอย่างของระบบด้วย <code>cat /usr/lib/systemd/system/ssh.service</code>',
        pitfalls: [
          'ลืม <code>User=sysadmin</code> → จะไปรันเป็น <code>root</code> ทันที (FAIL!)',
          'ลืม section <code>[Install]</code> → สั่ง <code>enable</code> ไม่ได้',
        ],
      },
      {
        id: 'ex-e',
        section: 'E — Firewall and integrated (Reverse Proxy + UFW)',
        num: 'Part E',
        title: 'ใส่ Reverse Proxy (/api/) ใน Nginx + ล็อก API ไว้ 127.0.0.1 + UFW เปิดแค่ 22 & 80',
        tldr: 'สูตรจำ: "เพิ่ม location /api/ { proxy_pass http://127.0.0.1:<PORT>; } → HOST=127.0.0.1 → UFW เปิดแค่ 22 กับ 80 (ปิดพอร์ต API!)"',
        anatomy: [
          ['proxy_pass http://127.0.0.1:3400;', 'ไม่มี / ท้าย → ส่ง /api/... ไปเต็มๆ', 't-green'],
          ['proxy_pass http://127.0.0.1:3400/;', 'มี / ท้าย → ตัด /api/ ทิ้ง!', 't-amber'],
          ['UFW: 22/tcp + 80/tcp เท่านั้น', 'ห้ามเปิด 3306 & พอร์ต API!', 't-red'],
        ],
        bullets: [
          ['เช็กเรื่อง / ท้าย proxy_pass', 'ลอง curl 127.0.0.1:<PORT>/api/health ก่อน ถ้าเข้าด้วย /api ได้ → ไม่ต้องใส่ / ท้าย proxy_pass!'],
          ['กฎเหล็ก UFW', 'ต้อง allow 22/tcp ก่อน enable เสมอ และลบพอร์ต API ออกถ้าเคยเปิดไว้'],
          ['ทดสอบจบครบวงจร', 'curl พอร์ต 80 ทั้งหน้าเว็บ (/) และ API (/api/health) ต้องตอบ 200 OK ทั้งคู่!'],
        ],
        cmd: `# 1. เพิ่ม location /api/ เข้าไปใน server { ... } ของ /etc/nginx/conf.d/<app>.conf
sudo nano /etc/nginx/conf.d/<app>.conf
#     location /api/ {
#         proxy_pass http://127.0.0.1:<PORT>;
#         proxy_http_version 1.1;
#         proxy_set_header Host $host;
#         proxy_set_header X-Real-IP $remote_addr;
#         proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
#         proxy_set_header X-Forwarded-Proto $scheme;
#     }
sudo nginx -t && sudo systemctl reload nginx

# 2. ให้ Backend ฟังแค่ 127.0.0.1 (ไม่รับตรงจากภายนอก)
nano /srv/<app>/backend/.env   # เช็ก HOST=127.0.0.1
sudo systemctl restart <app>-api

# 3. ตั้ง UFW: เปิดแค่ SSH (22) กับ HTTP (80) เท่านั้น!
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw enable`,
        verifyCmd: `ss -tln
sudo ufw status verbose
curl -I http://localhost/
curl -s http://localhost/api/health`,
        verifyGood: `ss -tln: 0.0.0.0:80 (nginx), 127.0.0.1:<PORT> (node), 127.0.0.1:3306 (mysql)
UFW active: มีแค่ 22/tcp และ 80/tcp
curl / และ /api/health ตอบ 200 OK ทั้งคู่!`,
        verifyBad: `502 Bad Gateway → service API ตาย หรือพอร์ต proxy_pass ไม่ตรง .env
404 จาก /api/health → ใส่/ลืมเครื่องหมาย / ท้าย proxy_pass ผิดแบบ!`,
        promptEn: 'E - Firewall and integrated: Integrate frontend and backend behind Nginx reverse proxy on port 80, bind backend to localhost only, and enable UFW allowing only SSH and port 80.',
        promptTh: 'แปล: เชื่อมระบบทั้งหมดผ่าน Nginx พอร์ต 80 ช่องทางเดียว (Reverse Proxy /api/ → 127.0.0.1:<PORT>), ล็อก Backend ไว้แค่ 127.0.0.1, และเปิด UFW อนุญาตแค่ SSH (22) กับพอร์ต 80 เท่านั้น',
        manTip: 'ถ้าเผลอเปิดพอร์ตเกินไว้ ลบด้วย <code>sudo ufw delete allow &lt;PORT&gt;/tcp</code>',
        pitfalls: [
          'เช็ก <code>/var/www/&lt;app&gt;/config.js</code> ด้วยว่า URL ของ API ชี้ไป <code>/api</code> (ไม่ใช่ <code>:3400</code> ตรงๆ)',
          'ลืม <code>sudo ufw enable</code> หรือลืมปิดพอร์ต backend',
        ],
      },
    ],
    questions: [],
  },

  {
    id: 'mock1',
    navTitle: '📘 Mock Lab 1',
    navDesc: 'Accounts · setgid 2775 · atd · .bashrc + M1–M5',
    heading: 'Mock Lab 1 — Accounts, Packages and Services',
    subtitle: '11 Outcomes + M1–M5 · จำสั้นๆ แค่ 5 จุด',
    intro: 'เตรียมไฟล์ก่อนเข้า practice machine: mkdir -p ~/int134/lab01mock && cp /home/public/labs/lab01mock/answers.yaml ~/int134/lab01mock/ แล้วแก้ใส่รหัส+ชื่อ จากนั้น int134 practice reset lab01mock && int134 practice lab01mock',
    steps: [
      {
        id: 'm1-a1',
        section: 'A. Account (depot)',
        num: '1.1',
        title: 'สร้างบัญชี depot มี /home/depot และอยู่กลุ่ม sysadmin',
        tldr: 'สูตรจำ: "useradd ต้องมี -m (สร้างบ้าน) · usermod ต้องมี -aG (เพิ่มไม่ลบเดิม)"',
        bullets: [
          ['-m', 'สร้าง /home/depot (useradd เฉยๆ ไม่สร้างให้!)'],
          ['-s /bin/bash', 'ตั้ง shell เป็น bash'],
          ['-aG sysadmin', 'เพิ่มเข้ากลุ่ม sysadmin โดยไม่ลบกลุ่มเดิม'],
        ],
        cmd: `sudo useradd -m -s /bin/bash depot
sudo usermod -aG sysadmin depot`,
        verifyCmd: `id depot && ls -ld /home/depot`,
        verifyGood: `groups=...sysadmin และมีโฟลเดอร์ /home/depot เป็นของ depot`,
        verifyBad: `ไม่มี /home/depot (ลืม -m) หรือไม่มี sysadmin ใน groups`,
        promptEn: 'An account named `depot` exists, and its home directory is `/home/depot`. Creating the account and creating the directory are two different things. `depot` is a member of the `sysadmin` group.',
        promptTh: 'แปล: ต้องมีบัญชีชื่อ depot และมีโฟลเดอร์บ้าน /home/depot (useradd เฉยๆ ไม่สร้างโฟลเดอร์ให้ ต้องใส่ -m) และให้ depot เป็นสมาชิกของกลุ่ม sysadmin ด้วย (-aG)',
        manTip: '<code>useradd --help | grep create-home</code>',
        pitfalls: ['ลืม <code>-m</code> หรือลืม <code>-a</code> ใน <code>-aG</code>'],
      },
      {
        id: 'm1-b1',
        section: 'B. Shared Directory (/srv/depot)',
        num: '1.2',
        title: 'สร้าง /srv/depot แบบ setgid (2775) แล้วสร้าง handover.txt ในนาม depot',
        tldr: 'สูตรจำ: "install -d 2775 (เลข 2 = สืบทอดกลุ่ม) → sudo -u depot touch ..."',
        anatomy: [
          ['2', 'setgid (ไฟล์ใหม่ได้กลุ่ม sysadmin)', 't-purple'],
          ['7', 'owner rwx', 't-green'],
          ['7', 'group rwx (depot เขียนได้)', 't-cyan'],
          ['5', 'other r-x', 't-blue'],
        ],
        bullets: [
          ['ทำไมต้อง 2775?', 'เลข 2 ทำให้ไฟล์ใหม่สืบทอดกลุ่ม sysadmin อัตโนมัติ (ขึ้นตัว s)'],
          ['ทำไมต้อง sudo -u depot?', 'โจทย์ห้ามสร้างเองแล้ว chown ต้องสร้างในนาม depot จริงๆ (ไว้ตอบ M4 ด้วย!)'],
        ],
        cmd: `sudo install -d -o sysadmin -g sysadmin -m 2775 /srv/depot
sudo -u depot touch /srv/depot/handover.txt`,
        verifyCmd: `ls -ld /srv/depot && ls -l /srv/depot/handover.txt`,
        verifyGood: `/srv/depot เป็น drwxrwsr-x sysadmin sysadmin
handover.txt เป็น depot sysadmin`,
        verifyBad: `handover.txt เป็น depot depot → ลืมเลข 2 (setgid)!`,
        promptEn: '`/srv/depot` belongs to you, owner and group both (`sysadmin`). Anyone in that group can write in the directory. A file made in `/srv/depot` takes the group of the directory (setgid). `/srv/depot/handover.txt` exists, made as `depot` — do not make it as yourself and change the owner afterwards.',
        promptTh: 'แปล: /srv/depot เป็นของ sysadmin:sysadmin กลุ่มเขียนได้ และไฟล์ใหม่ต้องสืบทอดกลุ่มของโฟลเดอร์ (setgid 2775) จากนั้นสร้าง /srv/depot/handover.txt ในนามบัญชี depot จริงๆ (ห้ามสร้างเองแล้วค่อย chown!)',
        manTip: 'ถ้าลืม install -d ใช้ 3 บรรทัด: mkdir → chown sysadmin:sysadmin → chmod 2775',
        pitfalls: ['อย่าใช้ <code>"$USER"</code> ใน practice machine ให้ใช้ <code>sysadmin</code> ตรงๆ'],
      },
      {
        id: 'm1-cd',
        section: 'C & D. Packages & atd',
        num: '1.3',
        title: 'ลง jq + at แล้วตั้งให้ atd รันตอนนี้ (active) แต่ไม่เปิดตอนบูต (disabled)',
        tldr: 'สูตรจำ: "update → install jq at → จด is-active (M1!) → start + disable (ห้ามใส่ --now! จด Removed ไว้ตอบ M5!)"',
        bullets: [
          ['active ≠ enabled', 'start = รันตอนนี้, disable = ไม่เปิดตอนบูต (แยกกัน!)'],
          ['ห้าม disable --now', 'เพราะ --now จะไป stop atd ทำให้ตกเช็ก running now!'],
        ],
        cmd: `sudo apt update && sudo apt install -y jq at
systemctl is-active atd        # ⚠️ จดคำตอบ M1 (active)
sudo systemctl start atd
sudo systemctl disable atd     # ⚠️ จด path หลัง Removed ไว้ตอบ M5!`,
        verifyCmd: `systemctl is-active atd && systemctl is-enabled atd`,
        verifyGood: `active\ndisabled`,
        verifyBad: `inactive (เผลอใส่ disable --now!)`,
        promptEn: '`jq` is installed at the newest version offered. `at` is installed. `atd` is running now, and `atd` is disabled so a restart leaves it stopped. Running now and starting at boot are two independent things.',
        promptTh: 'แปล: ลง jq เวอร์ชันล่าสุด + ลง at, แล้วทำให้ service atd "กำลังรันอยู่ตอนนี้ (active)" แต่ "ปิดไม่ให้รันตอนบูต (disabled)" (start และ disable แยกกัน — ห้ามใส่ --now ตอน disable!)',
        manTip: 'เช็กคำตอบ M2 ด้วย <code>sudo id</code> (ได้ 0) และ M3 ด้วย <code>ps -p 1 -o comm=</code> (ได้ systemd)',
        pitfalls: ['เผลอสั่ง <code>disable --now</code> ทำให้ service หยุดทำงาน'],
      },
      {
        id: 'm1-e',
        section: 'E. Your shell (~/.bashrc)',
        num: '1.4',
        title: 'ตั้งค่า HISTSIZE=5000, HISTFILESIZE=10000 และ stty -ixon ใน ~/.bashrc',
        tldr: 'สูตรจำ: "จำใน RAM = HISTSIZE (5000) · จำในไฟล์ = HISTFILESIZE (10000) · ปลด CTRL+S = stty -ixon"',
        bullets: [
          ['แก้ข้างใน practice machine', 'ห้ามไปแก้ ~/.bashrc บน VM นอกเครื่องซ้อม!'],
          ['ระวังบรรทัดซ้ำ', 'แก้ทับบรรทัดเดิมในไฟล์ หรือเช็กว่าไม่มี HISTSIZE=1000 อยู่ด้านล่างทับ'],
        ],
        cmd: `nano ~/.bashrc
# แก้/เพิ่ม 3 บรรทัดนี้:
HISTSIZE=5000
HISTFILESIZE=10000
stty -ixon`,
        verifyCmd: `grep -nE 'HISTSIZE|HISTFILESIZE|stty' ~/.bashrc`,
        verifyGood: `HISTSIZE=5000\nHISTFILESIZE=10000\nstty -ixon`,
        verifyBad: `มี HISTSIZE=1000 อยู่ด้านล่างทับค่า 5000`,
        promptEn: 'Your shell keeps `5000` commands in memory and `10000` in its history file. Set this in `~/.bashrc` inside the practice machine. CTRL+S is freed, so it can be used to search your history. Set this in the same file.',
        promptTh: 'แปล: ตั้งค่าใน ~/.bashrc (ข้างใน practice machine) ให้จำ 5000 คำสั่งใน RAM (HISTSIZE), 10000 คำสั่งในไฟล์ (HISTFILESIZE) และปลดล็อกปุ่ม CTRL+S (stty -ixon)',
        manTip: 'ลืมชื่อตัวแปร? <code>grep HIST ~/.bashrc</code> มันมีบรรทัดเดิมให้ดูอยู่แล้ว!',
        pitfalls: ['แก้ผิดเครื่อง (ไปแก้ ~/.bashrc นอก practice machine)'],
      },
    ],
    questions: [
      { key: 'M1', en: 'systemctl is-active atd ทันทีหลังลง at', how: 'รัน <code>systemctl is-active atd</code> ก่อน start/disable', expected: '<code>active</code>' },
      { key: 'M2', en: 'uid ของคำสั่ง sudo id', how: 'รัน <code>sudo id</code>', expected: '<code>0</code>' },
      { key: 'M3', en: 'โปรแกรมที่เป็น PID 1', how: 'รัน <code>ps -p 1 -o comm=</code>', expected: '<code>systemd</code>' },
      { key: 'M4', en: 'คำสั่งสร้าง handover.txt ในนาม depot', how: 'คำสั่งที่ใช้จริงในข้อ 1.2', expected: '<code>sudo -u depot touch /srv/depot/handover.txt</code>' },
      { key: 'M5', en: 'path ในบรรทัด Removed ตอน disable atd', how: 'ดูหน้าจอตอน <code>sudo systemctl disable atd</code>', expected: '<code>/etc/systemd/system/multi-user.target.wants/atd.service</code>' },
    ],
  },

  {
    id: 'mock3',
    navTitle: '📗 Mock Lab 3',
    navDesc: 'Static Web · nginx.org · UFW · Virtual Hosts (26 เช็ก)',
    heading: 'Mock Lab 3 — Deploy Static Web (ครบ 26 เช็กของจริง)',
    subtitle: 'สำคัญมาก! เป็นฐานของ Setup + Part A + Part E ในข้อสอบจริง',
    intro: 'เตรียมไฟล์ก่อนเข้าเครื่องซ้อม: mkdir -p ~/int134/lab03mock && cp /home/public/labs/lab03mock/answers.yaml ~/int134/lab03mock/ แล้ว int134 practice reset lab03mock && int134 practice lab03mock',
    steps: [
      {
        id: 'm3-1',
        section: 'A. Nginx จาก nginx.org',
        num: '3.1',
        title: 'อัปเดต apt → จดเวอร์ชัน Ubuntu (M1) → ลง Nginx จาก nginx.org → enable --now',
        tldr: 'สูตรจำ: "apt update ก่อนเสมอ → จด M1 → คีย์ .gpg + .list 4 คำ → update+install → จด M2/M3 → enable --now → จด M4 (nginx)"',
        bullets: [
          ['M1 (ก่อนเพิ่ม repo)', 'รัน sudo apt update ก่อน ไม่งั้น apt-cache policy nginx จะหาไม่เจอ!'],
          ['M3 (หลังลงทันที)', 'nginx.org ไม่ auto-start → is-active จะได้ inactive'],
          ['M4 (worker user)', 'ของ nginx.org คือ nginx (ไม่ใช่ www-data!)'],
        ],
        cmd: `sudo apt update
apt-cache policy nginx    # จด M1 (เช่น 1.24.0)

curl -fsSL https://nginx.org/keys/nginx_signing.key | sudo gpg --dearmor -o /usr/share/keyrings/nginx-archive-keyring.gpg
sudo chmod 644 /usr/share/keyrings/nginx-archive-keyring.gpg
echo "deb [signed-by=/usr/share/keyrings/nginx-archive-keyring.gpg] http://nginx.org/packages/ubuntu noble nginx" | sudo tee /etc/apt/sources.list.d/nginx.list

sudo apt update
apt-cache policy nginx     # ⚠️ เช็กก่อนลงว่า Candidate เป็น 1.30.x-1~noble จาก nginx.org!
sudo apt install -y nginx
nginx -v                   # จด M2 (เช่น 1.30.4)
systemctl is-active nginx  # จด M3 (inactive)
sudo systemctl enable --now nginx`,
        verifyCmd: `ps -o user,pid,cmd -C nginx
systemctl is-enabled nginx && systemctl is-active nginx`,
        verifyGood: `master = root, worker = nginx (คำตอบ M4!) · enabled / active`,
        verifyBad: `worker = www-data (ลงผิดตัว ไปลงของ Ubuntu!)`,
        promptEn: 'nginx is installed, and it is the vendor\'s build rather than the one Ubuntu ships. The signing key is under `/usr/share/keyrings/` and repo under `/etc/apt/sources.list.d/`. nginx starts at boot, is running now, and worker processes run as an unprivileged user.',
        promptTh: 'แปล: ลง nginx ตัวล่าสุดจาก nginx.org (ไม่ใช่ของ Ubuntu!) เก็บคีย์ใน /usr/share/keyrings/ และ repo ใน /etc/apt/sources.list.d/, เปิดให้รันทั้งตอนบูตและตอนนี้, และ worker รันเป็น unprivileged user (nginx)',
        manTip: 'เช็กที่มาแพ็กเกจด้วย <code>apt-cache policy nginx</code>',
        pitfalls: ['ลืม <code>sudo apt update</code> ทั้งก่อนเช็ก M1 และหลังสร้าง <code>nginx.list</code>'],
      },
      {
        id: 'm3-2',
        section: 'B. Firewall (UFW)',
        num: '3.2',
        title: 'เปิด UFW อนุญาตเฉพาะ 22/tcp (SSH) และ 80/tcp เท่านั้น',
        tldr: 'สูตรจำ: "allow 22 ก่อน → allow 80 → enable → status verbose"',
        bullets: [
          ['กฎเหล็ก', 'ห้าม enable UFW ก่อน allow 22/tcp'],
          ['ห้ามเปิดเกิน', 'เช็ก status verbose ต้องมีแค่ 22/tcp และ 80/tcp'],
        ],
        cmd: `sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw enable`,
        verifyCmd: `sudo ufw status verbose`,
        verifyGood: `Status: active · มีเฉพาะ 22/tcp และ 80/tcp`,
        verifyBad: `Status: inactive หรือมีพอร์ตอื่นเกินมา`,
        promptEn: 'The firewall is on. It allows ssh, and it allows port 80. Nothing else is opened.',
        promptTh: 'แปล: เปิด firewall (UFW active) โดยอนุญาตแค่ SSH (22/tcp) และพอร์ต 80 เท่านั้น ห้ามเปิดพอร์ตอื่นเกินมา',
        manTip: 'ลบกฎเกินด้วย <code>sudo ufw delete allow &lt;port&gt;/tcp</code>',
        pitfalls: ['เพิ่ม rule แล้วลืมสั่ง <code>sudo ufw enable</code>'],
      },
      {
        id: 'm3-3',
        section: 'C. Unpack (/srv/board) & Publish (/var/www/board)',
        num: '3.3',
        title: 'แตก noticeboard.tar.gz 1 ชั้น → Copy ไป /var/www/board (g-w) → config.js',
        tldr: 'สูตรจำ: "/srv/board = ทีมเขียนได้ (2775 + strip=1 + find g+w) · /var/www/board = เว็บอ่านอย่างเดียว (cp /. + chmod -R g-w)"',
        bullets: [
          ['จุด FAIL อันดับ 1', 'ลืม --strip-components=1 ทำให้ไฟล์ซ้อนอยู่ใน noticeboard/'],
          ['จุด FAIL อันดับ 2', 'เผลอ copy /srv/board/. ทั้งก้อน (ติด backend/ มาด้วย!) — ต้อง copy เฉพาะ /srv/board/frontend/.'],
          ['จุด FAIL อันดับ 3', 'ไฟล์ตัวอย่างชื่อ config.example.js (ไม่ใช่ config.js.example!) — เช็ก ls -la ก่อนเสมอ'],
        ],
        cmd: `sudo install -d -o sysadmin -g sysadmin -m 2775 /srv/board
tar -xzf /home/public/labs/lab03mock/noticeboard.tar.gz -C /srv/board --strip-components=1
find /srv/board -perm -u+w -exec chmod g+w {} +

sudo mkdir -p /var/www/board
sudo cp -r /srv/board/frontend/. /var/www/board/
sudo chmod -R g-w /var/www/board

sudo cp /var/www/board/config.example.js /var/www/board/config.js
sudo nano /var/www/board/config.js   # ใส่รหัส 11 หลัก
sudo chmod 644 /var/www/board/config.js`,
        verifyCmd: `ls -la /srv/board
ls -la /var/www/board
find /var/www/board -perm /g+w`,
        verifyGood: `/srv/board มี backend/ + frontend/ ชั้นแรก (drwxrwsr-x sysadmin)
/var/www/board มี index.html, config.example.js, config.js ชั้นแรก (ไม่มี backend/ และ find -perm /g+w ว่าง!)`,
        verifyBad: `เห็น backend/ หรือ frontend/ หรือ noticeboard/ อยู่ใน /var/www/board/!`,
        promptEn: 'The application is unpacked at `/srv/board` (one directory level, not two), owned by you (`sysadmin:sysadmin`), group-writable wherever you can write. `/var/www/board` holds a copy (not symlink, not group-writable). `/var/www/board/config.js` carries your 11-digit student number and the web server can read it.',
        promptTh: 'แปล: แตกไฟล์ลง /srv/board แค่ 1 ชั้น (sysadmin:sysadmin, กลุ่มเขียนได้ทุกจุดที่เจ้าของเขียนได้) → Copy เฉพาะหน้าเว็บ (frontend/.) ไป /var/www/board แบบห้ามกลุ่มเขียน (g-w) → สร้าง config.js จาก config.example.js ใส่รหัส 11 หลัก และให้ nginx อ่านได้ (644)',
        manTip: 'เช็กไฟล์ข้างใน archive ก่อนแตกด้วย <code>tar -tzf /home/public/labs/lab03mock/noticeboard.tar.gz</code>',
        pitfalls: ['ต้องมี <code>index.html</code> อยู่ที่ <code>/var/www/board/index.html</code> ตรงๆ เท่านั้น'],
      },
      {
        id: 'm3-4',
        section: 'D. Nginx Server Blocks (board.conf + status.conf)',
        num: '3.4',
        title: 'เขียน board.conf (default_server), status.conf, ปิด default.conf ด้วย mv, แล้ว reload',
        tldr: 'สูตรจำ: "ตรง server_name → ไปบล็อกนั้น | ไม่มีใครจอง → ไป default_server | ปิด default.conf ด้วย mv เป็น .disabled"',
        bullets: [
          ['board.conf', 'ใส่ listen 80 default_server; + แยก log /var/log/nginx/board.access.log & error.log'],
          ['status.conf', 'ใส่ listen 80; (ห้าม default_server!) + server_name status.int134.local; + root /var/www/status;'],
          ['หาคำตอบ M5', 'ลองลบ ; 1 ตัว → sudo nginx -t → จดคำใน [ ] (emerg) → ใส่ ; คืน!'],
        ],
        cmd: `sudo mv /etc/nginx/conf.d/default.conf /etc/nginx/conf.d/default.conf.disabled

sudo nano /etc/nginx/conf.d/board.conf
# server {
#     listen 80 default_server;
#     server_name board.int134.local practice lvmXXXXX lvmXXXXX.sit.kmutt.ac.th;
#     root /var/www/board;
#     index index.html;
#     access_log /var/log/nginx/board.access.log;
#     error_log  /var/log/nginx/board.error.log;
# }

sudo mkdir -p /var/www/status
echo '<h1>Machine is UP</h1>' | sudo tee /var/www/status/index.html
sudo nano /etc/nginx/conf.d/status.conf
# server {
#     listen 80;
#     server_name status.int134.local;
#     root /var/www/status;
#     index index.html;
# }

sudo nginx -t && sudo systemctl reload nginx`,
        verifyCmd: `curl -s -H 'Host: board.int134.local' http://localhost/ | head -n 3
curl -s -H 'Host: random.test' http://localhost/ | head -n 3
curl -s -H 'Host: status.int134.local' http://localhost/`,
        verifyGood: `board.int134.local และ random.test → Noticeboard
status.int134.local → Machine is UP`,
        verifyBad: `ได้ Welcome to nginx! หรือ 403/404 → เช็ก default.conf.disabled, root path และสั่ง reload!`,
        promptEn: '`/etc/nginx/conf.d/board.conf` serves `/var/www/board` with `board.access.log` & `board.error.log` under `/var/log/nginx/`. It answers to `board.int134.local`, the machine\'s own name, and any unclaimed name (`default_server`). A second site answers to `status.int134.local` only from `/var/www/status`. Package `default.conf` is out of service but still on disk.',
        promptTh: 'แปล: เขียน board.conf เสิร์ฟ /var/www/board แยก log ใน /var/log/nginx/ ให้ตอบชื่อ board.int134.local + ชื่อเครื่อง + ชื่ออื่นๆ (default_server), ทำเว็บที่สอง status.int134.local จาก /var/www/status, และปิด default.conf ด้วยการ rename (ห้ามลบ!)',
        manTip: '⚠️ ต้องพิมพ์ <code>exit</code> ออกจาก [practice] ก่อน แล้วค่อยรัน <code>curl -I http://127.0.0.1:10080/</code> บน VM หลัก (ถ้ารันข้างใน [practice] จะขึ้น Failed to connect!)',
        pitfalls: [
          'ลืมใส่ชื่อเครื่อง (<code>practice lvmXXXXX lvmXXXXX.sit.kmutt.ac.th</code>) ใน <code>server_name</code> ของ <code>board.conf</code> → FAIL ข้อ "answers to the machine\'s own name"!',
          'ใส่ <code>default_server</code> 2 ไฟล์พร้อมกัน → <code>nginx -t</code> error ทันที',
        ],
      },
    ],
    questions: [
      { key: 'M1', en: 'เวอร์ชัน nginx ที่ Ubuntu เสนอ (ก่อนเพิ่ม repo)', how: '<code>sudo apt update && apt-cache policy nginx</code> (3 ตัวเลข)', expected: '<code>1.24.0</code>' },
      { key: 'M2', en: 'เวอร์ชัน nginx ที่ติดตั้งตอนนี้', how: '<code>nginx -v</code> (3 ตัวเลข)', expected: '<code>1.30.4</code> (ดูจากเครื่องจริง)' },
      { key: 'M3', en: 'systemctl is-active nginx หลังลงทันที', how: 'รันก่อน start nginx', expected: '<code>inactive</code>' },
      { key: 'M4', en: 'user ที่ worker processes รันอยู่', how: '<code>ps -o user,pid,cmd -C nginx</code>', expected: '<code>nginx</code> (ไม่ใช่ www-data!)' },
      { key: 'M5', en: 'คำใน [ ] ตอนลบ ; 1 ตัวแล้ว nginx -t', how: 'ลบ ; → <code>sudo nginx -t</code> → ใส่ ; คืน', expected: '<code>emerg</code>' },
    ],
  },

  {
    id: 'mock2',
    navTitle: '📙 Mock Lab 2 (อ่านแค่ Systemd)',
    navDesc: 'อ.แจ้งว่าข้ามได้ · จำแค่โครงสร้าง .service ไปใช้ Part D',
    heading: 'Mock Lab 2 — สรุปเฉพาะส่วนที่ต้องใช้ต่อ (Systemd Unit)',
    subtitle: 'อาจารย์แจ้งว่า Mock 2 อาจไม่ต้องทำก็ได้ — แต่โครงสร้างไฟล์ .service นี้ใช้สร้าง API Service ใน Part D!',
    intro: 'หากเวลาน้อย ให้โฟกัสแค่ข้อ 2.1 ด้านล่าง (โครงสร้างไฟล์ .service + daemon-reload + journalctl) เพราะต้องใช้เขียนไฟล์ service ของ Node.js API ในข้อสอบจริง ส่วน nohup/trap เก็บไว้อ่านเสริมถ้ามีเวลาครับ',
    steps: [
      {
        id: 'm2-systemd',
        section: 'ส่วนสำคัญที่ใช้ในข้อสอบจริง (Part D)',
        num: '2.1',
        title: 'โครงสร้าง Systemd Unit File 3 ส่วน + คำสั่งควบคุม',
        tldr: 'สูตรจำ: "[Unit] คือชื่อ/ลำดับ · [Service] คือใครรัน/รันอะไร/ตายแล้วปลุก · [Install] คือให้ enable ตอนบูตได้"',
        anatomy: [
          ['[Unit]', 'Description= / After=', 't-blue'],
          ['[Service]', 'User= / ExecStart= / Restart=always', 't-green'],
          ['[Install]', 'WantedBy=multi-user.target', 't-purple'],
        ],
        bullets: [
          ['แก้ไฟล์ .service', 'ต้องรัน sudo systemctl daemon-reload ก่อนเสมอ'],
          ['เปิดใช้งาน', 'sudo systemctl enable --now <name> (เปิดทั้งบูต+ตอนนี้)'],
          ['ดู Log error', 'journalctl -u <name> -n 20 --no-pager'],
        ],
        cmd: `sudo nano /etc/systemd/system/int134-ticker.service
# [Unit]
# Description=INT134 Ticker Service
#
# [Service]
# User=sysadmin
# ExecStart=/srv/ticker/ticker.sh
# Restart=always
#
# [Install]
# WantedBy=multi-user.target

sudo systemctl daemon-reload
sudo systemctl enable --now int134-ticker`,
        verifyCmd: `systemctl is-enabled int134-ticker && systemctl is-active int134-ticker
journalctl -u int134-ticker -n 5 --no-pager`,
        verifyGood: `enabled / active และเห็น output ใน journalctl`,
        verifyBad: `Unit file has no installation config → ลืม [Install] WantedBy=multi-user.target`,
        promptEn: '`/etc/systemd/system/int134-ticker.service` has a `Description`, absolute `ExecStart`, runs as `sysadmin` (not root), restarts when it dies, and has `[Install]` so it can be enabled at boot and started now.',
        promptTh: 'แปล: เขียนไฟล์ systemd unit มี Description, ExecStart เป็น path เต็ม, รันในนาม sysadmin (ห้าม root), ตายแล้วรีสตาร์ทเอง, มี [Install] ให้ enable ตอนบูตได้ จากนั้น daemon-reload และ enable --now',
        manTip: 'ถ้าทำ Mock 2 เต็มๆ อย่าลืม: <code>nohup ... > ticker.out 2>&1 &</code> แล้ว <code>chmod g+r ticker.out</code>, <code>kill</code> default = <code>15</code>, ดักไม่ได้ = <code>9</code>',
        pitfalls: ['ลืม <code>daemon-reload</code> หลังแก้ไฟล์ unit', 'ลืม <code>User=sysadmin</code>'],
      },
    ],
    questions: [
      { key: 'M1', en: 'PPID ของ nohup หลังออกจาก shell', how: '<code>ps -o pid,ppid,cmd -C ticker.sh</code>', expected: '<code>1</code>' },
      { key: 'M2', en: 'is-active ก่อน start service', how: '<code>systemctl is-active int134-ticker</code>', expected: '<code>inactive</code>' },
      { key: 'M3', en: 'คำสั่งที่ systemd บอกให้รันหลังแก้ unit', how: 'ดู warning ใน <code>systemctl status</code>', expected: '<code>systemctl daemon-reload</code>' },
      { key: 'M4', en: 'เลข signal default ของ kill', how: '<code>kill -l</code> (SIGTERM)', expected: '<code>15</code>' },
      { key: 'M5', en: 'เลข signal ที่ดักจับไม่ได้', how: '<code>kill -l</code> (SIGKILL)', expected: '<code>9</code>' },
    ],
  },
];
