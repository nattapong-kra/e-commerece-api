เพิ่ม test ของ endpoint ตามหมวดหมู่ลงในไฟล์ e2e ที่มีอยู่แล้ว
@test/products.e2e-spec.ts @docs/api-spec.md

ผลลัพธ์ที่ต้องได้:
- เพิ่มสอง it() ต่อท้ายไฟล์เดิม ใช้ app ตัวเดิมที่ beforeAll boot ไว้แล้ว — ห้ามสร้างไฟล์ test ใหม่ และห้ามแก้เจ็ด test ที่มีอยู่
  1. ชื่อ test: GET /products/category/groceries → total 27 — ยิง /products/category/groceries?limit=20&skip=0 ได้ 200 และ total เป็น 27
  2. ชื่อ test: GET /products/category/nope → 200, empty envelope — ยิง /products/category/nope?limit=5&skip=0 ได้ 200, products เป็น array ว่าง และ total เป็น 0 (สัญญาข้อนี้คือ 200 ไม่ใช่ 404)
- ยิงผ่าน request(app.getHttpServer()) — ไม่ mock อะไรเลย และไม่ยิงไป URL หรือ port ภายนอก
- import ในไฟล์ test ลงท้ายด้วย .js ตามกติกา ESM ของโปรเจกต์

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่
- ห้ามแก้ไฟล์ใน src/ เด็ดขาด ถ้า test ไม่ผ่านให้บอกผมว่าไม่ผ่านข้อไหน ห้ามแก้โค้ดให้ test ผ่านเอง
- ห้ามรัน test ให้ ผมจะรันเอง