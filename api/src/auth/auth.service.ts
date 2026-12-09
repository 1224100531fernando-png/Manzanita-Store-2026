import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { LoginDto, UpdateProfileDto } from './auth.schemas.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async login({ email, password }: LoginDto) {
    const user = await this.users.findByEmail(email);
    const ok = user && (await bcrypt.compare(password, user.password));

    if (!user || !ok) {
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }

    if (!user.active) {
      throw new UnauthorizedException('Tu cuenta esta desactivada');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };

    return {
      access_token: await this.jwt.signAsync(payload),
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  async me(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado');
    }

    return user;
  }

  async updateProfile(id: number, dto: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user || !(await bcrypt.compare(dto.currentPassword, user.password))) {
      throw new BadRequestException('Contraseña actual incorrecta');
    }

    return this.prisma.user.update({
      where: { id },
      data: {
        name: dto.name,
        ...(dto.password
          ? { password: await bcrypt.hash(dto.password, 10) }
          : {}),
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });
  }
}


