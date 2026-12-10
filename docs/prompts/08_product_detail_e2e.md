เขียน e2e test ของ endpoint สินค้าให้ตรงกับสัญญาใน docs/api-spec.md
@docs/api-spec.md

ผลลัพธ์ที่ต้องได้:
- ไฟล์ test/products.e2e-spec.ts ที่ npm run test:e2e เก็บไปรันด้วย (ไม่ต้องแก้ package.json — script นี้มีอยู่แล้ว)
- boot แอปจริงด้วย Test.createTestingModule({ imports: [AppModule] }) แล้วยิงผ่าน supertest ที่ app.getHttpServer() — ไม่ mock อะไรเลย ไม่ยิงไป URL หรือ port ภายนอก และปิดแอปด้วย app.close() ใน afterAll
- สี่ test ตามนี้
  1. GET /products/categories → 200 และได้ category 24 รายการ แต่ละก้อนมีคีย์ name, slug, url
  2. GET /products/1 → 200 และสินค้ามี 22 คีย์ ชื่อ "Velvet Matte Lipstick" category เป็น string และ reviews เป็น array
  3. GET /products/9999 → 404 และ message เป็น "Product 9999 not found" ตรงตัวอักษร
  4. GET /products/abc → 400 และ body มี message
- import ในไฟล์ test ลงท้ายด้วย .js ตามกติกา ESM ของโปรเจกต์

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่ — Vitest กับ supertest มากับ scaffold แล้ว
- ห้ามแก้ไฟล์ใน src/ เด็ดขาด ถ้า test ไม่ผ่านให้บอกผมว่าไม่ผ่านข้อไหน ห้ามแก้โค้ดให้ test ผ่านเอง
- ห้ามรัน test ให้ ผมจะรันเอง