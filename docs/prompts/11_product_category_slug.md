เพิ่ม endpoint GET /products/category/:slug ที่ใช้ pagination เดิม และตอบ list ว่างเมื่อไม่พบหมวดหมู่
@src/products/products.controller.ts @src/products/products.service.ts (สองไฟล์นี้คือชื่อในโค้ดอ้างอิง ถ้าโปรเจกต์ของคุณตั้งชื่อต่างออกไป ให้ @ ไฟล์ controller กับ service ของ products ที่คุณมีจริง)

ผลลัพธ์ที่ต้องได้:
- GET /products/category/beauty?limit=2&skip=1 ตอบ 200 envelope { products, total, skip, limit } ได้ total 5, skip 1, limit 2 และสินค้า id 2 กับ 3
- GET /products/category/groceries?limit=2&skip=0 ได้ total 27 (นับเฉพาะสินค้าในหมวดนั้น) และ key ของ envelope มีแค่ products, total, skip, limit
- slug ที่ไม่มีอยู่จริง เช่น GET /products/category/nope?limit=2&skip=0 ตอบ 200 body {"products":[],"total":0,"skip":0,"limit":2} พอดี — ห้ามตอบ 404
- limit/skip ผิดช่วงตอบ 400 เหมือน GET /products
- GET /products/categories, GET /products และ GET /products/:id ยังตอบเหมือนเดิมทุกอย่าง

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่
- ห้ามแตะไฟล์ใน test/ — e2e test เป็น prompt แยกในแชทถัดไป