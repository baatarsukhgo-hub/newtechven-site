declare module "node:sqlite" {
  type Statement = {
    run: (...params: unknown[]) => unknown;
    get: (...params: unknown[]) => unknown;
    all: (...params: unknown[]) => unknown[];
  };

  export class DatabaseSync {
    constructor(filename: string, options?: unknown);
    exec(sql: string): void;
    prepare(sql: string): Statement;
    close(): void;
  }
}
