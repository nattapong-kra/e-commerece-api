เขียน seed script ที่สร้างแคตตาล็อกสินค้าด้วย faker แบบ deterministic ไม่ดึงจากที่ไหนอีกแล้ว
@package.json

ผลลัพธ์ที่ต้องได้:
- package.json มี script db:seed ที่รัน seed script ด้วย tsx ได้เองโดยไม่ต้อง start แอป NestJS และพิมพ์บรรทัดสุดท้าย Seeded 24 categories, 208 products, 624 reviews
- รัน npm run db:seed สองรอบติดกัน ได้บรรทัดสรุปเดียวกันและข้อมูลสินค้าเหมือนกันทุกแถว (ข้อมูลเก่าถูกแทนที่ ไม่ซ้อนเพิ่ม) — ค่าสุ่มทั้งหมดมาจาก faker 10.6.0 ที่ seed ด้วย 20260913
- ถ้าการ seed ล้มกลางทาง ฐานข้อมูลต้องไม่เหลือข้อมูลครึ่ง ๆ กลาง ๆ (สำเร็จทั้งชุดหรือไม่เปลี่ยนเลย)
- หมวดหมู่ 24 หมวด (slug → name) เรียงตามลำดับนี้: beauty, fragrances, furniture, groceries, home-decoration, kitchen-accessories, laptops, mens-shirts, mens-shoes, mens-watches, mobile-accessories, motorcycle, skin-care, smartphones, sports-accessories, sunglasses, tablets, tops, vehicle, womens-bags, womens-dresses, womens-jewellery, womens-shoes, womens-watches (name เป็น Title Case ของ slug เช่น "Home Decoration", "Men's Shirts", "Women's Jewellery")
- SELECT count(*) FROM "Product" ได้ 208 และนับตามหมวดได้ groceries 27, beauty 5, หมวดอื่นหมวดละ 8
- สินค้า id 1 (ชิ้นแรกของ beauty) เป็นค่าคงที่ ไม่สุ่ม: title "Velvet Matte Lipstick", description "Long-wearing matte lipstick with a lightweight, non-drying formula in a true-red shade.", price 9.99, discountPercentage 10.48, rating 4.6, stock 42, brand "Lumina", sku "BEA-LUM-001", tags ["beauty","lipstick"], barcode "8901234567891", width 3.2 height 9.5 depth 3.2 weight 2, warrantyInformation "No warranty", shippingInformation "Ships in 1-2 business days", availabilityStatus "In Stock", returnPolicy "30 days return policy", minimumOrderQuantity 1
- สินค้า id 1 มี qrCode https://picsum.photos/seed/product-1-qr/200/200, thumbnail https://picsum.photos/seed/product-1-thumb/300/300, images สองรูปคือ .../product-1-a/600/600 และ .../product-1-b/600/600, createdAt 2026-01-15T08:00:00.000Z, updatedAt 2026-08-20T11:30:00.000Z
- รีวิวสามรายการของสินค้า id 1 เป็นค่าคงที่: (5, "Stays on all day, love the finish.", 2026-06-02T10:15:00.000Z, Aom Suksawat, aom.suksawat@example.com), (4, "Great color but a bit drying on my lips.", 2026-06-10T14:30:00.000Z, Beth Carter, beth.carter@example.com), (5, "Repurchased three times already.", 2026-06-18T09:05:00.000Z, Nok Chaiyaporn, nok.chaiyaporn@example.com)
- ทุกคอลัมน์ของตาราง Product มีค่าครบทุกแถว ไม่มี NULL ยกเว้น discountPercentage ที่เป็น NULL ได้ และชื่อสินค้าต้องไม่ซ้ำกันภายในหมวดเดียวกัน (SELECT ชื่อซ้ำต่อหมวดต้องได้ 0 แถว)
- ราคา, rating, discountPercentage, width, height, depth ทุกแถวมีทศนิยมไม่เกินสองตำแหน่ง
- สินค้าที่สุ่มมี tags สองค่าคือ slug ของหมวดกับคำนามหนึ่งคำ, images 1-4 รูปต่อชิ้น พร้อม thumbnail และ qrCode เป็น URL, createdAt/updatedAt เป็นวันเวลาย้อนหลัง
- SELECT id, title, price, "discountPercentage", brand FROM "Product" WHERE id = 1 ได้ 1 | Velvet Matte Lipstick | 9.99 | 10.48 | Lumina
- สินค้าที่เหลือสุ่มด้วย faker: ชื่อไม่ซ้ำในหมวดเดียวกัน (groceries ใช้คำศัพท์อาหาร), ประมาณ 1 ใน 3 ไม่มีส่วนลด ที่เหลือส่วนลด 1-25, ราคา 4-1999, rating 2.5-5, สต็อก 0-100, แบรนด์จากชื่อบริษัท, sku 8 ตัวอักษรพิมพ์ใหญ่, รีวิวชิ้นละ 3 รายการ
- warrantyInformation, shippingInformation, availabilityStatus, returnPolicy มาจากชุดตัวเลือกคงที่ (เช่น "No warranty", "1 year warranty" / "Ships overnight" / "In Stock", "Low Stock", "Out of Stock" / "30 days return policy") ไม่ใช่ข้อความอิสระ
- ถ้าเจอ slug ที่ไม่มีในตาราง Category ต้อง throw error ที่บอกชื่อ slug
- npx oxlint บนไฟล์ seed script ไม่มี output และไม่มี any / as / !

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่ (faker 10.6.0 ติดตั้งไว้แล้ว)
- ห้ามรัน script ให้ผมรันเอง
- ยังไม่ต้องสร้าง controller หรือ endpoint ของสินค้า