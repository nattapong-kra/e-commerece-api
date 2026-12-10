เปิด CORS ให้ React app ที่ localhost:5173 เรียก API ได้ โดยอ่าน origin จาก environment
@src/main.ts

ผลลัพธ์ที่ต้องได้:
- origin ที่อนุญาตอ่านจาก environment variable ชื่อ CORS_ORIGIN (ใน .env มีค่า http://localhost:5173 อยู่แล้ว) ถ้าไม่ได้ตั้งค่าไว้ ให้ใช้ http://localhost:5173
- curl -s -i -H 'Origin: http://localhost:5173' http://localhost:3000/products/categories ได้ header Access-Control-Allow-Origin: http://localhost:5173
- ยิงด้วย Origin: http://evil.test ต้องไม่ได้ header ที่มีค่า http://evil.test หรือ * — origin ที่อนุญาตมีค่าเดียวคือค่าจาก CORS_ORIGIN
- เปลี่ยน CORS_ORIGIN ใน .env แล้ว restart ค่าใน header ต้องเปลี่ยนตามโดยไม่แก้โค้ด
- response ไม่มี header Access-Control-Allow-Credentials (React app เรียกด้วย axios แบบไม่ส่ง cookie)
- validation เดิมยังทำงานเหมือนเดิม (GET /products?limit=0 ยังได้ 400) และ API ยังฟังที่พอร์ตจาก PORT

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่
- ยังไม่ต้องตั้งค่า Swagger