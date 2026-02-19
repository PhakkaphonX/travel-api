import express from 'express';
import { createClient } from '@supabase/supabase-js';
import cors from 'cors';
import dotenv from 'dotenv';

// โหลดค่าจากไฟล์ .env
dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// ตรวจสอบว่ามีค่า Environment Variables ครบหรือไม่
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    console.error("Missing Supabase credentials in .env file");
}

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
);

// GET: ดึงแพ็กเกจทั้งหมด
app.get('/api/packages', async (req, res) => {
    const { data, error } = await supabase
        .from('packages')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

// POST: เพิ่มแพ็กเกจใหม่
app.post('/api/packages', async (req, res) => {
    const { name, price, description } = req.body;

    if (!name || !price) {
        return res.status(400).json({ error: 'กรุณาระบุชื่อและราคาแพ็กเกจ' });
    }

    const { data, error } = await supabase
        .from('packages')
        .insert([{ name, price, description }])
        .select();

    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json(data[0]);
});

// สำหรับทดสอบรันในเครื่อง (Local)
if (process.env.NODE_ENV !== 'production') {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
}

// Export app สำหรับ Vercel
export default app;