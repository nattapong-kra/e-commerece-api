ตั้งค่า Swagger UI ที่ /api และเปิดใช้ CLI plugin ของ @nestjs/swagger
@src/main.ts @nest-cli.json

ผลลัพธ์ที่ต้องได้:
- หลัง restart npm run start:dev เปิด http://localhost:3000/api ได้หน้า Swagger UI status 200
- http://localhost:3000/api-json คืน OpenAPI document ที่ info.title เป็น E-commerce API, info.version เป็น 1.0 และ description อ้างถึง docs/api-spec.md
- paths มีครบ /products/categories, /products/category/{slug}, /products, /products/{id}, /carts/add
- components.schemas มี AddCartDto, CartProductDto และ AddressDto ทั้งที่ยังไม่มี decorator ของ swagger ใน DTO (แปลว่า CLI plugin ของ @nestjs/swagger ทำงานจริง)
- CORS และ validation เดิมยังทำงานเหมือนเดิม

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่ (@nestjs/swagger ติดตั้งแล้ว)
- ห้ามใส่ decorator ของ swagger ใน controller หรือ DTO ในรอบนี้