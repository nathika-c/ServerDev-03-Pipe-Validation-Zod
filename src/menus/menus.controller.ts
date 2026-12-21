import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { MenusService } from './menus.service.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import {
  CreateMenuSchema,
  MenuIdSchema,
  UpdateMenuSchema,
  QueryMenusSchema,
  SearchMenusSchema,
  type CreateMenuDto,
  type MenuIdDto,
  type UpdateMenuDto,
  type QueryMenusDto,
  type SearchMenusDto,
} from './schemas/menu.schemas.js';

@Controller({ path: 'menus', version: '3' })
export class MenusController {
  constructor(private readonly service: MenusService) {}

  @Get()
  findAll(
    @Query(new ZodValidationPipe(QueryMenusSchema)) query: QueryMenusDto,
  ) {
    return this.service.findAll(
      query.shop,
      query.category,
      query.maxPrice,
      query.page,
      query.limit,
    );
  }

  @Get('search') // ต้องอยู่ก่อน ':id'
  async search(
    @Query(new ZodValidationPipe(SearchMenusSchema)) query: SearchMenusDto,
  ) {
    return { data: await this.service.search(query.q) };
  }

  @Get(':id')
  findOne(@Param(new ZodValidationPipe(MenuIdSchema)) { id }: MenuIdDto) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body(new ZodValidationPipe(CreateMenuSchema)) dto: CreateMenuDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  update(
    @Param(new ZodValidationPipe(MenuIdSchema)) { id }: MenuIdDto,
    @Body(new ZodValidationPipe(UpdateMenuSchema)) dto: UpdateMenuDto,
  ) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(
    @Param(new ZodValidationPipe(MenuIdSchema)) { id }: MenuIdDto,
  ): Promise<void> {
    await this.service.remove(id);
  }
}
