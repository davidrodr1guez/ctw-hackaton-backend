export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
  ) {
    super(message);
  }
}

export function jsonError(err: unknown): Response {
  if (err instanceof HttpError) {
    console.error(JSON.stringify({ level: "warn", status: err.status, msg: err.message, code: err.code }));
    return Response.json(
      { error: err.message, code: err.code },
      { status: err.status },
    );
  }
  console.error(JSON.stringify({ level: "error", msg: String(err) }));
  return Response.json({ error: "internal_error" }, { status: 500 });
}

export function jsonOk(body: unknown, status = 200): Response {
  return Response.json(body, { status });
}
