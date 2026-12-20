# INT134 System Deployment — Conceptual Study & Verification Guide

เว็บสรุปวิธีคิด การแปลโจทย์ ที่มาของคำสั่ง และวิธีเช็กผลด้วยตัวเองสำหรับสอบปฏิบัติวิชา **INT134 System Deployment (Ubuntu 24.04 Noble)**

## เนื้อหาในเว็บ
- **ภาพรวม & กลยุทธ์ห้องสอบ (Closed Book):** วิธีใช้ `man`, แพทเทิร์น 3 ขั้นตอนลง Vendor Repo, ตารางวินิจฉัยปัญหา
- **Mock Lab 1:** Accounts (`useradd -m`, `usermod -aG`), Shared Directory (`setgid 2775`, `sudo -u`), Packages (`jq`, `at`), Service (`atd`), Shell (`~/.bashrc`) + `M1–M5`
- **Mock Lab 2:** Processes (`nohup`, `chmod g+r`), Signals (`trap`, `15` vs `9`), Systemd Unit (`int134-ticker.service`, `daemon-reload`, `journalctl`) + `M1–M5`
- **Mock Lab 3:** Deploy Static Web (`nginx.org`, `ufw`, Unpack `--strip-components=1`, Virtual Hosts, `default_server`, disabling `default.conf`) + ครบ 26 เช็ก & `M1–M5`
- **ชุดเน้นพิเศษจากอาจารย์:** Unpack & Permissions, Nginx ล่าสุดจาก `nginx.org`, MySQL 8, Node.js v24+, และ Firewall (`ufw`)

## เปิดผ่าน GitHub Pages
เปิด **Settings → Pages → Build and deployment → Source: Deploy from a branch (`main` / `/ (root)`)** แล้วเข้าได้ที่:
`https://chinnakritthan.github.io/Practice-Deploy/`
