import {
  BadRequestException, Body, Controller, Delete, Get, HttpCode,
  Param, ParseIntPipe, Patch, Post, Query,
} from '@nestjs/common';
import { EquipmentsService } from './equipments.service.js';

const MAX_LIMIT = 50;
const TYPES = ['camera', 'laptop', 'sensor', 'projector'];
const STATUSES = ['available', 'borrowed', 'repair'];

interface CreateEquipmentDto {
  name: string;
  type: (typeof TYPES)[number];
  status: (typeof STATUSES)[number];
  pricePerDay: number;
  year: number;
}

type UpdateEquipmentDto = Partial<CreateEquipmentDto>;

const isInt = (v: unknown, min: number, max: number) =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;

@Controller({ path: 'equipments', version: '1' })
export class EquipmentsController {
  constructor(private readonly service: EquipmentsService) {}

  @Get()
  findAll(
    @Query('type') type?: string,
    @Query('status') status?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    if (type !== undefined && !TYPES.includes(type)) {
      throw new BadRequestException(`type ต้องเป็นหนึ่งใน ${TYPES.join(', ')}`);
    }
    if (status !== undefined && !STATUSES.includes(status)) {
      throw new BadRequestException(`status ต้องเป็นหนึ่งใน ${STATUSES.join(', ')}`);
    }
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    if (!Number.isInteger(pageNumber) || pageNumber < 1) {
      throw new BadRequestException('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
    }
    if (!Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > MAX_LIMIT) {
      throw new BadRequestException(`limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง ${MAX_LIMIT}`);
    }
    return this.service.findAll(type, status, pageNumber, limitNumber);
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
  create(@Body() dto: CreateEquipmentDto) {
    this.validateBody(dto, false);
    return this.service.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEquipmentDto) {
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
      ['type', (v) => TYPES.includes(v), `type ต้องเป็นหนึ่งใน ${TYPES.join(', ')}`],
      ['status', (v) => STATUSES.includes(v), `status ต้องเป็นหนึ่งใน ${STATUSES.join(', ')}`],
      ['pricePerDay', (v) => isInt(v, 0, 5000), 'pricePerDay ต้องเป็นจำนวนเต็ม 0 ถึง 5000'],
      ['year', (v) => isInt(v, 2550, 2569), 'year ต้องเป็นจำนวนเต็ม 2550 ถึง 2569'],
    ];
    for (const [key, ok, msg] of rules) {
      if (partial && b[key] === undefined) continue;
      if (!ok(b[key])) errors.push(msg);
    }
    if (errors.length > 0) throw new BadRequestException(errors);
  }
}