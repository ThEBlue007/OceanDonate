# Ocean Donate

เว็บแอปพลิเคชันจำลองระบบรับโดเนทและแจ้งเตือนขึ้นหน้าจอไลฟ์สดแบบเรียลไทม์สำหรับสตรีมเมอร์ (Full-Stack Web Application Prototype)

โปรเจกต์นี้เริ่มต้นจากความสงสัยส่วนตัวเกี่ยวกับการทำงานเบื้องหลังของระบบแจ้งเตือนโดเนทเวลาสตรีมเกม จึงลงมือพัฒนาเองตั้งแต่ส่วนหน้าเว็บ ระบบจัดการหลังบ้าน ไปจนถึงการส่งข้อมูลแบบ Real-time เข้าสู่โปรแกรมถ่ายทอดสดอย่าง OBS Studio

---

## System Architecture

<!-- ลบรูปตัวอย่างบรรทัดล่างออก แล้วลากไฟล์รูปผังแนวนอน 16:9 ของคุณมาวางแทนได้เลย -->
[![Architecture diagram of theblue007/oceandonate](https://gitdiagram.com/theblue007/oceandonate/diagram.png)](https://gitdiagram.com/theblue007/oceandonate?utm_source=readme&utm_medium=picture)

---

## ฟีเจอร์หลัก (Key Features)

- **Streamer Dashboard:** หน้าจัดการตั้งค่าระบบโดเนท ดูประวัติรายการย้อนหลัง และทดสอบส่งแจ้งเตือน
- **Donor Web UI:** หน้าเว็บสำหรับผู้ชมกรอกชื่อ ข้อความ และจำนวนเงินเพื่อส่งโดเนทให้สตรีมเมอร์
- **Real-time OBS Widgets:** ส่งข้อมูลผ่าน WebSocket (Socket.IO) ไปแสดงผลบน OBS Browser Source ทันที ประกอบด้วย
  - กล่องเด้งแจ้งเตือนโดเนท (Donation Alert) พร้อมระบบจัดคิวและกู้คืนรายการค้าง (Alert Resume Scheduler)
  - หลอดเป้าหมายยอดโดเนท (Donation Goal)
  - นาฬิกานับถอยหลัง (Stream Timer)
  - อันดับผู้สนับสนุนสูงสุด (Top Donator)
- **Authentication & Security:** ระบบสมัครสมาชิก เข้าสู่ระบบ (รวมถึง OAuth) และระบบรีเซตรหัสผ่านผ่านอีเมล (SMTP)
- **Multi-language Support:** รองรับการสลับภาษา ไทย / อังกฤษ (TH / EN) บนหน้าเว็บแบบไม่ต้องโหลดหน้าใหม่

---

## เทคโนโลยีที่ใช้ (Tech Stack)

- **Frontend:** HTML, CSS, JavaScript (Streamer UI, Donor UI, OBS Overlay Widgets)
- **Backend:** Node.js, Express.js
- **Real-time Communication:** Socket.IO
- **Database:** MongoDB
- **Deployment:** Render Cloud Platform

---

## โครงสร้างการทำงานเบื้องต้น

1. ผู้สนับสนุนส่งข้อมูลโดเนทผ่านหน้าเว็บ **Donor UI**
2. ระบบหลังบ้าน (**server.js**) ประมวลผลรายการ บันทึกลงฐานข้อมูล **MongoDB** และจัดคิวการแจ้งเตือน
3. **Socket.IO** กระจายสัญญาณ Event แบบเรียลไทม์ไปยังหน้า **Streamer Dashboard** และ **OBS Widgets** ที่สตรีมเมอร์เปิดค้างไว้บนโปรแกรม OBS

---

## การติดตั้งและรันโปรเจกต์ในเครื่อง (Local Setup)

1. โคลนโปรเจกต์ลงเครื่อง
```bash
git clone https://github.com/theblue007/oceandonate.git
cd oceandonate
```

2. ติดตั้งแพ็กเกจที่จำเป็น
```bash
npm install
```

3. สร้างไฟล์ `.env` ในโฟลเดอร์หลัก และตั้งค่าตัวแปรสภาพแวดล้อมให้ครบตามที่ระบบใช้ เช่น
```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
SESSION_SECRET=your_secret_key
SMTP_USER=your_email
SMTP_PASS=your_email_app_password
```

4. สั่งรันเซิร์ฟเวอร์
```bash
npm start
```
จากนั้นเปิดเบราว์เซอร์ไปที่ `http://localhost:3000`

---

## สถานะโปรเจกต์และแผนพัฒนาต่อยอด (Project Status)

ปัจจุบันตัวเว็บที่รันทดสอบบน Render ทำงานในโหมดจำลองธุรกรรม (**Sandbox Mode**) เพื่อทดสอบการทำงานของระบบ Real-time Event และ OBS Widgets เนื่องจากข้อจำกัดในการขอเชื่อมต่อ API ธนาคารโดยตรงของบุคคลทั่วไป โดยได้วางโครงสร้างส่วนเชื่อมต่อบริการตรวจสอบสลิปธนาคาร (เช่น EasySlip Service) เตรียมไว้สำหรับพัฒนาต่อยอดให้รองรับการรับเงินจริงในอนาคต
