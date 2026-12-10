เพิ่ม Prisma model ชื่อ Order และ OrderItem และอัปเดต seed ให้ล้างคำสั่งซื้อก่อนล้างสินค้า
@prisma/schema.prisma @prisma/seed.ts (ชื่อไฟล์ตามโค้ดอ้างอิง ถ้า seed ของคุณอยู่คนละที่ ให้ @ ไฟล์ seed ที่คุณมีจริง)

ผลลัพธ์ที่ต้องได้:
- หลังผมรัน npx prisma migrate dev --name add-orders ฐานข้อมูลมีตารางใหม่ Order และ OrderItem (\dt ได้ 6 แถว) โดย migration ไม่ถามยืนยันและไม่ทำข้อมูลเดิมหาย
- Order เก็บของทั้งใบตาม order receipt ใน docs/api-spec.md: userId, total, discountedTotal, totalProducts, totalQuantity, เวลาที่สั่ง และที่อยู่จัดส่งที่ React app ส่งมา (address, email, phone) — ใบเสร็จแก้ไม่ได้ จึงไม่มีเวลาแก้ไข
- OrderItem เก็บของแต่ละบรรทัด: สินค้าตัวไหน, quantity, total, discountedPrice และ snapshot ของ title, thumbnail, price, discountPercentage ณ ตอนสั่ง เพราะสินค้าอาจเปลี่ยนราคาภายหลัง (discountPercentage ว่างได้ ฟิลด์อื่นห้ามว่าง)
- ลบ Order → OrderItem ของใบนั้นหายตามไปด้วย แต่ลบ Product ที่ยังมี OrderItem อ้างถึง → ฐานข้อมูลปฏิเสธ (ใน migration.sql: orderId เป็น ON DELETE CASCADE ส่วน productId เป็น ON DELETE RESTRICT)
- ค้นรายการตาม order และตามสินค้าได้เร็ว (มี index ของทั้งสองคอลัมน์)
- npm run db:seed ยังได้ Seeded 24 categories, 208 products, 624 reviews เท่าเดิม และรันซ้ำได้แม้มีคำสั่งซื้อค้างอยู่ในฐานข้อมูล
- model Category, Review และ field เดิมของ Product ไม่เปลี่ยน, ไม่มีไฟล์ใน src/ ถูกแก้ และ npm run build ผ่าน

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่
- ห้ามรัน migrate หรือ generate ให้ผมรันเอง
- ยังไม่ต้องสร้าง DTO, service หรือ controller ของคำสั่งซื้อ — DTO เป็น prompt แยกในแชทถัดไป