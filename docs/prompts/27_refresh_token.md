เพิ่ม refresh token ที่หมุนได้ พร้อม POST /auth/refresh และ POST /auth/logout ตาม docs/auth-spec.md
@docs/auth-spec.md @src/auth/auth.service.ts @src/auth/auth.module.ts @prisma/schema.prisma

ผลลัพธ์ที่ต้องได้:
- POST /auth/login เปลี่ยนเป็นคืน { accessToken, refreshToken } — refreshToken เป็น JWT คนละใบ เซ็นด้วย JWT_REFRESH_SECRET และอายุตาม JWT_REFRESH_EXPIRES_IN
- หลังผมรัน npx prisma migrate dev --name add-refresh-token ตาราง User มีคอลัมน์ใหม่สำหรับเก็บ hash ของ refresh token ใบล่าสุด (ว่างได้) และ \dt ยังได้ 7 แถวเท่าเดิม ผู้ใช้เดิมไม่หาย
- hash ของ refresh token ใช้ SHA-256 จาก node:crypto ไม่ใช่ bcrypt — ค่าที่เก็บเป็น hex 64 ตัวอักษร (bcrypt อ่านแค่ 72 ไบต์แรก ซึ่ง JWT ของผู้ใช้คนเดียวกันเหมือนกันหมด การหมุนจะไม่ทำงาน)
- POST /auth/refresh เรียกได้แม้ไม่มี access token หรือ access token หมดอายุแล้ว — สิ่งที่พิสูจน์ตัวตนคือ refresh token ใน body
- POST /auth/refresh ด้วย refresh token ที่ถูกต้อง → 200 พร้อม token ใหม่ทั้งสองใบ และ hash ในฐานข้อมูลเปลี่ยนตาม
- ยิง POST /auth/refresh ซ้ำด้วยใบเดิมที่เพิ่งใช้ไป → 401 (ใบเดียวใช้ได้ครั้งเดียว) แม้จะยิงซ้ำทันทีในวินาทีเดียวกัน — refresh token ทุกใบต้องไม่ซ้ำกัน ต่อให้ออกในวินาทีเดียวกันก็ตาม
- POST /auth/logout ต้องมี access token → 204 ไม่มี body และล้าง hash ในฐานข้อมูลเป็น null หลังจากนั้น refresh ด้วยใบล่าสุด → 401
- npm run test:e2e ยังได้ Tests  11 passed (11)

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่ (node:crypto มากับ Node อยู่แล้ว)
- ห้ามใช้ bcrypt หรือ PasswordService กับ refresh token
- ห้ามใช้ cookie และห้ามเปิด credentials ใน CORS — refresh token ส่งมาใน body
- ห้ามรัน migrate หรือ generate ให้ผมรันเอง
- ห้ามแตะไฟล์ใน test/ และห้ามแก้ prisma/seed.ts
- ห้ามใช้ any, as หรือ !