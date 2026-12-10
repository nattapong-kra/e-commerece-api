สร้าง Docker Compose สำหรับ PostgreSQL และไฟล์ .env ของโปรเจกต์
@.gitignore

ผลลัพธ์ที่ต้องได้:
- docker compose up -d แล้ว docker compose ps เห็น service เดียวชื่อ db จาก image postgres:17 สถานะ Up และ port 5432 ของเครื่อง map เข้าคอนเทนเนอร์
- docker compose exec db psql -U postgres -d ecommerce -c '\l' เห็น database ชื่อ ecommerce (รหัสผ่าน superuser คือ pass123)
- docker compose down แล้ว up -d ใหม่ database ecommerce ยังอยู่ (ข้อมูลเก็บใน named volume ไม่ใช่ bind mount)
- docker compose up ไม่ขึ้น warning เรื่อง key ที่เลิกใช้แล้ว
- .env มีสี่บรรทัดตามลำดับนี้ ค่าไม่ครอบด้วยเครื่องหมายคำพูด
  DATABASE_URL=postgresql://postgres:pass123@localhost:5432/ecommerce
  PORT=3000
  APP_URL=http://localhost:3000
  CORS_ORIGIN=http://localhost:5173
- diff .env .env.example ไม่มีผลต่าง (โปรเจกต์นี้ไม่มี secret จริง)
- git status ไม่เห็น .env และบรรทัดเดิมของ .gitignore ยังอยู่ครบ

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่
- ห้ามรัน docker compose up ให้ผมรันเอง
- ยังไม่ต้องติดตั้งหรือตั้งค่า Prisma