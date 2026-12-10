เพิ่ม endpoint GET /products พร้อม skip/limit ที่ validate ตาม docs/api-spec.md และเปิด validation ของ query แบบ global
@<controller และ service ของ products ที่คุณมีอยู่แล้ว> @src/main.ts — โค้ดอ้างอิงของ products คือ src/products/products.controller.ts กับ src/products/products.service.ts

ผลลัพธ์ที่ต้องได้:
- GET /products?limit=2&skip=0 ตอบ 200 envelope ที่มีคีย์ products, total, skip, limit เท่านั้น: total 208, skip 0, limit 2, products คือ id 1 และ 2 (เรียงตาม id น้อยไปมาก)
- สินค้าในรายการมีรูปทรงเดียวกับ GET /products/:id ทุกคีย์
- GET /products (ไม่ส่ง query) ได้ skip 0, limit 20 และ products 20 ชิ้น
- GET /products?limit=10&skip=200 ได้ total 208, limit 10 (echo ค่าที่ขอมา ไม่ใช่จำนวนแถวที่ได้จริง) และ products แค่ 8 ชิ้น
- limit=0, limit=101, limit=-1, limit=abc และ skip=-1 ตอบ 400 ก่อนถึง query ฐานข้อมูล (limit ต้องเป็น integer 1–100, skip ต้องเป็น integer ≥ 0)
- query ที่ไม่รู้จัก เช่น ?limit=2&sort=price ถูกตัดทิ้งเงียบ ๆ ได้ 200 ปกติ
- total กับหน้าข้อมูลมาจาก snapshot เดียวกัน (ไม่ใช่สอง query ที่ข้อมูลเปลี่ยนระหว่างกันได้)
- กติกา pagination ชุดนี้ใช้ซ้ำได้ เพราะ endpoint ที่กรองตามหมวด (GET /products/category/:slug) จะใช้กติกาเดียวกันทุกข้อ
- GET /products/categories และ GET /products/:id ยังทำงานเหมือนเดิม

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่ (class-validator และ class-transformer ติดตั้งไว้แล้ว)
- ห้ามแตะไฟล์ใน test/ — e2e test เป็น prompt แยกในแชทถัดไป
- ยังไม่ต้องทำ GET /products/category/:slug