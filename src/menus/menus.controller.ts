import {
  BadRequestException, Body, Controller, Delete, Get, HttpCode,
  Param, ParseIntPipe, Patch, Post, Query,
} from '@nestjs/common';
import { MenusService } from './menus.service.js';
import { CreateMenuDto } from './dto/create-menu.dto.js';
import { UpdateMenuDto } from './dto/update-menu.dto.js';

const MAX_LIMIT = 50;
const CATEGORIES = ['rice', 'noodle', 'drink', 'dessert'];

const isInt = (v: unknown, min: number, max: number) =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;

@Controller({ path: 'menus', version: '2' })
export class MenusController {
  constructor(private readonly service: MenusService) {}

  @Get()
  findAll(
    @Query('shop') shop?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    let maxPriceNumber: number | undefined;
    if (maxPrice !== undefined) {
      maxPriceNumber = Number(maxPrice);
      if (
        maxPrice.trim() === '' ||
        !Number.isInteger(maxPriceNumber) ||
        maxPriceNumber < 0
      ) {
        throw new BadRequestException('maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป');
      }
    }
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    if (!Number.isInteger(pageNumber) || pageNumber < 1) {
      throw new BadRequestException('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
    }
    if (!Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > MAX_LIMIT) {
      throw new BadRequestException(`limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง ${MAX_LIMIT}`);
    }
    return this.service.findAll(shop, maxPriceNumber, pageNumber, limitNumber);
  }

  @Get('search') // ต้องอยู่ก่อน ':id'
  search(@Query('q') q?: string) {
    if (!q || q.trim() === '') {
      throw new BadRequestException('ต้องระบุคำค้น q ใน Query String');
    }
    return { data: this.service.search(q) };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateMenuDto) {
    this.validateBody(dto, false);
    return this.service.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMenuDto) {
    this.validateBody(dto, true);
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.service.remove(id);
  }

  // partial = true สำหรับ PATCH (ตรวจเฉพาะเขตข้อมูลที่ส่งมา)
  private validateBody(body: any, partial: boolean): void {
    const b = body ?? {};
    const errors: string[] = [];
    const rules: [string, (v: any) => boolean, string][] = [
      [
        'name',
        (v) => typeof v === 'string' && v.length >= 1 && v.length <= 120,
        'name ต้องเป็นข้อความยาว 1 ถึง 120 อักขระ',
      ],
      [
        'shop',
        (v) => typeof v === 'string' && v.length >= 1 && v.length <= 60,
        'shop ต้องเป็นข้อความยาว 1 ถึง 60 อักขระ',
      ],
      [
        'category',
        (v) => CATEGORIES.includes(v),
        `category ต้องเป็นหนึ่งใน ${CATEGORIES.join(', ')}`,
      ],
      ['price', (v) => isInt(v, 10, 500), 'price ต้องเป็นจำนวนเต็ม 10 ถึง 500'],
      ['spicyLevel', (v) => isInt(v, 0, 5), 'spicyLevel ต้องเป็นจำนวนเต็ม 0 ถึง 5'],
    ];
    for (const [key, ok, msg] of rules) {
      if (partial && b[key] === undefined) continue;
      if (!ok(b[key])) errors.push(msg);
    }
    if (errors.length > 0) throw new BadRequestException(errors);
  }
}