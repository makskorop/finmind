import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { Strategy } from 'passport-jwt';
import {
  JWT_REFRESH_STRATEGY,
  type JwtPayload,
} from '../auth.constants';

function extractRefreshTokenFromCookie(cookieName: string) {
  return (req: Request): string | null => {
    const token = req.cookies?.[cookieName];
    return typeof token === 'string' ? token : null;
  };
}

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(
  Strategy,
  JWT_REFRESH_STRATEGY,
) {
  constructor(configService: ConfigService) {
    const cookieName = configService.get<string>(
      'AUTH_REFRESH_COOKIE_NAME',
      'finmind_refresh',
    );

    super({
      jwtFromRequest: extractRefreshTokenFromCookie(cookieName),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      passReqToCallback: false,
    });
  }

  validate(payload: JwtPayload): JwtPayload {
    if (payload.typ !== 'refresh' || !payload.sub) {
      throw new UnauthorizedException({
        code: 'INVALID_REFRESH',
        message: 'Invalid refresh token',
      });
    }

    return payload;
  }
}
