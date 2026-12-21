import { Module } from '@nestjs/common';
import { PrismaService } from './prismas.service.js';

@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}