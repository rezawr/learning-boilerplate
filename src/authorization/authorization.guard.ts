import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
  Inject,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as jwt from 'jsonwebtoken';
import { replace } from 'lodash';
import { Auth0Config } from 'src/config/root/thirdparty.config';

@Injectable()
export class AuthorizationGuard implements CanActivate {
  private pubKey: string;
  constructor(
    @Inject(ConfigService)
    private readonly c: ConfigService,
  ) {
    const auth0Config = this.getOAuthPubKey();
    this.pubKey = auth0Config.app_authentication_public_key;
  }

  private getOAuthPubKey(): Auth0Config {
    const auth0Config = this.c.get<Auth0Config>('auth0');
    if (!auth0Config) throw new Error('Missing auth0 configuration.');
    if (!auth0Config.app_authentication_public_key)
      throw new Error(
        'Missing auth0 app_authentication_public_key in configuration.',
      );
    return auth0Config;
  }

  canActivate(context: ExecutionContext): boolean | Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    if (request.headers.authorization) {
      const token = this.extractTokenFromHeader(request.headers.authorization);

      if (!token) {
        throw new UnauthorizedException('No token provided');
      }

      return new Promise((resolve, reject) => {
        jwt.verify(
          token,
          this.pubKey,
          (err: jwt.VerifyErrors | null, decoded: any) => {
            if (err || !decoded || typeof decoded === 'string') {
              reject(new UnauthorizedException(err));
              return;
            }

            // Check if JWT contains all required scopes
            const apiPermissions = Reflect.getMetadata(
              'permissions',
              context.getHandler(),
            );
            const userPermissions = decoded.permissions;
            if (apiPermissions) {
              const hasPermission = userPermissions.some((permission: string) =>
                apiPermissions.includes(permission),
              );
              if (!hasPermission) {
                reject(
                  new ForbiddenException(
                    'JWT does not contain required scope.',
                  ),
                );
                return;
              }
            }

            const subjectId = replace(decoded.sub, '|', '_');
            request.subjectId = subjectId;
            resolve(true);
          },
        );
      });
    }

    throw new UnauthorizedException('Authorization header not found');
  }

  private extractTokenFromHeader(authorization: string): string | undefined {
    const [type, token] = authorization.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
