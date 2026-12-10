เขียน e2e test ของ POST /carts/add ให้ตรงกับสัญญาใน docs/api-spec.md
@docs/api-spec.md

ผลลัพธ์ที่ต้องได้:
- ไฟล์ใหม่ test/orders.e2e-spec.ts ที่ npm run test:e2e เก็บไปรันด้วย (ไม่ต้องแก้ package.json — script นี้มีอยู่แล้ว)
- boot แอปจริงด้วย Test.createTestingModule({ imports: [AppModule] }) แล้วยิงผ่าน supertest ที่ app.getHttpServer() — ไม่ mock อะไรเลย ไม่ยิงไป URL หรือ port ภายนอก และปิดแอปด้วย app.close() ใน afterAll
- beforeAll ตั้ง ValidationPipe แบบ global ให้ตรงกับ src/main.ts ทุกตัวเลือก (whitelist, transform, transformOptions.enableImplicitConversion) เพราะ createNestApplication() ไม่ได้รัน main.ts ให้
- หนึ่ง test: POST /carts/add ด้วย body {"userId":1,"products":[{"id":1,"quantity":2}],"address":{"address":"1 Sukhumvit Rd","email":"a@b.com","phone":"0812345678"}} → 201
- เทียบ body ทั้งก้อนด้วย expect(response.body).toEqual({...}) กับ receipt ที่คิดเลขเองจาก docs/api-spec.md: userId 1, totalProducts 1, totalQuantity 2, total 19.98, discountedTotal 17.89 และ products ชิ้นเดียวที่ id 1 title "Velvet Matte Lipstick" price 9.99 quantity 2 total 19.98 discountPercentage 10.48 discountedPrice 17.89
- ต้องเป็น toEqual กับ body ทั้งก้อน ไม่ใช่ toMatchObject และไม่ใช่ไล่ expect ทีละ field — field ที่เกินมาหรือถูกเปลี่ยนชื่อต้องทำให้ test ล้ม ไม่ใช่ผ่านไปเงียบ ๆ
- id ของคำสั่งซื้อใช้ expect.any(Number) เพราะ test นี้สร้างคำสั่งซื้อจริงทุกครั้งที่รัน เลขจึงเปลี่ยนทุกรอบ ส่วน thumbnail ใช้ expect.any(String)
- import ในไฟล์ test ลงท้ายด้วย .js ตามกติกา ESM ของโปรเจกต์

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่ — Vitest กับ supertest มากับ scaffold แล้ว
- ห้ามแก้ไฟล์ใน src/ เด็ดขาด ถ้า test ไม่ผ่านให้บอกผมว่าไม่ผ่านข้อไหน ห้ามแก้โค้ดให้ test ผ่านเอง
- ห้ามแตะ test/products.e2e-spec.ts
- ห้ามรัน test ให้ ผมจะรันเอง