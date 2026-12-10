เขียน e2e test ของ auth ใน test/auth.e2e-spec.ts ให้ตรงกับสัญญาใน docs/auth-spec.md
@docs/auth-spec.md

ผลลัพธ์ที่ต้องได้:
- ไฟล์ใหม่ test/auth.e2e-spec.ts ที่ npm run test:e2e เก็บไปรันด้วย (ไม่ต้องแก้ package.json — script นี้มีอยู่แล้ว)
- boot แอปจริงด้วย Test.createTestingModule({ imports: [AppModule] }) แล้วยิงผ่าน supertest ที่ app.getHttpServer() และปิดด้วย app.close() ใน afterAll
- beforeAll ตั้ง ValidationPipe แบบ global ให้ตรงกับ src/main.ts ทุกตัวเลือก เพราะ createNestApplication() ไม่ได้รัน main.ts ให้
- แปด test ตามนี้
  1. POST /auth/signup ด้วยอีเมลใหม่ → 201 และ body ไม่มีคีย์ที่เกี่ยวกับรหัสผ่านเลย
  2. POST /auth/signup ด้วยอีเมลเดิมซ้ำ → 409
  3. POST /auth/login รหัสผ่านผิด → 401 และ message ตรงกันเป๊ะกับกรณีอีเมลที่ไม่มีในระบบ
  4. POST /auth/login ถูกต้อง → 200 และได้ทั้ง accessToken และ refreshToken
  5. GET /auth/me ไม่มี token → 401
  6. GET /auth/me พร้อม token → 200 และ email ตรงกับที่สมัครไว้
  7. POST /auth/refresh ด้วยใบที่เพิ่งใช้ไปแล้ว → 401
  8. GET /admin/orders ด้วย token ของผู้ใช้ทั่วไป → 403
- test ต้องรันซ้ำได้เรื่อย ๆ: สมัครด้วยอีเมลที่ไม่ซ้ำกับรอบก่อน และลบผู้ใช้ที่ test สร้างขึ้นทิ้งใน afterAll ผ่าน app.get(PrismaService)
- import ในไฟล์ test ลงท้ายด้วย .js ตามกติกา ESM ของโปรเจกต์

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่ — Vitest กับ supertest มากับ scaffold แล้ว
- ห้ามแก้ไฟล์ใน src/ เด็ดขาด ถ้า test ไม่ผ่านให้บอกผมว่าไม่ผ่านข้อไหน ห้ามแก้โค้ดให้ test ผ่านเอง
- ห้ามแก้ test/products.e2e-spec.ts, test/orders.e2e-spec.ts หรือ test/app.e2e-spec.ts
- ห้ามเขียน test ที่เปลี่ยน role ของใครเป็น ADMIN — ตรวจแค่ฝั่ง 403 พอ
- ห้ามรัน test ให้ ผมจะรันเอง