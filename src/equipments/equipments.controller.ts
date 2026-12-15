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
import { EquipmentsService } from './equipments.service.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import {
  CreateEquipmentSchema,
  UpdateEquipmentSchema,
  QueryEquipmentsSchema,
  SearchEquipmentsSchema,
  type CreateEquipmentDto,
  type UpdateEquipmentDto,
  type QueryEquipmentsDto,
  type SearchEquipmentsDto,
} from './schemas/equipment.schema.js';

@Controller({ path: 'equipments', version: '2' })
export class EquipmentsController {
  constructor(private readonly service: EquipmentsService) {}

  @Get()
  findAll(
    @Query(new ZodValidationPipe(QueryEquipmentsSchema))
    query: QueryEquipmentsDto,
  ) {
    return this.service.findAll(
      query.type,
      query.status,
      query.page,
      query.limit,
    );
  }

  @Get('search') // ต้องอยู่ก่อน ':id'
  search(
    @Query(new ZodValidationPipe(SearchEquipmentsSchema))
    query: SearchEquipmentsDto,
  ) {
    return { data: this.service.search(query.q) };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post()
  create(
    @Body(new ZodValidationPipe(CreateEquipmentSchema))
    dto: CreateEquipmentDto,
  ) {
    return this.service.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(UpdateEquipmentSchema))
    dto: UpdateEquipmentDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.service.remove(id);
  }
}