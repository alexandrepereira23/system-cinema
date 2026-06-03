// src/auth/auth.service.ts
import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { Role } from './enums/role.enum';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const exists = await this.prisma.usuario.findUnique({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Email ja cadastrado.');

    const senhaHash = await bcrypt.hash(dto.senha, 10);
    const usuario = await this.prisma.usuario.create({
      data: {
        nome: dto.nome,
        email: dto.email,
        senha: senhaHash,
        role: dto.role ?? Role.CLIENTE,
      },
    });

    const { senha: _, ...result } = usuario;
    return result;
  }

  async login(dto: LoginDto) {
    const usuario = await this.prisma.usuario.findUnique({ where: { email: dto.email } });
    if (!usuario) throw new UnauthorizedException('Credenciais invalidas.');

    const senhaValida = await bcrypt.compare(dto.senha, usuario.senha);
    if (!senhaValida) throw new UnauthorizedException('Credenciais invalidas.');

    const payload = { sub: usuario.id, email: usuario.email, role: usuario.role };
    return { access_token: this.jwt.sign(payload) };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const usuario = await this.prisma.usuario.findUnique({ where: { email: dto.email } });
    if (!usuario) throw new NotFoundException('E-mail não encontrado.');

    const resetToken = randomUUID();
    const resetTokenExp = new Date(Date.now() + 60 * 60 * 1000); // expira em 1 hora

    await this.prisma.usuario.update({
      where: { id: usuario.id },
      data: { resetToken, resetTokenExp },
    });

    // Em produção, enviaria o token por e-mail.
    // Em ambiente acadêmico, retornamos o token diretamente.
    return {
      message: 'Token de redefinição gerado com sucesso.',
      resetToken,
      expiraEm: resetTokenExp.toISOString(),
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const usuario = await this.prisma.usuario.findFirst({
      where: { resetToken: dto.token },
    });

    if (!usuario) throw new BadRequestException('Token inválido ou já utilizado.');

    if (!usuario.resetTokenExp || usuario.resetTokenExp < new Date()) {
      throw new BadRequestException('Token expirado. Solicite um novo link de redefinição.');
    }

    const senhaHash = await bcrypt.hash(dto.novaSenha, 10);

    await this.prisma.usuario.update({
      where: { id: usuario.id },
      data: {
        senha: senhaHash,
        resetToken: null,
        resetTokenExp: null,
      },
    });

    return { message: 'Senha redefinida com sucesso.' };
  }
}
