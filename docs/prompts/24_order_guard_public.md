เปิด route เดิมทั้งหกเส้นให้เรียกได้โดยไม่ต้องมี token ด้วย @Public()
@src/auth/public.decorator.ts @src/products/products.controller.ts @src/orders/carts.controller.ts @src/app.controller.ts

ผลลัพธ์ที่ต้องได้:
- หกเส้นนี้กลับมาทำงานเหมือนก่อนใส่ guard ทุกประการโดยไม่ต้องส่ง token: GET /, GET /products/categories, GET /products, GET /products/:id, GET /products/category/:slug และ POST /carts/add
- npm run test:e2e กลับมาได้ Test Files  3 passed (3) และ Tests  11 passed (11) — ข้อไหนยังแดงแปลว่ายังมี route ที่ลืมเปิด
- POST /carts/add ต้องยิงได้โดยไม่มี token เพราะ React app ที่สลับมาใช้ API ของเราไม่รู้จัก token และต้องใช้งานได้เหมือนเดิม
- GET /auth/me ยังต้องตอบ 401 เมื่อไม่มี token — การเปิด route เดิมต้องไม่เผลอเปิดทั้งแอป
- ไฟล์ที่แก้มีแค่ decorator กับ import ที่เพิ่มเข้ามา ไม่มี logic ไหนเปลี่ยน

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่
- ห้ามแตะไฟล์ใน test/ เด็ดขาด ถ้า test ไม่ผ่านให้บอกผมว่าไม่ผ่านข้อไหน ห้ามแก้ test ให้ผ่านเอง
- ห้ามแก้ logic ใน service หรือ mapper
- ห้ามถอด guard ออก หรือทำให้ APP_GUARD ไม่ทำงาน
- ห้ามใช้ any, as หรือ !