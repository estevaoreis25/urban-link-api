import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  HttpStatus,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Response<T> {
  statusCode: number;
  data: T;
  message?: string;
  timestamp: string;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Response<T>> {
  intercept(context: ExecutionContext, next: CallHandler<T>): Observable<Response<T>> {
    const response = context.switchToHttp().getResponse<{ statusCode: number }>();

    return next.handle().pipe(
      map((data: T): Response<T> | T => {
        if (response.statusCode === (HttpStatus.NO_CONTENT as number)) {
          return data;
        }

        if (data && typeof data === 'object' && 'statusCode' in data) {
          return data;
        }

        return {
          statusCode: response.statusCode,
          data,
          timestamp: new Date().toISOString(),
        } as Response<T>;
      }),
    ) as Observable<Response<T>>;
  }
}
