# nacktk.github.io

## Workflow
1. งานสร้างหรือแก้เว็บ → ให้ sub-agent `kuikannoi` (creator) ทำ
2. ก่อน commit/push/launch ทุกครั้ง → ให้ `kuikannoi-checker` ตรวจ
3. ถ้า checker รายงาน ⚠️ → ส่งกลับให้ `kuikannoi` แก้ แล้วตรวจซ้ำจนผ่าน
4. ผ่านแล้วค่อย commit และ push (merge เข้า `main` = launch ต้องให้ผู้ใช้ยืนยันก่อน)
