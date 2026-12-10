เพิ่ม test ของ GET /products แบบแบ่งหน้า ลงใน e2e test ของสัญญาที่มีอยู่แล้ว
@docs/api-spec.md @test/products.e2e-spec.ts

ผลลัพธ์ที่ต้องได้:
- เพิ่มสาม test ต่อท้าย describe เดิมใน test/products.e2e-spec.ts โดยสี่ test เดิมยังอยู่ครบและไม่ถูกแก้ข้อความหรือเงื่อนไข
  1. GET /products?limit=5&skip=0 → 200 และ envelope มีสี่คีย์พอดีคือ products, total, skip, limit โดย limit เป็น 5 skip เป็น 0 และ products มี 5 ชิ้น
  2. GET /products?limit=0 → 400 และ body มี message
  3. GET /products?limit=101 → 400 และ body มี message
- สอง test ของ limit=0 และ limit=101 ต้องได้ 400 จริง ซึ่งแปลว่า beforeAll ต้องตั้ง ValidationPipe ด้วยตัวเลือกชุดเดียวกับใน src/main.ts (whitelist, transform, enableImplicitConversion) เพราะ createNestApplication() ไม่ได้รัน main.ts ให้
- import ในไฟล์ test ลงท้ายด้วย .js ตามกติกา ESM ของโปรเจกต์

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่ — Vitest กับ supertest มากับ scaffold แล้ว
- ห้ามแก้ไฟล์ใน src/ เด็ดขาด ถ้า test ไม่ผ่านให้บอกผมว่าไม่ผ่านข้อไหน ห้ามแก้โค้ดให้ test ผ่านเอง
- ห้ามรัน test ให้ ผมจะรันเอง