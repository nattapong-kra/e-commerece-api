สร้าง endpoint POST /auth/signup ที่รับอีเมลกับรหัสผ่านแล้วสร้างผู้ใช้ใหม่ ตาม docs/auth-spec.md
@docs/auth-spec.md @prisma/schema.prisma

ผลลัพธ์ที่ต้องได้:
- POST /auth/signup ด้วย {"email":"student@example.com","password":"secret123","name":"Student"} → 201 และ body เป็น { id, email, name, role, createdAt } ตาม docs/auth-spec.md
- body ที่ตอบกลับต้องไม่มีรหัสผ่านหรือ hash ไม่ว่าจะชื่อฟิลด์อะไร — และต้องกันด้วยการประกอบ object ขึ้นใหม่ทีละฟิลด์ ไม่ใช่ลบฟิลด์ทิ้งทีหลัง
- รหัสผ่านถูกเก็บแบบ hash ด้วย bcrypt cost 10 — ค่าในฐานข้อมูลขึ้นต้นด้วย $2b$10$ และยาว 60 ตัวอักษร ห้ามเก็บรหัสผ่านดิบ
- สมัครด้วยอีเมลที่มีอยู่แล้ว → 409 message "Email already registered" โดยจับ error รหัส P2002 ของ Prisma ไม่ใช่ปล่อยให้กลายเป็น 500
- email ผิดรูป, password สั้นกว่า 8 ตัว หรือ field ไหนขาด → 400 message เป็น array ตามรูปแบบเดิมของ ValidationPipe
- โค้ดที่เรียก bcrypt อยู่ที่เดียวในโปรเจกต์ ที่อื่นเรียกผ่าน service ตัวนั้น เพราะบทถัดไปจะใช้ตอน login ด้วย
- endpoint เดิมทั้งหกเส้นไม่เปลี่ยน — npm run test:e2e ยังได้ Tests  11 passed (11)

ขอบเขต:
- ห้ามติดตั้ง dependency ใหม่ (bcrypt ติดตั้งแล้ว)
- ห้ามแตะไฟล์ใน test/ และห้ามแก้อะไรใน prisma/
- ยังไม่ต้องทำ login, token, guard หรือ GET /auth/me
- ห้าม console.log ค่า password หรือ hash
- ห้ามใช้ any, as หรือ !