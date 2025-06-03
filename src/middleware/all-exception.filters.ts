import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { ZodError } from 'zod';
import { JsonWebTokenError } from 'jsonwebtoken';
import { AxiosError } from 'axios';
import { PinoLogger } from 'nestjs-pino';

@Catch()
// Note: A lot of problem in the order of the logic and logic itself inside AllExceptionsFilter
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly logger: PinoLogger) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const reply = ctx.getResponse();
    const request = ctx.getRequest();

    this.logger.error(
      `Error from ${request.method} ${
        request.url
      } at ${new Date().toISOString()}. Details: ${exception}`,
      `${AllExceptionsFilter.name}`,
    );

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      message = exception.getResponse() as string;
    } else if (exception instanceof BadRequestException) {
      status = exception.getStatus();
      message = 'Bad Request: ' + (exception.getResponse() as string);
    } else if (exception instanceof AxiosError) {
      status = exception.response?.status || HttpStatus.BAD_REQUEST;
      message = exception.response?.data;
    } else if (exception instanceof ZodError) {
      status = HttpStatus.UNPROCESSABLE_ENTITY;
      message = JSON.stringify(exception);
    } else if (exception instanceof JsonWebTokenError) {
      status = HttpStatus.UNAUTHORIZED;
      message = 'Invalid token';
    } else if (exception instanceof Error) {
      status = HttpStatus.BAD_REQUEST;
      message = exception.message;
    }

    reply
      .code(status)
      .header('Content-Type', 'application/json; charset=utf-8')
      .send({
        statusCode: status,
        timestamp: new Date().toISOString(),
        path: `${request.method} ${request.url}`,
        message: message,
      });
  }
}
