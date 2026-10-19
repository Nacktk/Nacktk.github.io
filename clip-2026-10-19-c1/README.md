# คลิป 1/3 · 19 ต.ค. 2026 — แก้คำถามก่อนถาม AI เรื่องเงิน

```bash
npm install
pip install -U edge-tts
npm run all        # voice → timeline (words.json) → QA stills → mp4 → cover
```

- `npm run voice` สร้าง `public/voice.mp3` + `public/words.json` (edge-tts, th-TH-PremwadeeNeural, +8%) ถ้า words.json ว่าง จะหยุด
- `npm run timeline` เทียบ words.json กับสคริปต์ → `src/timeline.gen.ts` (เวลาเริ่มฉาก, cue, หน้าซับ) รายงาน token merge ใน `out/timeline-report.json`
- ถ้าเครื่องเรนเดอร์ต่อ fonts.gstatic.com ไม่ได้: `npm run fonts` แล้วใส่ `REMOTION_LOCAL_FONTS=1` หน้าคำสั่ง
- ชื่อช่อง: แก้ `CHANNEL_NAME` ใน `src/theme.ts`
