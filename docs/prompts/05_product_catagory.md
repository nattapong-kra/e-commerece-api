สร้าง ProductsModule พร้อม endpoint GET /products/categories ตาม section Category ใน docs/api-spec.md
@src/app.module.ts

ผลลัพธ์ที่ต้องได้:
- log ตอน start มีบรรทัด Mapped {/products/categories, GET} route
- GET /products/categories ตอบ 200 เป็น array 24 รายการ เรียงตาม id ของหมวด (ลำดับที่ seed ไว้ เริ่มด้วย beauty, fragrances, furniture)
- แต่ละรายการมีเพียงสามคีย์ { slug, name, url } ไม่มี id หลุดออกไป
- url เป็น URL เต็ม = <APP_URL>/products/category/<slug> โดย APP_URL อ่านจาก .env — เปลี่ยน APP_URL แล้ว restart ทุก url ต้องเปลี่ยนตาม (ห้าม hard-code host)
- ถ้าไม่มี APP_URL ใน .env ต้องตอบ error 500 ไม่ใช่ url ที่มีคำว่า undefined
- AppController/AppService เดิมยังอยู่ครบ

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่
- ยังไม่ต้องสร้าง endpoint อื่นของสินค้า