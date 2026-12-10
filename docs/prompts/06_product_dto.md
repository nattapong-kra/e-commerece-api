สร้าง response DTO และ mapper ที่แปลงแถวสินค้าจาก Prisma เป็นรูปทรง Product ตาม docs/api-spec.md

ผลลัพธ์ที่ต้องได้:
- npm run build ได้ exit 0 และ npm run lint ไม่พิมพ์อะไรออกมา
- มี response DTO เป็น class (ไม่ใช่ interface เพราะตัวสร้างเอกสาร Swagger อ่าน field จาก class เท่านั้น) ของ Product ที่มี field ครบ 22 ตัวเรียงตาม section Product ใน docs/api-spec.md โดย discountPercentage เป็น field optional ตัวเดียว และไม่มี type null ในไฟล์ DTO
- มี DTO class ของ Category { slug, name, url } และของซองรายการ { products, total, skip, limit } ด้วย
- มีฟังก์ชันแปลงแถวเป็นรูปทรง Product ที่ใช้ซ้ำได้ใน endpoint ถัดไป เป็นฟังก์ชันบริสุทธิ์ (ไม่แตะฐานข้อมูล ไม่แตะ config) รับแถวสินค้าที่มี category และ reviews ติดมา แล้วคืนรูปทรง Product ตาม docs/api-spec.md:
  category เป็น slug string, dimensions { width, height, depth } และ meta { createdAt, updatedAt, barcode, qrCode } เป็น object ซ้อน, date/createdAt/updatedAt เป็น ISO string เช่น "2025-04-30T09:41:02.053Z"
  review แต่ละตัวมีห้าคีย์ { rating, comment, date, reviewerName, reviewerEmail } เท่านั้น (ไม่มี id หรือ productId)
  สินค้าที่ discountPercentage เป็น null ใน DB ต้องไม่มีคีย์ discountPercentage เลย ไม่ใช่มีคีย์เป็น null หรือ undefined
- ถ้าลองส่ง category ทั้ง object แทน slug ต้อง build ไม่ผ่าน (type ของ DTO เป็นยามจริง)

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่
- ยังไม่ต้องสร้าง endpoint ที่ใช้ mapper และยังไม่ต้องแก้ service