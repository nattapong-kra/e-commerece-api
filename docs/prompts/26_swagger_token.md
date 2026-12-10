เปิดปุ่ม Authorize ใน Swagger UI ให้ทดสอบ endpoint ที่ต้องใช้ token ได้
@src/main.ts @src/auth/auth.controller.ts @src/orders/orders.controller.ts

ผลลัพธ์ที่ต้องได้:
- Swagger UI ที่ /api มีปุ่ม Authorize — วาง access token ลงไปแล้วกด Try it out ที่ GET /auth/me และ GET /orders/me ได้ 200
- /api-json มี components.securitySchemes แบบ type: http, scheme: bearer, bearerFormat: JWT
- ณ ตอนนี้มีเฉพาะ /auth/me กับ /orders/me เท่านั้นที่มี security กำกับไว้ ส่วนหกเส้นที่เป็น public ต้องไม่มี
- endpoint สาธารณะยังกด Try it out ได้โดยไม่ต้อง Authorize
- npm run test:e2e ยังได้ Tests  11 passed (11)

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่ (@nestjs/swagger ติดตั้งแล้ว)
- ห้ามแก้ logic ของ endpoint ไหนเลย เพิ่มได้แค่การตั้งค่า Swagger กับ decorator
- ห้ามใส่ addApiKey, addOAuth2, addTag หรือ scheme อื่นที่ไม่ได้ขอ
- ห้ามแตะไฟล์ใน test/