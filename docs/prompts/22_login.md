สร้าง endpoint POST /auth/login ที่คืน access token แบบ JWT ตาม docs/auth-spec.md
@docs/auth-spec.md @src/auth/auth.service.ts @src/auth/auth.module.ts

ผลลัพธ์ที่ต้องได้:
- POST /auth/login ด้วยอีเมลกับรหัสผ่านที่ถูกต้อง → 200 และ body เป็น { "accessToken": "<JWT>" }
- payload ของ token ถอดออกมามี sub (id ของผู้ใช้), email และ role และ exp ลบ iat ได้เท่ากับ JWT_EXPIRES_IN พอดี
- payload ต้องไม่มีรหัสผ่านหรือ hash อยู่เลย
- secret และอายุอ่านจาก .env ผ่าน ConfigService ด้วย getOrThrow — ถ้าลบบรรทัด JWT_SECRET ทิ้งแล้ว start ใหม่ แอปต้อง boot ไม่ขึ้น ไม่ใช่ boot ขึ้นแล้วค่อยพังตอนมีคนยิง login
- อายุเก็บใน .env เป็นจำนวนวินาที และแปลงเป็น number ก่อนส่งให้ JwtModule ห้ามใช้ as เพื่อให้ผ่าน type
- รหัสผ่านผิด กับ อีเมลที่ไม่มีในระบบ → 401 ทั้งคู่ โดย message เป็นข้อความเดียวกันคือ Invalid credentials — ต้องแยกไม่ออกว่าอีเมลนั้นมีอยู่จริงหรือไม่
- ใช้ PasswordService ตัวที่มีอยู่แล้วในการเทียบรหัสผ่าน ห้าม import bcrypt เพิ่มที่ไฟล์อื่น
- POST /auth/signup ไม่เปลี่ยนพฤติกรรม และ npm run test:e2e ยังได้ Tests  11 passed (11)

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่ (@nestjs/jwt ติดตั้งแล้ว)
- ห้ามใช้ passport หรือ @nestjs/passport
- ห้ามแตะไฟล์ใน test/ และห้ามแก้อะไรใน prisma/
- ห้ามแก้ .env หรือ .env.example — ผมเติมสองบรรทัดนั้นเองแล้ว
- ยังไม่ต้องทำ guard, refresh token, logout หรือ GET /auth/me
- ห้ามใช้ any, as หรือ !