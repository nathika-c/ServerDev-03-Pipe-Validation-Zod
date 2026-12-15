import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { BookingsService } from './bookings.service.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import {
  CreateBookingSchema,
  UpdateBookingSchema,
  QueryBookingsSchema,
  SearchBookingsSchema,
  type CreateBookingDto,
  type UpdateBookingDto,
  type QueryBookingsDto,
  type SearchBookingsDto,
} from './schemas/booking.schemas.js';

// เส้นทางของ Controller --> /v2/bookings
@Controller({ path: 'bookings', version: '2' })
export class BookingsController {
  constructor(private readonly service: BookingsService) {}

  // ดึงรายการจองทั้งหมด พร้อมแบ่งหน้า
  @Get()
  findAll(
    @Query(new ZodValidationPipe(QueryBookingsSchema)) query: QueryBookingsDto,
  ) {
    return this.service.findAll(query.room, query.date, query.page, query.limit);
  }

  // ค้นหาการจองจากชื่อผู้จอง
  @Get('search') // ต้องอยู่ก่อน ':id'
  search(
    @Query(new ZodValidationPipe(SearchBookingsSchema)) query: SearchBookingsDto,
  ) {
    return { data: this.service.search(query.q) };
  }

  // ดึงข้อมูลตามรหัสการจอง
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  // สร้างการจองใหม่
  @Post()
  create(
    @Body(new ZodValidationPipe(CreateBookingSchema)) dto: CreateBookingDto,
  ) {
    return this.service.create(dto);
  }

  // แก้ไขการจอง
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(UpdateBookingSchema)) dto: UpdateBookingDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.service.remove(id);
  }
}