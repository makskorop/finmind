import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { AuthResponseDto } from '@finmind/shared-types';
import * as bcrypt from 'bcrypt';
import type { Response } from 'express';
import { toUserPublic } from '../../common/mappers/entity.mapper';
import { User } from '../../entities/user.entity';
import { UsersService } from '../users/users.service';
import { parseDurationToMs, type JwtPayload } from './auth.constants';
import { SignInDto } from './dto/sign-in.dto';
import { SignUpDto } from './dto/sign-up.dto';

interface AuthSessionResult extends AuthResponseDto {
  refreshToken: string;
}

@Injectable()
export class AuthService {
  private readonly accessSecret: string;
  private readonly refreshSecret: string;
  private readonly accessTtl: string;
  private readonly refreshTtl: string;
  private readonly refreshCookieName: string;
  private readonly refreshCookieMaxAge: number;
  private readonly cookieSecure: boolean;

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.accessSecret =
      this.configService.getOrThrow<string>('JWT_ACCESS_SECRET');
    this.refreshSecret =
      this.configService.getOrThrow<string>('JWT_REFRESH_SECRET');
    this.accessTtl = this.configService.get<string>('JWT_ACCESS_TTL', '15m');
    this.refreshTtl = this.configService.get<string>('JWT_REFRESH_TTL', '7d');
    this.refreshCookieName = this.configService.get<string>(
      'AUTH_REFRESH_COOKIE_NAME',
      'finmind_refresh',
    );
    this.refreshCookieMaxAge = parseDurationToMs(this.refreshTtl);
    this.cookieSecure =
      this.configService.get<string>('NODE_ENV') === 'production';
  }

  async signUp(dto: SignUpDto): Promise<AuthSessionResult> {
    const user = await this.usersService.register(dto);
    const entity = await this.usersService.findById(user.id);
    return this.issueAuthSession(entity);
  }

  async signIn(dto: SignInDto): Promise<AuthSessionResult> {
    const user = await this.usersService.validateCredentials(
      dto.email,
      dto.password,
    );

    if (!user) {
      throw new UnauthorizedException({
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password',
      });
    }

    return this.issueAuthSession(user);
  }

  async rotateRefresh(
    userId: string,
    rawRefreshToken: string,
  ): Promise<AuthSessionResult> {
    const user = await this.usersService.findById(userId);

    if (!user.refreshTokenHash) {
      throw new UnauthorizedException({
        code: 'SESSION_EXPIRED',
        message: 'Session expired',
      });
    }

    const isValid = await bcrypt.compare(
      rawRefreshToken,
      user.refreshTokenHash,
    );
    if (!isValid) {
      throw new UnauthorizedException({
        code: 'INVALID_REFRESH',
        message: 'Invalid refresh token',
      });
    }

    return this.issueAuthSession(user);
  }

  async logout(userId: string): Promise<void> {
    await this.usersService.updateRefreshTokenHash(userId, null);
  }

  setRefreshCookie(res: Response, refreshToken: string): void {
    res.cookie(this.refreshCookieName, refreshToken, {
      httpOnly: true,
      secure: this.cookieSecure,
      sameSite: 'strict',
      path: '/',
      maxAge: this.refreshCookieMaxAge,
    });
  }

  clearRefreshCookie(res: Response): void {
    res.clearCookie(this.refreshCookieName, {
      httpOnly: true,
      secure: this.cookieSecure,
      sameSite: 'strict',
      path: '/',
    });
  }

  private async issueAuthSession(user: User): Promise<AuthSessionResult> {
    const accessToken = this.signAccess(user.id);
    const refreshToken = this.signRefresh(user.id);
    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);

    await this.usersService.updateRefreshTokenHash(user.id, refreshTokenHash);

    return {
      accessToken,
      refreshToken,
      user: toUserPublic(user),
    };
  }

  private signAccess(userId: string): string {
    const payload: JwtPayload = { sub: userId, typ: 'access' };
    return this.jwtService.sign(payload, {
      secret: this.accessSecret,
      expiresIn: this.accessTtl as `${number}${'s' | 'm' | 'h' | 'd'}`,
    });
  }

  private signRefresh(userId: string): string {
    const payload: JwtPayload = { sub: userId, typ: 'refresh' };
    return this.jwtService.sign(payload, {
      secret: this.refreshSecret,
      expiresIn: this.refreshTtl as `${number}${'s' | 'm' | 'h' | 'd'}`,
    });
  }
}
