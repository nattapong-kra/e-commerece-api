สร้าง endpoint GET /orders/me ที่คืนเฉพาะคำสั่งซื้อของผู้ใช้ที่ token ระบุ
@docs/auth-spec.md @src/orders/orders.service.ts @src/orders/orders.module.ts

ผลลัพธ์ที่ต้องได้:
- GET /orders/me พร้อม token → 200 และเป็น array ของคำสั่งซื้อที่ userId ตรงกับ sub ใน token เท่านั้น เรียงจากใหม่ไปเก่า
- ไม่มี token → 401
- เลข userId มาจาก token เท่านั้น — ต้องไม่มีทางส่ง userId เข้ามาทาง query, body หรือ path เพื่อดูคำสั่งซื้อของคนอื่นได้เลย
- รูปทรงของคำสั่งซื้อแต่ละใบตรงกับ order receipt ใน docs/api-spec.md โดยใช้ mapper ตัวเดิมที่มีอยู่ ไม่เขียนรูปทรงขึ้นใหม่
- ผู้ใช้ที่ยังไม่เคยสั่งซื้อ → 200 พร้อม [] ไม่ใช่ 404
- สร้าง decorator ของตัวเองสำหรับดึงผู้ใช้ปัจจุบันจาก request มาใช้ใน handler แทนการรับ Request ทั้งก้อน แล้วเอาไปใช้กับ GET /auth/me ที่มีอยู่แล้วด้วย
- POST /carts/add ไม่เปลี่ยนเลย ยังเป็น public และยังรับ userId จาก body เหมือนเดิม
- npm run test:e2e ยังได้ Tests  11 passed (11)

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่
- ห้ามแตะไฟล์ใน test/
- ห้ามแก้ prisma/schema.prisma — Order.userId ยังเป็น Int เปล่า ๆ ไม่มี relation ไปหา User
- ห้ามแก้ POST /carts/add หรือ cart.mapper.ts
- ห้ามใช้ any, as หรือ !