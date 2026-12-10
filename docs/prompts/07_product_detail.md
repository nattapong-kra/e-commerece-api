เพิ่ม endpoint GET /products/:id ที่ตอบสินค้าหนึ่งชิ้นตามรูปทรงใน docs/api-spec.md และ 404 ด้วยข้อความที่เราออกแบบไว้
@<controller และ service ของ products ที่คุณมีอยู่แล้ว> — โค้ดอ้างอิงคือ src/products/products.controller.ts กับ src/products/products.service.ts

ผลลัพธ์ที่ต้องได้:
- GET /products/1 ตอบ 200 เป็นสินค้าครบ 22 คีย์ตาม section Product ใน docs/api-spec.md ผ่าน mapper ที่มีอยู่แล้ว (title "Velvet Matte Lipstick", price 9.99, discountPercentage 10.48, brand "Lumina")
- reviews ของสินค้าเรียงตาม id ของ review (ลำดับที่ seed ใส่ไว้) และคงที่ทุกครั้งที่ยิง
- GET /products/3 (ไม่มีส่วนลด) ไม่มีคีย์ discountPercentage เลย
- GET /products/9999 ตอบ 404 และ message เป็น "Product 9999 not found" ตรงตัวอักษรต่ออักษร
- GET /products/abc ตอบ 400 พร้อมข้อความ "Validation failed (numeric string is expected)"
- GET /products/categories ยังตอบรายการหมวด 24 รายการเหมือนเดิม ไม่ถูกจับเป็น id

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่
- ห้ามแก้ mapper/DTO
- ห้ามเขียน test — e2e test เป็น prompt แยกในแชทถัดไป
- ยังไม่ต้องทำ GET /products (list) หรือ pagination