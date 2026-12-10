ปิดทุก route ด้วย JWT guard แบบ global แล้วเปิด GET /auth/me ให้อ่านข้อมูลผู้ใช้จาก token
@docs/auth-spec.md @src/auth/auth.module.ts @src/auth/auth.controller.ts

ผลลัพธ์ที่ต้องได้:
- GET /auth/me พร้อม header Authorization: Bearer <access token> → 200 และ body เป็น { id, email, role } ที่อ่านจาก payload ของ token ตรง ๆ ไม่ query ฐานข้อมูลซ้ำ
- ไม่มี header, header ผิดรูป, token หมดอายุ หรือ token ที่เซ็นด้วย secret อื่น → 401 ทุกกรณี ไม่ใช่ 403
- POST /auth/signup และ POST /auth/login ยังเรียกได้โดยไม่ต้องมี token
- guard ผูกแบบ global ผ่าน APP_GUARD ใน providers ของ module ไม่ใช่ app.useGlobalGuards() ใน main.ts เพราะมันต้อง inject JwtService กับ Reflector ได้ และเพราะ e2e test ที่ boot AppModule ต้องมองเห็น guard ตัวนี้ด้วย
- guard อ่าน metadata ของ @Public ทั้งระดับ handler และระดับ class
- request ที่ผ่าน guard มี payload แปะไว้ให้ handler อ่านต่อได้ โดยประกาศ type ของ request ให้ชัด ห้ามใช้ index signature หรือ any
- ยังไม่ต้องเปิด route เดิม — ตอนจบ prompt นี้ GET /products/categories ต้องตอบ 401 ซึ่งถูกต้องแล้วสำหรับขั้นนี้

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่
- ห้ามใช้ passport หรือ @nestjs/passport
- ห้ามแตะไฟล์ใน test/ เด็ดขาด
- ห้ามแก้ src/products/, src/orders/ หรือ src/app.controller.ts ในรอบนี้
- ห้ามใช้ any, as หรือ !