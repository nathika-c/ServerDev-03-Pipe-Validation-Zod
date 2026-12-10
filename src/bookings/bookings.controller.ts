import {
  BadRequestException, Body, Controller, Delete, Get, HttpCode,
  Param, ParseIntPipe, Patch, Post, Query,
} from '@nestjs/common';
import { BookingsService } from './bookings.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
type UpdateBookingDto = Partial<CreateBookingDto>;

//กำหนดค่าสำหรับตรวจสอบ
const MAX_LIMIT = 50; 
const ROOMS = ['R301', 'R302', 'R401', 'R402'];

// ตรวจว่าเป็น "จำนวนเต็ม" และอยู่ในช่วง min ถึง max
const isInt = (v: unknown, min: number, max: number) =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;

// รูปแบบ YYYY-MM-DD และต้องเป็นวันที่ที่มีอยู่จริงในปฏิทิน
const isValidDate = (v: unknown): boolean => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};

//เส้นทางของ Controller --> /v3/bookings
@Controller({ path: 'bookings', version: '3' })

export class BookingsController {
  constructor(private readonly service: BookingsService) {}
  // ดึงรายการจองทั้งหมด พร้อมแบ่งหน้า
  @Get()
  findAll(
    @Query('room') room?: string,
    @Query('date') date?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    if (room !== undefined && !ROOMS.includes(room)) {
      throw new BadRequestException(`room ต้องเป็นหนึ่งใน ${ROOMS.join(', ')}`);
    }
    if (date !== undefined && !isValidDate(date)) {
      throw new BadRequestException('date ต้องอยู่ในรูปแบบ YYYY-MM-DD');
    }
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    if (!Number.isInteger(pageNumber) || pageNumber < 1) {
      throw new BadRequestException('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
    }
    if (!Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > MAX_LIMIT) {
      throw new BadRequestException(`limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง ${MAX_LIMIT}`);
    }
    return this.service.findAll(room, date, pageNumber, limitNumber);
  }

  //ค้นหาการจอง
  @Get('search') // ต้องอยู่ก่อน ':id'
  search(@Query('q') q?: string) {
    if (!q || q.trim() === '') {
      throw new BadRequestException('ต้องระบุคำค้น q ใน Query String');
    }
    return { data: this.service.search(q) };
  }

  //ดึงข้อมูลตามรหัสการจอง
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  //สร้างการจองใหม่
  @Post()
  create(@Body() dto: CreateBookingDto) {
    this.validateBody(dto, false);
    return this.service.create(dto);
  }

  //แก้ไขการจอง
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBookingDto) {
    this.validateBody(dto, true);
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.service.remove(id);
  }

  //ตรวจ body ของ POST / PATCH ด้วยชุดกฎเดียวกัน
  // partial = true สำหรับ PATCH (ตรวจเฉพาะเขตข้อมูลที่ส่งมา)
  private validateBody(body: any, partial: boolean): void {
    const b = body ?? {};
    const errors: string[] = [];
    const rules: [string, (v: any) => boolean, string][] = [
      ['room', (v) => ROOMS.includes(v), `room ต้องเป็นหนึ่งใน ${ROOMS.join(', ')}`],
      [
        'bookedBy',
        (v) => typeof v === 'string' && v.length >= 1 && v.length <= 80,
        'bookedBy ต้องเป็นข้อความยาว 1 ถึง 80 อักขระ',
      ],
      ['date', isValidDate, 'date ต้องอยู่ในรูปแบบ YYYY-MM-DD'],
      ['startHour', (v) => isInt(v, 8, 18), 'startHour ต้องเป็นจำนวนเต็ม 8 ถึง 18'],
      ['hours', (v) => isInt(v, 1, 4), 'hours ต้องเป็นจำนวนเต็ม 1 ถึง 4'],
    ];
    for (const [key, ok, msg] of rules) {
      if (partial && b[key] === undefined) continue;
      if (!ok(b[key])) errors.push(msg);
    }
    if (errors.length > 0) throw new BadRequestException(errors);
  }
}