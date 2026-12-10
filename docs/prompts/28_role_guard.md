เพิ่มการตรวจบทบาทด้วย @Roles() แล้วเปิด GET /admin/orders ให้เฉพาะ ADMIN
@docs/auth-spec.md @src/auth/jwt-auth.guard.ts @src/auth/auth.module.ts @src/orders/orders.service.ts

ผลลัพธ์ที่ต้องได้:
- GET /admin/orders พร้อม token ของผู้ใช้ทั่วไป → 403 ไม่ใช่ 401 (token ถูกต้องทุกอย่าง แต่สิทธิ์ไม่พอ)
- GET /admin/orders โดยไม่มี token เลย → 401
- GET /admin/orders พร้อม token ของผู้ใช้ที่ role เป็น ADMIN → 200 และเป็นคำสั่งซื้อทุกใบในระบบ ไม่ใช่เฉพาะของตัวเอง เรียงจากใหม่ไปเก่า
- guard ที่ตรวจบทบาทเป็น global guard ตัวที่สอง ผูกผ่าน APP_GUARD ใน providers โดยลงทะเบียนหลัง guard ของ JWT เพราะมันอ่าน user ที่ guard แรกแปะไว้ใน request
- route ที่ไม่มี @Roles() ต้องไม่ถูกกระทบเลย — GET /orders/me ของผู้ใช้ทั่วไปยังได้ 200 และ npm run test:e2e ยังได้ Tests  11 passed (11)
- บทบาทอ่านจาก role ใน payload ของ token เท่านั้น ไม่ query ฐานข้อมูลซ้ำ
- ใช้ enum Role ที่ Prisma generate ให้ ไม่ประกาศรายชื่อบทบาทขึ้นใหม่เป็น string
- endpoint ใหม่กด Try it out ใน Swagger ได้หลังกด Authorize

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่
- ห้ามสร้าง endpoint ที่แต่งตั้ง admin — ผมจะเปลี่ยน role ด้วย SQL เอง
- ห้ามแตะไฟล์ใน test/ — e2e test เป็น prompt แยกในแชทถัดไป
- ห้ามแก้ POST /carts/add, GET /orders/me หรือ guard ของ JWT
- ห้ามใช้ any, as หรือ !