import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/** Use on routes protected by JwtAuthGuard to get the current user's id. */
export const UserId = createParamDecorator((_data: unknown, ctx: ExecutionContext): string => {
  const req = ctx.switchToHttp().getRequest();
  return req.user.userId;
});

/** Use on routes protected by JwtAuthGuard to get the full { userId, email, name }. */
export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  const req = ctx.switchToHttp().getRequest();
  return req.user;
});
