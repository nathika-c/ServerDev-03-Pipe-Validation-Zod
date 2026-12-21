import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, type Menu } from '../generated/prisma/client.js';
import { PrismaService } from '../prismas/prismas.service.js';
import type { CreateMenuDto, UpdateMenuDto } from './schemas/menu.schemas.js';

@Injectable()
export class MenusService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    shop: string | undefined,
    category: string | undefined,
    maxPrice: number | undefined,
    page: number,
    limit: number,
  ) {
    // Prisma จะข้ามเงื่อนไขที่มีค่าเป็น undefined
    const where: Prisma.MenuWhereInput = {
      shop,
      category,
      price: maxPrice === undefined ? undefined : { lte: maxPrice },
    };
    return this.prisma.$transaction(async (tx) => {
      const total = await tx.menu.count({ where });
      const totalPages = Math.ceil(total / limit);
      const data =
        page > totalPages
          ? []
          : await tx.menu.findMany({
              where,
              skip: (page - 1) * limit,
              take: limit,
              orderBy: { id: 'asc' },
            });
      return {
        data: data.map((menu) => this.toResponse(menu)),
        meta: { page, limit, total, totalPages },
      };
    });
  }

  async search(keyword: string) {
    const k = keyword.toLowerCase();
    const rows = await this.prisma.$queryRaw<Menu[]>`
      SELECT id, name, shop, category, price, spicyLevel, sku
      FROM menus
      WHERE LOCATE(CAST(${k} AS BINARY), CAST(LOWER(name) AS BINARY)) > 0
         OR LOCATE(CAST(${k} AS BINARY), CAST(LOWER(shop) AS BINARY)) > 0
      ORDER BY id ASC
    `;
    return rows.map((menu) => this.toResponse(menu));
  }

  async findOne(id: number) {
    const menu = await this.prisma.menu.findUnique({ where: { id } });
    if (!menu) throw new NotFoundException(`ไม่พบเมนูรหัส ${id}`);
    return this.toResponse(menu);
  }

  async create(data: CreateMenuDto) {
    try {
      return this.toResponse(await this.prisma.menu.create({ data }));
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  async update(id: number, data: UpdateMenuDto) {
    try {
      const menu = await this.prisma.menu.update({ where: { id }, data });
      return this.toResponse(menu);
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }

  async remove(id: number): Promise<void> {
    try {
      await this.prisma.menu.delete({ where: { id } });
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }

  private toResponse(menu: Menu) {
    return { ...menu, price: Number(menu.price) };
  }

  private toHttpError(error: unknown, id?: number): unknown {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
      return error;
    }
    if (error.code === 'P2025' && id !== undefined) {
      return new NotFoundException(`ไม่พบเมนูรหัส ${id}`);
    }
    if (error.code === 'P2002') {
      return new ConflictException({
        statusCode: 409,
        message: 'ข้อมูลซ้ำกับรายการที่มีอยู่แล้ว',
        errors: [{ field: 'sku', message: 'sku นี้ถูกใช้ไปแล้ว' }],
      });
    }
    return error;
  }
}
