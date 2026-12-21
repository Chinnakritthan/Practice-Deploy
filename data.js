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
    id: 'mock4',
    navTitle: '📒 Mock Lab 4',
    navDesc: 'MySQL 8 · Node v24 · Prisma · board-api (3400) + M1–M5',
    heading: 'Mock Lab 4 — Deploy Backend and DBMS',
    subtitle: '13 Outcomes + M1–M5 · พอร์ต API: 3400 (นอกเครื่อง: 13400) · DB/User: board · Unit: board-api.service',
    intro: 'เตรียมไฟล์ก่อนเข้าเครื่องซ้อม (บน VM ปกติ): mkdir -p ~/int134/lab04mock && cp /home/public/labs/lab04mock/answers.yaml ~/int134/lab04mock/ แล้วแก้ใส่รหัส+ชื่อ จากนั้น int134 practice reset lab04mock && int134 practice lab04mock (เครื่องนี้มี nginx พอร์ต 80 และ /srv/board แตกไว้ให้เรียบร้อยแล้ว!)',
    steps: [
      {
        id: 'm4-a',
        section: 'A. The database server (MySQL 8)',
        num: '4.1',
        title: 'ติดตั้ง MySQL 8, เช็ก enabled/active และเช็กว่าฟังเฉพาะ 127.0.0.1:3306',
        tldr: 'สูตรจำ: "apt update → install mysql-server → เช็ก enabled/active → ss -tln ต้องเห็น 127.0.0.1:3306 (ห้ามเปิด UFW 3306!)"',
        bullets: [
          ['3 สถานะต้องครบ', 'installed (MySQL 8), enabled ตอนบูต, และ active ตอนนี้'],
          ['Localhost เท่านั้น', 'ss -tln ต้องเห็น 127.0.0.1:3306 (ไม่เปิดออก 0.0.0.0 และห้ามเปิดพอร์ต 3306 ใน UFW)'],
        ],
        cmd: `sudo apt update
sudo apt install -y mysql-server
sudo systemctl enable --now mysql`,
        verifyCmd: `systemctl is-enabled mysql && systemctl is-active mysql
sudo mysql -e "SELECT VERSION();"
ss -tln | grep 3306`,
        verifyGood: `enabled / active · VERSION() = 8.0.x · 127.0.0.1:3306`,
        verifyBad: `0.0.0.0:3306 หรือ inactive / disabled`,
        promptEn: 'MySQL 8 is installed, it starts at boot, and it is running now. Those are three different things. The database server answers on this machine only. It must not be on the network.',
        promptTh: 'แปล: ติดตั้ง MySQL 8 ให้เปิดตอนบูต (enabled) และทำงานตอนนี้ (active) โดยต้องฟังเฉพาะเครื่องตัวเองเท่านั้น (127.0.0.1:3306) ห้ามเปิดออกสู่เครือข่าย',
        manTip: 'เช็กสถานะ 3 อย่างแยกกัน: <code>dpkg-query -W mysql-server</code>, <code>systemctl is-enabled mysql</code>, <code>systemctl is-active mysql</code>',
        pitfalls: ['ห้ามรัน <code>sudo ufw allow 3306/tcp</code> เด็ดขาด'],
      },
      {
        id: 'm4-b',
        section: 'B. A database and a user of its own',
        num: '4.2',
        title: 'สร้าง DB board (utf8mb4) + User board@localhost แบบ RANDOM PASSWORD + GRANT เฉพาะ board.*',
        tldr: 'สูตรจำ: "CREATE DATABASE board utf8mb4 → CREATE USER \'board\'@\'localhost\' RANDOM PASSWORD (จดทันที!) → GRANT ALL ON board.*"',
        anatomy: [
          ['CREATE DATABASE board', 'CHARACTER SET utf8mb4', 't-blue'],
          ['CREATE USER \'board\'@\'localhost\'', 'IDENTIFIED BY RANDOM PASSWORD', 't-amber'],
          ['GRANT ALL PRIVILEGES', 'ON board.* TO \'board\'@\'localhost\'', 't-green'],
        ],
        bullets: [
          ['จดรหัสผ่านทันที!', 'RANDOM PASSWORD โชว์แค่ครั้งเดียวใน terminal ห้ามปิดก่อนจด!'],
          ['เช็กเพื่อตอบ M1', 'ล็อกอินด้วย mysql -u board -p แล้วรัน SHOW DATABASES; (จะเห็นแค่ 3 DB ไม่เห็น mysql!)'],
        ],
        cmd: `sudo mysql -e "CREATE DATABASE board CHARACTER SET utf8mb4;"
sudo mysql -e "CREATE USER 'board'@'localhost' IDENTIFIED BY RANDOM PASSWORD;"
# ⚠️ หยุด! จดรหัสผ่าน 20 ตัวที่โชว์ออกมาทันที (มันโชว์ครั้งเดียว!)
sudo mysql -e "GRANT ALL PRIVILEGES ON board.* TO 'board'@'localhost';"`,
        verifyCmd: `sudo mysql -e "SHOW GRANTS FOR 'board'@'localhost';"
# ล็อกอินเป็น board จริงๆ (ใส่รหัสที่จดไว้) เพื่อเช็ก + หาคำตอบ M1:
mysql -u board -p -e "SHOW DATABASES;"`,
        verifyGood: `SHOW DATABASES เห็น 3 ชื่อ: information_schema, performance_schema, board (จดไปตอบ M1!)`,
        verifyBad: `เห็น database 'mysql' → เผลอให้สิทธิ์ *.*! หรือ Access denied → จดรหัสผิด`,
        promptEn: 'A database called `board`, holding the character set that can store any character, and a user `\'board\'@\'localhost\'` that owns nothing else. Let the server generate the password rather than inventing one. Grant that user rights on `board` and on no other database.',
        promptTh: 'แปล: สร้างฐานข้อมูลชื่อ board ใช้ utf8mb4, สร้าง user \'board\'@\'localhost\' โดยให้ MySQL สุ่มรหัสผ่านเอง (RANDOM PASSWORD) และให้สิทธิ์เฉพาะบนฐานข้อมูล board เท่านั้น',
        manTip: 'ถ้าลืมจดรหัส ให้สุ่มใหม่ด้วย <code>sudo mysql -e "ALTER USER \'board\'@\'localhost\' IDENTIFIED BY RANDOM PASSWORD;"</code>',
        pitfalls: ['ห้ามใส่รหัสผ่านใน <code>answers.yaml</code> เด็ดขาด! เก็บไว้เฉพาะใน <code>.env</code>'],
      },
      {
        id: 'm4-c',
        section: 'C. The application (Node.js v24 + npm ci + .env + Prisma)',
        num: '4.3',
        title: 'ลง Node.js v24 → npm ci → สร้าง .env (600 + encode รหัส!) → prisma migrate deploy + generate',
        tldr: 'สูตรจำ: "NodeSource node_24.x → npm ci → chmod 600 .env → URL-encode รหัส 1 ครั้ง → prisma migrate deploy + prisma generate → เช็กตาราง (M2)"',
        anatomy: [
          ['npm ci', 'ยึดตาม package-lock.json', 't-blue'],
          ['chmod 600 .env', 'เจ้าของอ่านคนเดียว', 't-red'],
          ['urllib.parse.quote', 'encode รหัส DB 1 ครั้ง', 't-amber'],
          ['migrate deploy + generate', 'สร้างตาราง + สร้าง Client', 't-green'],
        ],
        bullets: [
          ['ทำไมต้อง Node v24?', 'Ubuntu repo มีแค่ v18 (เก่าเกิน!) โจทย์ต้องการ v22+ → ลง v24 (node_24.x) ไปเลย'],
          ['ค่าใน .env (Mock 4)', 'STUDENT_ID=<11 หลัก>, PORT=3400, HOST=0.0.0.0, DATABASE_URL="mysql://board:<ENCODED>@127.0.0.1:3306/board"'],
          ['หาคำตอบ M2', 'หลัง migrate deploy ลอง SHOW TABLES; ใน DB board จะเห็นตารางที่ 2 ชื่อ _prisma_migrations!'],
        ],
        cmd: `# 1. เพิ่ม NodeSource v24 repo + ติดตั้ง nodejs
curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | sudo gpg --dearmor -o /usr/share/keyrings/nodesource.gpg
sudo chmod 644 /usr/share/keyrings/nodesource.gpg
echo "deb [signed-by=/usr/share/keyrings/nodesource.gpg] https://deb.nodesource.com/node_24.x nodistro main" | sudo tee /etc/apt/sources.list.d/nodesource.list
sudo apt update && sudo apt install -y nodejs

# 2. ลง dependencies ด้วย npm ci (ห้าม npm install!)
cd /srv/board/backend
npm ci

# 3. สร้าง .env และล็อกสิทธิ์ 600 ทันทีก่อนกรอกรหัส!
cp .env.example .env && chmod 600 .env

# 4. URL-encode รหัสผ่าน MySQL (ทำ 1 ครั้งเท่านั้น!)
python3 -c 'import sys,urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' 'วางรหัสผ่านดิบตรงนี้'

# 5. แก้ .env ใส่ DATABASE_URL (รหัสที่ encode แล้ว), STUDENT_ID, PORT=3400, HOST=0.0.0.0
nano .env

# 6. รัน migration ลง DB + สร้าง Prisma Client (2 คำสั่ง!)
npx prisma migrate deploy
npx prisma generate`,
        verifyCmd: `node -v && ls -l /srv/board/backend/.env
mysql -u board -p board -e "SHOW TABLES;"`,
        verifyGood: `v24.x.x · .env เป็น -rw------- sysadmin · SHOW TABLES เห็นตารางแอป + _prisma_migrations (คำตอบ M2!)`,
        verifyBad: `P1012/P1013 → ลืม encode รหัส! | P3014 → เผลอรัน migrate dev แทน migrate deploy!`,
        promptEn: 'Node.js 22 or newer is installed. Dependencies installed from recorded versions (`npm ci`). `/srv/board/backend/.env` belongs to you, nobody else can read it (600), names your 11-digit student ID, port `3400`, `HOST=0.0.0.0`, and `board` DB. Apply migration and generate Prisma client.',
        promptTh: 'แปล: ลง Node.js v22+ (ลง v24 ไปเลย), ลงแพ็กเกจด้วย npm ci, สร้าง .env สิทธิ์ 600 ใส่รหัส 11 หลัก / PORT=3400 / HOST=0.0.0.0 / DATABASE_URL ของ DB board (ต้อง URL-encode รหัสผ่าน!), แล้วรัน prisma migrate deploy + prisma generate',
        manTip: 'เช็กชื่อไฟล์ entry point ใน <code>/srv/board/backend</code> ด้วย <code>ls -la</code> และ <code>cat package.json</code> ก่อนไปทำ Part D!',
        pitfalls: [
          'ลืม URL-encode รหัสผ่าน หรือเผลอ encode ซ้ำ 2 รอบ',
          'ใช้ <code>npm install</code> แทน <code>npm ci</code> (FAIL เงื่อนไข recorded versions!)',
        ],
      },
      {
        id: 'm4-d',
        section: 'D. The service (board-api.service) & ทดสอบ API',
        num: '4.4',
        title: 'เขียน board-api.service → daemon-reload → จด M3 → enable --now → โพสต์ Notice 1 อัน',
        tldr: 'สูตรจำ: "เขียน .service (User=sysadmin) → daemon-reload → จด is-enabled (M3=disabled!) → enable --now → ลองรัน node ซ้อนเพื่อจด M4 (EADDRINUSE!) → POST notice + DELETE ซ้ำ 2 ครั้งจด M5!"',
        bullets: [
          ['จด M3 ก่อน enable!', 'หลัง daemon-reload ก่อน enable ให้รัน systemctl is-enabled board-api (ได้ disabled)'],
          ['จด M4 (รันซ้อน)', 'พอ service รันอยู่ ลองพิมพ์ node server.js (หรือชื่อไฟล์จริง) จะพังด้วยโค้ด EADDRINUSE'],
          ['ต้องมี Notice ใน DB!', 'โจทย์สั่งให้เพิ่ม notice ผ่าน API โดย author = รหัสนักศึกษา 11 หลักของคุณ (ห้ามลบอันนี้ทิ้ง!)'],
        ],
        cmd: `# เช็กชื่อไฟล์เริ่มต้นก่อน (เช่น server.js หรือ src/index.js):
ls -la /srv/board/backend && cat /srv/board/backend/package.json

sudo nano /etc/systemd/system/board-api.service
# เนื้อหา (แก้ชื่อไฟล์ให้ตรงกับ package.json):
# [Unit]
# Description=INT134 Board API
# After=network-online.target mysql.service
#
# [Service]
# User=sysadmin
# WorkingDirectory=/srv/board/backend
# EnvironmentFile=/srv/board/backend/.env
# ExecStart=/usr/bin/node /srv/board/backend/server.js
# Restart=always
# RestartSec=5
#
# [Install]
# WantedBy=multi-user.target

sudo systemctl daemon-reload
systemctl is-enabled board-api      # ⚠️ จดคำตอบ M3 (disabled!)
sudo systemctl enable --now board-api

# ทดสอบ API + โพสต์ notice ของคุณเข้า DB (author = รหัส 11 หลัก!):
curl -s http://127.0.0.1:3400/api/health
curl -s -X POST -H 'Content-Type: application/json' \\
  -d '{"title":"Exam Ready","body":"Hello INT134","author":"ใส่รหัส11หลักของคุณ"}' \\
  http://127.0.0.1:3400/api/notices

# หาคำตอบ M4 (รันซ้อนขณะ service ทำงาน → ดู error code ตัวพิมพ์ใหญ่ เช่น EADDRINUSE):
cd /srv/board/backend && node server.js

# หาคำตอบ M5 (สร้างตัวทดลอง 1 อัน แล้วสั่ง DELETE id นั้น 2 รอบติดกัน ดูเลข HTTP status 2 ตัว!):
# curl -i -X DELETE http://127.0.0.1:3400/api/notices/<id_ตัวทดลอง> | head -n 1`,
        verifyCmd: `systemctl is-enabled board-api && systemctl is-active board-api
ss -tln | grep 3400
curl -s http://127.0.0.1:3400/api/notices`,
        verifyGood: `enabled / active · 0.0.0.0:3400 · /api/notices คืน JSON ที่มี notice ของรหัสนักศึกษาคุณอยู่!`,
        verifyBad: `Active: activating / failed → ดู error จริงด้วย journalctl -u board-api -n 30 --no-pager`,
        promptEn: '`/etc/systemd/system/board-api.service` runs your app as you (not root), restarts on death, enabled & active. Listening on `3400`, API answers, and a notice with your 11-digit student number as author is added via the API.',
        promptTh: 'แปล: เขียนไฟล์ board-api.service รันในนาม sysadmin, ตายแล้วปลุกเอง, เปิดทั้ง enabled และ active, ฟังพอร์ต 3400, ตอบ health/notices ได้ และต้องโพสต์ notice 1 อันที่ author เป็นรหัส 11 หลักผ่าน API',
        manTip: 'เช็กชื่อ field JSON ที่ API รับได้โดยดูโค้ดใน <code>/srv/board/backend</code> (เช่น <code>grep -n notices /srv/board/backend/*.js</code>)',
        pitfalls: [
          'ตอนทดลอง DELETE 2 รอบเพื่อตอบ M5 <strong>อย่าลบ notice ตัวจริงที่มีรหัสนักศึกษาของคุณทิ้ง!</strong> ให้สร้างอีกอันแยกไว้ทดลองลบ (หรือโพสต์ใหม่ทีหลัง)',
        ],
      },
      {
        id: 'm4-e',
        section: 'E. Reachable from outside (UFW 3400 + รักษาพอร์ต 80)',
        num: '4.5',
        title: 'เปิดพอร์ต 3400 ใน UFW (ยังคงพอร์ต 80 และ 22 ไว้) แล้ว exit ออกไปเทสต์พอร์ต 13400 & 10080',
        tldr: 'สูตรจำ: "sudo ufw allow 3400/tcp → exit ออกมา VM หลัก → เช็กทั้ง 13400 (API) และ 10080 (เว็บ)"',
        bullets: [
          ['ห้ามทำพอร์ต 80 พัง!', 'โจทย์ตรวจว่าเว็บจาก Class 3 บนพอร์ต 80 (10080) ยังต้องตอบได้เหมือนเดิม'],
          ['เทสต์จาก VM นอกเครื่องซ้อม', 'exit ออกมาก่อนแล้วค่อย curl http://127.0.0.1:13400/api/health'],
        ],
        cmd: `sudo ufw allow 3400/tcp
sudo ufw status verbose

# พิมพ์ exit ออกมาบน VM หลัก แล้วเช็กทั้ง 2 พอร์ต + รันตัวตรวจ:
exit
curl -s http://127.0.0.1:13400/api/health
curl -I http://127.0.0.1:10080/
int134 check lab04mock`,
        verifyCmd: `curl -s http://127.0.0.1:13400/api/health
curl -I http://127.0.0.1:10080/`,
        verifyGood: `13400 ตอบ JSON ok:true และ 10080 ตอบ HTTP/1.1 200 OK`,
        verifyBad: `13400 ค้าง (ลืม ufw allow 3400/tcp) หรือ Connection refused (HOST ใน .env ยังเป็น 127.0.0.1 แทน 0.0.0.0)`,
        promptEn: 'The firewall lets `3400` through, and the API answers from outside (`http://127.0.0.1:13400/`). The site from class 3 still answers on port 80.',
        promptTh: 'แปล: เปิด UFW ให้พอร์ต 3400 ผ่านเพื่อให้ภายนอกเข้าถึง API ได้ที่พอร์ต 13400 และหน้าเว็บพอร์ต 80 (10080) ยังต้องเข้าได้ตามเดิม',
        manTip: 'ถ้า curl 13400 ขึ้น Connection refused ให้เช็ก <code>ss -tln | grep 3400</code> ว่าฟังที่ <code>0.0.0.0:3400</code> หรือยัง (Mock 4 ต้องใช้ <code>HOST=0.0.0.0</code> ก่อน ส่วน Mock 5 ค่อยเปลี่ยนกลับเป็น <code>127.0.0.1</code>!)',
        pitfalls: ['ลืมเปลี่ยน <code>HOST=0.0.0.0</code> ใน <code>.env</code> ของ Mock 4 (ค่าเดิมในตัวอย่างคือ <code>127.0.0.1</code> ทำให้ข้างนอกเข้าพอร์ต 13400 ไม่ได้!)'],
      },
    ],
    questions: [
      { key: 'M1', en: 'ล็อกอินเป็น user board แล้ว SHOW DATABASES เห็น DB อะไรบ้าง (1 ชื่อต่อบรรทัด)', how: '<code>mysql -u board -p -e "SHOW DATABASES;"</code>', expected: '<code>information_schema</code><br><code>performance_schema</code><br><code>board</code>' },
      { key: 'M2', en: 'หลัง migrate มี 2 ตาราง ตารางที่สองชื่ออะไร?', how: '<code>mysql -u board -p board -e "SHOW TABLES;"</code>', expected: '<code>_prisma_migrations</code>' },
      { key: 'M3', en: 'หลัง daemon-reload ก่อน enable ค่า systemctl is-enabled board-api พิมพ์อะไร?', how: 'รันก่อนสั่ง <code>enable</code>', expected: '<code>disabled</code>' },
      { key: 'M4', en: 'ขณะ service รันอยู่ ลองรันแอปซ้อนด้วยมือ Node พิมพ์ error code อะไร?', how: '<code>node server.js</code> ขณะ service รันอยู่', expected: '<code>EADDRINUSE</code>' },
      { key: 'M5', en: 'ลบ notice เดิมซ้ำ 2 ครั้งผ่าน API ได้ status code 2 ตัวเรียงตามลำดับคืออะไร?', how: '<code>curl -i -X DELETE http://127.0.0.1:3400/api/notices/&lt;id&gt;</code> 2 รอบ', expected: 'เช่น <code>204 404</code> หรือ <code>200 404</code> (ดูจากจอจริง!)' },
    ],
  },

  {
    id: 'mock5',
    navTitle: '📕 Mock Lab 5',
    navDesc: 'Reverse Proxy · ปิด 3400 · HTTPS/TLS (443) + M1–M5',
    heading: 'Mock Lab 5 — Reverse Proxy, Integration and TLS',
    subtitle: '9 Outcomes + M1–M5 · พอร์ต: 80→10080 · 443→10443 · ปิด 3400 (13400)!',
    intro: 'เตรียมไฟล์ก่อนเข้าเครื่องซ้อม (บน VM ปกติ): mkdir -p ~/int134/lab05mock && cp /home/public/labs/lab05mock/answers.yaml ~/int134/lab05mock/ แล้วแก้ใส่รหัส+ชื่อ จากนั้น int134 practice reset lab05mock && int134 practice lab05mock (เครื่องนี้มีทั้งเว็บพอร์ต 80 + API พอร์ต 3400 + MySQL ทำงานอยู่แล้ว งานเราคือเอา Nginx มาบังหน้า API → ปิดประตู 3400 → ใส่ HTTPS 443!)',
    steps: [
      {
        id: 'm5-a',
        section: 'A. The proxy (จด M1 ก่อน → ใส่ location /api/ + 4 headers → จด M2)',
        num: '5.1',
        title: 'จด M1 ก่อนทำ! → เพิ่ม location /api/ พร้อม 4 proxy headers ใน board.conf → reload → จด M2',
        tldr: 'สูตรจำ: "ยิง /api/health พอร์ต 80 จด M1 (404) ก่อน! → ใส่ location /api/ { proxy_pass 127.0.0.1:3400 + 4 proxy_set_header } → reload → ยิง /api/notices ดู log API จด M2!"',
        anatomy: [
          ['Host $host', 'ชื่อโดเมนเดิม', 't-blue'],
          ['X-Real-IP $remote_addr', 'IP จริงลูกค้า', 't-green'],
          ['X-Forwarded-For $proxy_add_x_forwarded_for', 'สายส่งต่อ IP', 't-cyan'],
          ['X-Forwarded-Proto $scheme', 'http หรือ https', 't-purple'],
        ],
        bullets: [
          ['⚠️ ทำก่อนแก้ nginx!', 'รัน curl -i http://localhost/api/health ก่อนเขียน proxy เพื่อจดเลข status (404) ตอบ M1!'],
          ['4 Headers ต้องอยู่ใน location /api/', 'ห้ามไปวางนอก block เพราะ nginx จะไม่ส่งให้ proxy!'],
          ['ห้ามใส่ / ท้าย 3400', 'proxy_pass http://127.0.0.1:3400; (ไม่มี / ท้าย → ส่ง /api/notices ไปให้ API เต็มๆ)'],
        ],
        cmd: `# ⚠️ 1. เช็กก่อนเขียน proxy เพื่อจดคำตอบ M1 (ได้ 404)!
curl -i http://localhost/api/health | head -n 1

# 2. ดูไฟล์ config ที่มีอยู่แล้วใน /etc/nginx/conf.d/ แล้วเพิ่ม location /api/ เข้าไป:
ls /etc/nginx/conf.d/
sudo nano /etc/nginx/conf.d/board.conf
# เพิ่มเข้าไปใน server { ... }:
#     location /api/ {
#         proxy_pass http://127.0.0.1:3400;
#         proxy_http_version 1.1;
#         proxy_set_header Host              $host;
#         proxy_set_header X-Real-IP         $remote_addr;
#         proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
#         proxy_set_header X-Forwarded-Proto $scheme;
#     }

sudo nginx -t && sudo systemctl reload nginx

# 3. ทดสอบผ่านพอร์ต 80 แล้วอ่าน log ของ API เพื่อจดคำตอบ M2 (method และ path เช่น GET /api/notices):
curl -s http://localhost/api/health
curl -s http://localhost/api/notices
journalctl -u board-api -n 5 --no-pager`,
        verifyCmd: `curl -s http://localhost/api/health
curl -s http://localhost/api/notices | head -c 120
systemctl is-enabled board-api && systemctl is-active board-api`,
        verifyGood: `/api/health และ /api/notices ตอบ JSON 200 OK ผ่านพอร์ต 80 · board-api ยัง enabled/active`,
        verifyBad: `404 จาก /api/health หลัง reload → เผลอใส่ / ท้าย http://127.0.0.1:3400/;!`,
        promptEn: 'A `location /api/` passes requests to the API on this machine with 4 headers inside the proxy location (Host, X-Real-IP, X-Forwarded-For, X-Forwarded-Proto). `/api/health` and `/api/notices` answer on port 80 while `board-api` stays enabled and running.',
        promptTh: 'แปล: เพิ่ม location /api/ ส่งต่อคำขอไปที่ API (127.0.0.1:3400) พร้อมใส่ 4 proxy_set_header ไว้ข้างใน block เดียวกัน เพื่อให้ /api/health และ /api/notices ตอบได้ผ่านพอร์ต 80 โดย board-api ยัง enabled และ active',
        manTip: 'จดบรรทัดใน <code>journalctl -u board-api -n 5</code> ที่แสดง method + path (เช่น <code>GET /api/notices</code>) ไว้ตอบ <strong>M2</strong> ทันที!',
        pitfalls: [
          'ลืมยิง <code>/api/health</code> ก่อนทำ proxy ทำให้ตอบ <code>M1</code> ไม่ได้ (ต้องตอบเลข status ที่ได้ตอนยังไม่มี proxy = <code>404</code>)',
          'ใส่ <code>/</code> ท้าย <code>proxy_pass http://127.0.0.1:3400/;</code> ทำให้ nginx ตัด <code>/api/</code> ทิ้งแล้ว API ตอบ 404',
        ],
      },
      {
        id: 'm5-b',
        section: 'B. The page and its origin (/var/www/board/config.js)',
        num: '5.2',
        title: 'แก้ /var/www/board/config.js ให้เรียก API ผ่าน path เดียวกัน (/api) ไม่ใช่ URL แยกพอร์ต',
        tldr: 'สูตรจำ: "แก้ URL ใน config.js จาก http://...:3400/api/... ให้เหลือแค่ path ขึ้นต้นด้วย /api/... (same-origin ไม่ติด CORS!)"',
        bullets: [
          ['ดูไฟล์ก่อนแก้เสมอ', 'cat /var/www/board/config.js และ config.example.js เพื่อดูชื่อ key ที่แท้จริง'],
          ['Same-origin', 'เปลี่ยนจาก http://...:3400/api... ให้เป็นแค่ path เช่น "/api" หรือ "/api/notices" (ไม่มี http:// และไม่มีพอร์ต!)'],
        ],
        cmd: `cat /var/www/board/config.js
cat /var/www/board/config.example.js
sudo nano /var/www/board/config.js
# แก้ค่า URL ของ API ให้เป็น path บนเซิร์ฟเวอร์นี้ เช่น "/api" (หรือ "/api/notices" ตามที่ config.js เดิมใช้)`,
        verifyCmd: `cat /var/www/board/config.js`,
        verifyGood: `URL ของ API ขึ้นต้นด้วย /api... ไม่มี http:// และไม่มี :3400 หรือ :13400 หลงเหลืออยู่`,
        verifyBad: `ยังมี http://... หรือ :3400 อยู่ใน config.js`,
        promptEn: 'The page asks its own origin for data. Its configuration must name the API by a path on this server, not by an address of its own.',
        promptTh: 'แปล: แก้ /var/www/board/config.js ให้หน้าเว็บเรียก API ด้วย path บน origin เดียวกัน (เช่น /api/...) ห้ามใส่ http://... หรือเลขพอร์ตแยก',
        manTip: 'เช็กสิทธิ์ไฟล์หลังแก้ให้ยังอ่านได้ (<code>644</code>) และไม่ group-writable!',
        pitfalls: ['แก้ผิดไฟล์ไปแก้ใน <code>/srv/board/frontend/</code> แต่ลืมแก้ใน <code>/var/www/board/config.js</code>'],
      },
      {
        id: 'm5-c',
        section: 'C. Closing the door (ล็อก API ไว้ 127.0.0.1 + ปิดพอร์ต 3400 ใน UFW)',
        num: '5.3',
        title: 'เปลี่ยน HOST=127.0.0.1 ใน .env → restart board-api → ลบกฎ 3400/tcp ออกจาก UFW',
        tldr: 'สูตรจำ: "HOST=127.0.0.1 → restart board-api → sudo ufw delete allow 3400/tcp → เช็ก ss -tln + ufw status"',
        bullets: [
          ['ปิด 2 ชั้น!', 'ชั้นที่ 1: ตัวแอปฟังแค่ 127.0.0.1:3400 · ชั้นที่ 2: ลบกฎ 3400/tcp ออกจาก UFW'],
          ['อย่าลืม restart!', 'แก้ .env แล้วต้อง sudo systemctl restart board-api ไม่งั้นยังฟัง 0.0.0.0 อยู่!'],
        ],
        cmd: `nano /srv/board/backend/.env     # แก้ HOST=127.0.0.1
sudo systemctl restart board-api
sudo ufw delete allow 3400/tcp`,
        verifyCmd: `ss -tln | grep 3400
sudo ufw status verbose
curl -s http://localhost/api/health`,
        verifyGood: `ss -tln แสดง 127.0.0.1:3400 (ไม่ใช่ 0.0.0.0:3400!) · UFW ไม่มี 3400/tcp · localhost/api/health ยังตอบ 200 OK!`,
        verifyBad: `ยังเห็น 0.0.0.0:3400 (ลืม restart board-api!) หรือยังมี 3400/tcp ใน ufw status`,
        promptEn: 'The API listens on this machine only. The firewall no longer opens the API\'s port, and nothing answers on it from outside.',
        promptTh: 'แปล: ทำให้ API ฟังแค่ 127.0.0.1 เท่านั้น และปิดพอร์ต 3400 ใน UFW เพื่อให้คนข้างนอกเข้า API ได้ผ่าน Nginx ช่องทางเดียวเท่านั้น',
        manTip: 'หลังทำเสร็จและ <code>exit</code> ออกไปบน VM หลัก ให้รัน <code>curl --connect-timeout 5 http://127.0.0.1:13400/api/health</code> แล้วจดบรรทัด error ที่ curl พิมพ์ไว้ตอบ <strong>M5</strong>!',
        pitfalls: ['ลืม <code>sudo systemctl restart board-api</code> หลังแก้ <code>HOST=127.0.0.1</code>'],
      },
      {
        id: 'm5-d',
        section: 'D & E. TLS (HTTPS 443 + Redirect HTTP 80 → HTTPS + เปิด UFW 443)',
        num: '5.4',
        title: 'สร้าง Self-Signed Cert (key 600) → จด M3 → ตั้ง Nginx 443 ssl + Redirect 80→HTTPS (308) → เปิด UFW 443',
        tldr: 'สูตรจำ: "openssl สร้าง .key/.crt → chmod 600 .key → จด SHA-256 (M3!) → ย้ายเว็บ+proxy ไป listen 443 ssl → พอร์ต 80 ใส่ return 308 https://$host$request_uri; (M4=308!) → ufw allow 443/tcp"',
        anatomy: [
          ['chmod 600 board.key', 'Private key ห้ามคนอื่นอ่าน!', 't-red'],
          ['listen 443 ssl default_server;', 'รับ HTTPS + ssl_certificate/key', 't-green'],
          ['return 308 https://$host$request_uri;', 'ส่ง HTTP 80 → HTTPS (คง POST!)', 't-amber'],
          ['ufw allow 443/tcp', 'เปิดพอร์ต HTTPS', 't-cyan'],
        ],
        bullets: [
          ['ทำไมต้อง 308 (ไม่ใช่ 301)?', '308 Permanent Redirect รักษา HTTP method (POST/DELETE ไม่เพี้ยนเป็น GET!) และจด 308 ไว้ตอบ M4!'],
          ['สิทธิ์ของ key สำคัญมาก!', 'board.key ต้อง chmod 600 (root อ่านคนเดียว) ส่วน board.crt เป็น 644'],
          ['ทดสอบจาก VM ข้างนอก', 'ใช้ curl -sk https://127.0.0.1:10443/ (-k = ยอมรับ self-signed cert) และจด error ของ 13400 ตอบ M5!'],
        ],
        cmd: `# 1. สร้าง Self-Signed Certificate (มีให้ใน Reference ท้ายข้อสอบ!)
sudo openssl req -x509 -newkey rsa:2048 -nodes -days 365 \\
  -keyout /etc/ssl/private/board.key \\
  -out    /etc/ssl/certs/board.crt \\
  -subj   "/CN=board.int134.local"

sudo chmod 600 /etc/ssl/private/board.key
sudo chmod 644 /etc/ssl/certs/board.crt

# ⚠️ จด SHA-256 fingerprint (32 คู่ hex หลังเครื่องหมาย =) ไว้ตอบ M3!
openssl x509 -in /etc/ssl/certs/board.crt -noout -fingerprint -sha256

# 2. แก้ /etc/nginx/conf.d/board.conf ให้มี 2 server block (พอร์ต 80 redirect + พอร์ต 443 ssl เสิร์ฟเว็บ+proxy):
sudo nano /etc/nginx/conf.d/board.conf
# server {
#     listen 80 default_server;
#     server_name board.int134.local practice lvmXXXXX lvmXXXXX.sit.kmutt.ac.th;
#     return 308 https://$host$request_uri;
# }
#
# server {
#     listen 443 ssl default_server;
#     server_name board.int134.local practice lvmXXXXX lvmXXXXX.sit.kmutt.ac.th;
#
#     ssl_certificate     /etc/ssl/certs/board.crt;
#     ssl_certificate_key /etc/ssl/private/board.key;
#
#     root /var/www/board;
#     index index.html;
#
#     access_log /var/log/nginx/board.access.log;
#     error_log  /var/log/nginx/board.error.log;
#
#     location /api/ {
#         proxy_pass http://127.0.0.1:3400;
#         proxy_http_version 1.1;
#         proxy_set_header Host              $host;
#         proxy_set_header X-Real-IP         $remote_addr;
#         proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
#         proxy_set_header X-Forwarded-Proto $scheme;
#     }
# }

# 3. เปิดพอร์ต 443 ใน UFW แล้วเช็ก + reload nginx
sudo ufw allow 443/tcp
sudo nginx -t && sudo systemctl reload nginx

# 4. เช็ก M4 (ดูเลข status ของพอร์ต 80 เช่น 308):
curl -I http://localhost/ | head -n 1

# 5. exit ออกไปบน VM หลัก เพื่อเทสต์ HTTPS 10443 + หาคำตอบ M5 (พอร์ต 13400 ที่ปิดไปแล้ว!):
exit
curl -skI https://127.0.0.1:10443/ | head -n 1
curl -sk  https://127.0.0.1:10443/api/health
curl --connect-timeout 5 http://127.0.0.1:13400/api/health   # ⚠️ จดบรรทัดที่ curl พิมพ์ไว้ตอบ M5!`,
        verifyCmd: `# ข้างใน practice:
ls -l /etc/ssl/private/board.key && sudo ufw status verbose
# ข้างนอก (หลัง exit):
curl -skI https://127.0.0.1:10443/
curl -sk https://127.0.0.1:10443/api/health`,
        verifyGood: `board.key เป็น -rw------- (600) · UFW เปิด 22, 80, 443 (ไม่มี 3400!) · 10443 ตอบ 200 OK ทั้งหน้าเว็บและ /api/health · 80 ตอบ 308 → https://`,
        verifyBad: `10443 ค้าง → ลืม ufw allow 443/tcp! | 80 ตอบ 200 แทน 308 → ลืมใส่ return 308 ใน block พอร์ต 80!`,
        promptEn: 'A certificate and key (mode 600) are configured, site answers over https, firewall allows https, plain http redirects to https, and both site & API answer over https from outside (`10443`).',
        promptTh: 'แปล: สร้างใบรับรอง TLS (key สิทธิ์ 600), ตั้ง Nginx พอร์ต 443 ssl, เปิด UFW พอร์ต 443, ส่งต่อ HTTP พอร์ต 80 ไป HTTPS (308), และเข้าทั้งหน้าเว็บและ /api/ ผ่าน https พอร์ต 10443 จากภายนอกได้',
        manTip: 'ถ้าตอนทดสอบบนเบราว์เซอร์หรือ curl เจอเตือนใบรับรอง self-signed ให้ใช้ <code>curl -k</code> (ไม่ตรวจสอบ CA)',
        pitfalls: [
          'ลืม <code>sudo chmod 600 /etc/ssl/private/board.key</code> → FAIL ข้อ "the key is readable by nobody else"',
          'ลืม <code>sudo ufw allow 443/tcp</code> → เทสต์ในเครื่องได้แต่ข้างนอก (<code>10443</code>) ค้าง!',
          'ลืมใส่ <code>location /api/</code> ใน block พอร์ต 443 (ย้ายไปแต่หน้าเว็บ ลืมย้าย proxy!)',
        ],
      },
    ],
    questions: [
      { key: 'M1', en: 'ก่อนเขียน proxy ยิงพอร์ต 80 ไปที่ /api/health ได้เลข status อะไร?', how: '<code>curl -i http://localhost/api/health</code> ก่อนทำ proxy', expected: '<code>404</code>' },
      { key: 'M2', en: 'หลัง proxy ทำงาน ยิง /api/notices ผ่าน proxy แล้ว API บันทึกอะไรใน log?', how: '<code>journalctl -u board-api -n 5</code> (method และ path)', expected: '<code>GET /api/notices</code> (ดูจาก log จริง!)' },
      { key: 'M3', en: 'SHA-256 fingerprint ของ certificate (32 คู่ hex)', how: '<code>openssl x509 -in /etc/ssl/certs/board.crt -noout -fingerprint -sha256</code>', expected: 'ชุด <code>AA:BB:CC:...</code> (เฉพาะค่าหลัง <code>=</code>)' },
      { key: 'M4', en: 'หลังทำ HTTP→HTTPS redirect พอร์ต 80 ตอบด้วย status code เลขอะไร?', how: '<code>curl -I http://localhost/</code>', expected: '<code>308</code> (หรือ <code>301</code> ตามที่คุณตั้ง)' },
      { key: 'M5', en: 'จาก VM นอกเครื่องซ้อม ยิงพอร์ต 13400 หลังปิดแล้ว curl พิมพ์บรรทัดว่าอะไร?', how: '<code>curl --connect-timeout 5 http://127.0.0.1:13400/api/health</code> (บน VM หลัก)', expected: 'ก๊อปบรรทัด <code>curl: (...) ...</code> ที่ขึ้นจริงมาวาง!' },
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
