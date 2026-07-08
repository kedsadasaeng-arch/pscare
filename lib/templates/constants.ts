import type { TemplateCategory } from "@/lib/templates/types";

export const TEMPLATE_CATEGORIES: Array<{ value: TemplateCategory; label: string }> = [
  { value: "general", label: "ทั่วไป" },
  { value: "nursing", label: "เฝ้าไข้" },
  { value: "elderly", label: "ดูแลผู้สูงอายุ" },
  { value: "health", label: "สุขภาพ/แผลกดทับ" },
  { value: "promotion", label: "โปรโมชั่น" },
];

export const TEMPLATE_CATEGORY_LABELS: Record<TemplateCategory, string> = {
  general: "ทั่วไป",
  nursing: "เฝ้าไข้",
  elderly: "ดูแลผู้สูงอายุ",
  health: "สุขภาพ/แผลกดทับ",
  promotion: "โปรโมชั่น",
};

export const TEMPLATE_EXAMPLES = [
  {
    name: "วิธีป้องกันแผลกดทับ",
    category: "health" as const,
    title: "วิธีป้องกันแผลกดทับสำหรับผู้ป่วยติดเตียง",
    caption:
      "แผลกดทับเกิดจากแรงกดต่อเนื่องบนผิวหนัง 🛏️\n\n✅ เปลี่ยนท่าทุก 2 ชั่วโมง\n✅ รักษาความสะอาดและความชื้นผิว\n✅ ใช้เบาะรองนั่งที่เหมาะสม\n\nติดต่อสอบถามบริการเฝ้าไข้ได้ตลอด 24 ชม.",
  },
  {
    name: "ดูแลผู้สูงอายุ",
    category: "elderly" as const,
    title: "ดูแลผู้สูงอายุอย่างไรให้ปลอดภัย",
    caption:
      "การดูแลผู้สูงอายุต้องใส่ใจทั้งร่างกายและจิตใจ 👵👴\n\n• ตรวจวัดความดัน/น้ำตาลสม่ำเสมอ\n• จัดอาหารที่ย่อยง่าย\n• กระตุ้นการเคลื่อนไหวเบาๆ\n\nศูนย์ของเราพร้อมดูแลด้วยทีมมืออาชีพ",
  },
  {
    name: "เฝ้าไข้",
    category: "nursing" as const,
    title: "บริการเฝ้าไข้มืออาชีพ 24 ชั่วโมง",
    caption:
      "ไม่ต้องกังวลเมื่อคนที่คุณรักต้องพักฟื้นในโรงพยาบาล 💙\n\nทีมเฝ้าไข้ของเราผ่านการอบรม ดูแลอย่างใกล้ชิด\n\n📞 สอบถามรายละเอียดและราคาได้เลย",
  },
  {
    name: "โปรโมชั่น",
    category: "promotion" as const,
    title: "โปรโมชั่นพิเศษเดือนนี้",
    caption:
      "🎉 โปรโมชั่นสุดคุ้ม!\n\nลดค่าบริการเฝ้าไข้ 10% สำหรับลูกค้าใหม่\n\nรับสิทธิ์ได้ถึงสิ้นเดือน — จำนวนจำกัด",
  },
];

export function getCategoryLabel(category: TemplateCategory) {
  return TEMPLATE_CATEGORY_LABELS[category];
}
