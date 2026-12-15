import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// تأكد أنك ثبتت المكتبة: npm install @supabase/supabase-js

// إعداد الاتصال بـ Supabase
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // تجهيز اسم الملف: نزيل الحروف غير الآمنة/غير ASCII ونستبدل المسافات
    const originalName = file.name;
    const extensionMatch = originalName.match(/(\.[^./\\]+)$/);
    const ext = extensionMatch ? extensionMatch[1] : "";
    const baseName = originalName.replace(/(\.[^./\\]+)$/, "");

    // Normalize Unicode (remove accents), then replace any character that is not a-zA-Z0-9-_ with '-'
    const safeBase = baseName
      .normalize('NFKD')
      .replace(/\p{Diacritic}/gu, '')
      .replace(/[^\p{ASCII}]/g, '')
      .replace(/[^a-zA-Z0-9-_]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase();

    const fileName = `${Date.now()}-${safeBase}${ext}`;
    
    // تحويل الملف إلى Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 1. الرفع إلى Supabase Storage (Bucket: uploads)
    const { error } = await supabase.storage
      .from("uploads") 
      .upload(fileName, buffer, {
        contentType: file.type,
        upsert: false
      });

    if (error) {
      console.error("Supabase Upload Error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // 2. الحصول على الرابط العام للصورة
    const { data: publicUrlData } = supabase.storage
      .from("uploads")
      .getPublicUrl(fileName);

    // إرجاع الرابط
    return NextResponse.json({ url: publicUrlData.publicUrl });

  } catch (error) {
    console.error("Server Error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}