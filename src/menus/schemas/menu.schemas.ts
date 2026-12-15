import { z } from 'zod';

export const MenuCategorySchema = z.enum([
  'rice',
  'noodle',
  'drink',
  'dessert',
]);

// Schema พื้นฐาน (ยังไม่ใส่ .refine เพื่อให้ใช้ .partial() ต่อได้)
const MenuBaseSchema = z.object({
  name: z.string().trim()
    .min(1, 'name ต้องมีความยาวอย่างน้อย 1 อักขระ')
    .max(120, 'name ต้องยาวไม่เกิน 120 อักขระ'),
  shop: z.string().trim()
    .min(1, 'shop ต้องมีความยาวอย่างน้อย 1 อักขระ')
    .max(60, 'shop ต้องยาวไม่เกิน 60 อักขระ'),
  category: MenuCategorySchema,
  price: z.number()
    .int('price ต้องเป็นจำนวนเต็ม')
    .min(10, 'price ต้องตั้งแต่ 10 ขึ้นไป')
    .max(500, 'price ต้องไม่เกิน 500'),
  spicyLevel: z.number()
    .int('spicyLevel ต้องเป็นจำนวนเต็ม')
    .min(0, 'spicyLevel ต้องตั้งแต่ 0 ขึ้นไป')
    .max(5, 'spicyLevel ต้องไม่เกิน 5'),
});

const NOT_SPICY_MESSAGE =
  'เมนูหมวด drink และ dessert ต้องตั้ง spicyLevel เป็น 0';

const isNonSpicyCategory = (category: string | undefined) =>
  category === 'drink' || category === 'dessert';

export const CreateMenuSchema = MenuBaseSchema.refine(
  (data) => !isNonSpicyCategory(data.category) || data.spicyLevel === 0,
  { message: NOT_SPICY_MESSAGE, path: ['spicyLevel'] },
);

export const UpdateMenuSchema = MenuBaseSchema
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine(
    (data) =>
      !isNonSpicyCategory(data.category) ||
      data.spicyLevel === undefined ||
      data.spicyLevel === 0,
    { message: NOT_SPICY_MESSAGE, path: ['spicyLevel'] },
  );

export const QueryMenusSchema = z.object({
  category: MenuCategorySchema.optional(),
  shop: z.string().trim().min(1, 'shop ต้องไม่เป็นค่าว่าง').optional(),
  // ใช้ regex แทน z.coerce เพราะ coerce จะแปลง '' เป็น 0 แล้วผ่านโดยไม่ตั้งใจ
  maxPrice: z.string()
    .regex(/^\d+$/, 'maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป')
    .transform(Number)
    .optional(),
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

export const SearchMenusSchema = z.object({
  q: z.string({ error: 'ต้องระบุคำค้น q ใน Query String' })
    .trim()
    .min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export type CreateMenuDto = z.infer<typeof CreateMenuSchema>;
export type UpdateMenuDto = z.infer<typeof UpdateMenuSchema>;
export type QueryMenusDto = z.infer<typeof QueryMenusSchema>;
export type SearchMenusDto = z.infer<typeof SearchMenusSchema>;