import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Logger } from 'nestjs-pino';
import { Observable } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

@Injectable()
export class ResponseTimeInterceptor implements NestInterceptor {
  constructor(private readonly logger: Logger) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const start = Date.now();
    const httpContext = context.switchToHttp();

    const request = context.switchToHttp().getRequest();
    const method = request.method;
    const url = request.originalUrl;

    return next.handle().pipe(
      tap(() => {
        const response = httpContext.getResponse();
        const responseTime = Date.now() - start;
        response.header('X-Response-Time', `${responseTime}ms`);
      }),
      catchError(err => {
        const response = httpContext.getResponse();
        const statusCode = err.status || 500;
        const responseTime = Date.now() - start;

        this.logger.error(
          `Error from ${method} ${url} at ${new Date().toISOString()} with status ${statusCode}. Details: ${err}`,
        );

        response.header('X-Response-Time', `${responseTime}ms`);
        throw err;
      }),
    );
  }
}
