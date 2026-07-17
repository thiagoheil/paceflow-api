import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from "@nestjs/common";
import type { Response } from "express";
import {
  ConflictError,
  DomainError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "../domain/domain-error";

/**
 * Único ponto onde erro de domínio vira HTTP. Domínio e use cases não
 * conhecem status codes.
 */
@Catch(DomainError)
export class DomainExceptionFilter implements ExceptionFilter {
  catch(exception: DomainError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const status =
      exception instanceof ValidationError
        ? HttpStatus.BAD_REQUEST
        : exception instanceof UnauthorizedError
          ? HttpStatus.UNAUTHORIZED
          : exception instanceof ForbiddenError
            ? HttpStatus.FORBIDDEN
            : exception instanceof NotFoundError
              ? HttpStatus.NOT_FOUND
              : exception instanceof ConflictError
                ? HttpStatus.CONFLICT
                : HttpStatus.UNPROCESSABLE_ENTITY;

    res.status(status).json({
      statusCode: status,
      code: exception.code,
      message: exception.message,
    });
  }
}
