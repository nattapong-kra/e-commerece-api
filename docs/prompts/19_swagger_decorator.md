ตกแต่ง controller และ DTO ด้วย decorator ของ @nestjs/swagger ให้เอกสารที่ /api บอก response ของทุก endpoint
@<controller และ DTO ที่ต้องติด decorator — โค้ดอ้างอิงคือ src/products/products.controller.ts, src/orders/carts.controller.ts, src/products/dto/product-response.dto.ts, src/orders/dto/add-cart.dto.ts>

ผลลัพธ์ที่ต้องได้:
- /api แบ่ง endpoint เป็นสองกลุ่ม: products และ carts
- ใน /api-json ทุก endpoint มี response schema: GET /products/categories → array ของ category, GET /products และ GET /products/category/{slug} → list envelope, GET /products/{id} → product (200) และ 404 ที่ description เป็น Product 9999 not found, POST /carts/add → receipt (201) และ 400
- components.schemas.ProductResponseDto.required ไม่มี discountPercentage (ตรงกับ docs/api-spec.md ที่ key นี้ optional) ส่วน field อื่นยังเป็น required ตามเดิม
- schema ของ AddCartDto แสดง products เป็น array ของ object และ address เป็น object ซ้อน ไม่ใช่ type ว่าง และปุ่ม Try it out ของ POST /carts/add มี userId ตัวอย่างเป็น 1
- พฤติกรรม API ไม่เปลี่ยน: npm run test:e2e ผ่านครบทั้งสิบ test ของสัญญา และ GET /products/categories ยังตอบ 200 (ไม่โดน route :id)
- npm run build และ npm run lint ผ่าน

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่
- ห้ามแก้ logic หรือ validation เดิม — งานนี้เพิ่มแค่เอกสาร