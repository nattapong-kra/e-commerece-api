เพิ่ม Prisma model ชื่อ User และ enum ชื่อ Role ตาม docs/auth-spec.md
@prisma/schema.prisma @docs/auth-spec.md

ผลลัพธ์ที่ต้องได้:
- หลังผมรัน npx prisma migrate dev --name add-users ฐานข้อมูลมีตารางใหม่ User (\dt ได้ 7 แถว จากเดิม 6) โดย migration ไม่ถามยืนยันและไม่ทำข้อมูลเดิมหาย
- User เก็บ: อีเมลที่ซ้ำกันไม่ได้, รหัสผ่านที่ hash แล้ว (ชื่อฟิลด์ต้องบอกชัดว่าเป็น hash ไม่ใช่รหัสผ่านดิบ), ชื่อที่ใช้แสดง, บทบาท และเวลาที่สมัคร
- บทบาทเป็น enum ของ Prisma สองค่า USER กับ ADMIN ค่าปริยายเป็น USER — ใน migration.sql ต้องเห็น CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');
- migration.sql มี CREATE UNIQUE INDEX "User_email_key" ON "User"("email"); — ความซ้ำของอีเมลถูกกันที่ฐานข้อมูล ไม่ใช่แค่ที่โค้ด
- Order.userId ยังเป็น Int เปล่า ๆ ไม่มี relation ไปหา User — model Order ต้องไม่มีบรรทัดไหนเปลี่ยน และ migration.sql ต้องไม่มี ALTER TABLE "Order" เลย
- npm run db:seed ยังได้ Seeded 24 categories, 208 products, 624 reviews เท่าเดิม
- model Category, Product, Review, Order, OrderItem ไม่เปลี่ยน และ npm run build ผ่าน

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่
- ห้ามรัน migrate หรือ generate ให้ผมรันเอง
- ห้ามแก้ prisma/seed.ts และห้ามแตะไฟล์ใน src/ หรือ test/
- ยังไม่ต้องสร้าง DTO, service, controller หรือ module ของ auth