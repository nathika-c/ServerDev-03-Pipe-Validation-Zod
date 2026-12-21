import { Module } from '@nestjs/common';
import { BooksService } from './books.service.js';
import { BooksController } from './books.controller.js';
import { PrismaModule } from '../prismas/prismas.module.js'; //เพิ่มเข้ามาในใบงาน4
@Module({
  imports: [PrismaModule], //เพิ่มเข้ามาในใบงาน4
  controllers: [BooksController],
  providers: [BooksService],
})
export class BooksModule {}