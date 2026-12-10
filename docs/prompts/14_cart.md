สร้าง OrdersService ที่บันทึกคำสั่งซื้อใน transaction และคืน cart ตามรูปทรงใน docs/api-spec.md

ผลลัพธ์ที่ต้องได้:
- มี service ที่รับ AddCartDto แล้วคืน receipt ตามรูปทรง "Order receipt" ใน docs/api-spec.md — สินค้า id 1 จำนวน 2 ชิ้นต้องได้ total 19.98, discountedPrice 17.89 (ไม่ใช่ 18), discountedTotal 17.89, totalProducts 1, totalQuantity 2
- total ของรายการ = price × quantity และ discountedPrice = total × (1 − discountPercentage / 100) สินค้าที่ไม่มีส่วนลดให้ถือว่าส่วนลดเป็น 0 (discountedPrice เท่ากับ total)
- total ของ cart = ผลรวม total ทุกรายการ, discountedTotal = ผลรวม discountedPrice, totalProducts = จำนวนรายการ, totalQuantity = ผลรวม quantity
- ตัวเลขเงินทุก field ปัดทศนิยม 2 ตำแหน่งเหมือนกันหมด ไม่มี field ไหนปัดเป็นจำนวนเต็ม
- products[].id ใน receipt คือ id ของสินค้า (ไม่ใช่ id ของแถว OrderItem) และเรียงตามลำดับที่ client ส่งมา
- สินค้าที่ไม่มีส่วนลด → ไม่มี key discountPercentage ในรายการนั้นเลย (ไม่ใช่ null)
- receipt ไม่มี address, email, phone หรือ createdAt
- ถ้ามี id สินค้าที่ไม่มีจริงแม้แต่ตัวเดียว → NotFoundException ข้อความ Product ${id} not found (ตรงตัวอักษรเหมือน GET /products/:id) และไม่มีแถว Order หรือ OrderItem ถูกบันทึกเลย (การอ่านสินค้าและการเขียนคำสั่งซื้อต้องอยู่ใน transaction เดียวกัน)
- stock ของสินค้าไม่เปลี่ยน
- npm run build และ npm run lint ผ่าน

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่
- ยังไม่ต้องสร้าง controller หรือ module — เป็น prompt ถัดไปในแชทใหม่
- ห้ามเขียน test — e2e test เป็น prompt แยกอีกอันในแชทถัดไป