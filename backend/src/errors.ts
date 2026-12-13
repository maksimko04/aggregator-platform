export class HttpError extends Error {
  constructor(public status: number, code: string) {
    super(code);
  }
}
