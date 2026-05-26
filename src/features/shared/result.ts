export type AppResult<TData, TErrorCode extends string = string> =
  | {
      ok: true;
      data: TData;
    }
  | {
      ok: false;
      error: {
        code: TErrorCode;
        message: string;
        recoverable: boolean;
      };
    };

export function success<TData>(data: TData): AppResult<TData, never> {
  return { ok: true, data };
}

export function failure<TErrorCode extends string>(
  code: TErrorCode,
  message: string,
  options: { recoverable?: boolean } = {},
): AppResult<never, TErrorCode> {
  return {
    ok: false,
    error: {
      code,
      message,
      recoverable: options.recoverable ?? true,
    },
  };
}

