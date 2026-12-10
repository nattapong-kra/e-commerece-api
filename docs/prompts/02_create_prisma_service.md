สร้าง PrismaModule กับ PrismaService แบบ global และเปิดใช้ ConfigModule ใน AppModule
@src/app.module.ts

ผลลัพธ์ที่ต้องได้:
- หลังผมรัน npx prisma generate แล้ว npm run build และ npm run lint ผ่านโดยไม่มี error
- npm run start:dev boot ผ่าน log มีบรรทัด PrismaModule dependencies initialized และ ConfigModule dependencies initialized
- มี class ชื่อ PrismaService (บทถัดไปจะ inject ด้วยชื่อนี้) ที่ inject ได้จากโมดูลไหนก็ได้โดยไม่ต้อง import PrismaModule ซ้ำ
- แอปเชื่อมต่อฐานข้อมูลตอนเริ่มและปิดการเชื่อมต่อตอนแอปปิด
- ค่าใน .env อ่านได้ผ่าน ConfigService ทุกโมดูล และ grep -r dotenv src/ ไม่มีผลลัพธ์
- curl -s http://localhost:3000 ยังได้ Hello World! เหมือนเดิม

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่
- ห้ามรัน prisma generate หรือ migrate ให้ผมรันเอง
- ยังไม่ต้องเพิ่ม model ใน schema.prisma และยังไม่ต้องสร้าง service หรือ controller ของสินค้า