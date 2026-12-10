สร้าง CartsController ที่เปิด POST /carts/add และลงทะเบียน OrdersModule
@src/app.module.ts @<ไฟล์ service ของ orders ที่เพิ่งได้จาก prompt แรก — โค้ดอ้างอิงคือ src/orders/orders.service.ts>

ผลลัพธ์ที่ต้องได้:
- log ตอน npm run start:dev มีบรรทัด Mapped {/carts/add, POST} route (path ต้องเป็น /carts/add ตรงตัว เพราะ React app เรียก path นี้โดยไม่แก้ฝั่ง frontend — ไม่ใช่ /orders)
- POST /carts/add body {"userId":1,"products":[{"id":1,"quantity":2}],"address":{"address":"1 Sukhumvit Rd","email":"a@b.com","phone":"0812345678"}} → 201 พร้อม receipt ตาม docs/api-spec.md (total 19.98, discountedPrice 17.89, discountedTotal 17.89, totalProducts 1, totalQuantity 2)
- ไม่มี userId → 400 และ message เป็น array ["userId must not be less than 1","userId must be an integer number"] (validation ของ AddCartDto ต้องทำงานจริง)
- สินค้า id 99999 → 404 {"message":"Product 99999 not found","error":"Not Found","statusCode":404} และจำนวนแถวใน Order ไม่เพิ่ม
- email ผิดรูป → 400 message ["address.email must be an email"]
- npm run build และ npm run lint ผ่าน

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่
- ห้ามแก้ service หรือการคำนวณที่ได้จาก prompt แรก
- ห้ามแตะไฟล์ใน test/ — e2e test เป็น prompt แยกในแชทถัดไป
- ยังไม่ต้องเปิด CORS