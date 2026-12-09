import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  Req,
  ForbiddenException,
} from '@nestjs/common';

import { AuthGuard } from '../auth/auth.guard.js';
import { AdminGuard } from '../auth/admin.guard.js';
import { UsersService } from './users.service.js';

import {
  createUserSchema,
  updateUserSchema,
  idSchema,
  listUsersSchema,
  type CreateUserDto,
  type UpdateUserDto,
  type ListUsersDto,
} from './user.schemas.js';

@UseGuards(AuthGuard, AdminGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll(@Query({ schema: listUsersSchema }) query: ListUsersDto) {
    return this.usersService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', { schema: idSchema }) id: number) {
    return this.usersService.findOne(id);
  }

  @Post()
  create(@Body({ schema: createUserSchema }) dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: idSchema }) id: number,
    @Body({ schema: updateUserSchema }) dto: UpdateUserDto,
  ) {
    return this.usersService.update(id, dto);
  }

  @Delete(':id')
  remove(
    @Param('id', { schema: idSchema }) id: number,
    @Req() req: any,
  ) {
    if (id === req.user.sub) {
      throw new ForbiddenException(
        'No puedes desactivar tu propia cuenta',
      );
    }

    return this.usersService.remove(id);
  }

  @Patch(':id/activate')
  activate(@Param('id', { schema: idSchema }) id: number) {
    return this.usersService.activate(id);
  }
}

