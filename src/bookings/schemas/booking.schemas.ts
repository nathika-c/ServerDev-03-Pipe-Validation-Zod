import { z } from 'zod';

export const RoomSchema = z.enum(['R301', 'R302', 'R401', 'R402']);

// ตรวจวันที่มีอยู่จริงตามปฏิทิน: สร้างวันที่แล้วเทียบกลับว่าค่าเดิมไม่เปลี่ยน
const isRealDate = (value: string): boolean => {
  // รูปแบบผิดให้ regex เป็นตัวรายงาน ไม่ต้องรายงานซ้ำ
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return true;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

// ขั้นแรกตรวจรูปแบบด้วย regex แล้วจึงตรวจความมีอยู่จริงด้วย refine
export const DateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'date ต้องอยู่ในรูปแบบ YYYY-MM-DD')
  .refine(isRealDate, { message: 'date ต้องเป็นวันที่ที่มีอยู่จริงตามปฏิทิน' });

// Schema พื้นฐาน (ยังไม่ใส่ .refine ระดับอ็อบเจกต์ เพื่อให้ใช้ .partial() ต่อได้)
const BookingBaseSchema = z.object({
  room: RoomSchema,
  bookedBy: z.string().trim()
    .min(1, 'bookedBy ต้องมีความยาวอย่างน้อย 1 อักขระ')
    .max(80, 'bookedBy ต้องยาวไม่เกิน 80 อักขระ'),
  date: DateStringSchema,
  startHour: z.number()
    .int('startHour ต้องเป็นจำนวนเต็ม')
    .min(8, 'startHour ต้องตั้งแต่ 8 ขึ้นไป')
    .max(18, 'startHour ต้องไม่เกิน 18'),
  hours: z.number()
    .int('hours ต้องเป็นจำนวนเต็ม')
    .min(1, 'hours ต้องตั้งแต่ 1 ขึ้นไป')
    .max(4, 'hours ต้องไม่เกิน 4'),
});

const END_TIME_MESSAGE = 'เวลาสิ้นสุดการจอง (startHour + hours) ต้องไม่เกิน 20 นาฬิกา';

export const CreateBookingSchema = BookingBaseSchema.refine(
  (data) => data.startHour + data.hours <= 20,
  { message: END_TIME_MESSAGE, path: ['hours'] },
);

export const UpdateBookingSchema = BookingBaseSchema
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(
    (data) =>
      data.startHour === undefined ||
      data.hours === undefined ||
      data.startHour + data.hours <= 20,
    { message: END_TIME_MESSAGE, path: ['hours'] },
  );

export const QueryBookingsSchema = z.object({
  room: RoomSchema.optional(),
  date: DateStringSchema.optional(),
  page: z.coerce
    .number()
    .int('page ต้องเป็นจำนวนเต็ม')
    .min(1, 'page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป')
    .default(1),
  limit: z.coerce
    .number()
    .int('limit ต้องเป็นจำนวนเต็ม')
    .min(1, 'limit ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป')
    .max(50, 'limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง 50')
    .default(10),
});

export const SearchBookingsSchema = z.object({
  q: z.string({ error: 'ต้องระบุคำค้น q ใน Query String' })
    .trim()
    .min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export type CreateBookingDto = z.infer<typeof CreateBookingSchema>;
export type UpdateBookingDto = z.infer<typeof UpdateBookingSchema>;
export type QueryBookingsDto = z.infer<typeof QueryBookingsSchema>;
export type SearchBookingsDto = z.infer<typeof SearchBookingsSchema>;