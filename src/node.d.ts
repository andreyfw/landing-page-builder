// Minimal Node.js type declarations for the Landing Page Builder server
// Since @types/node is not available in this environment

declare var __dirname: string;
declare var __filename: string;
declare var process: {
  env: Record<string, string | undefined>;
  exit(code?: number): never;
  cwd(): string;
  argv: string[];
};
declare var console: {
  log(...args: unknown[]): void;
  error(...args: unknown[]): void;
  warn(...args: unknown[]): void;
  info(...args: unknown[]): void;
};
declare var setTimeout: (callback: (...args: unknown[]) => void, ms: number, ...args: unknown[]) => unknown;
declare var clearTimeout: (id: unknown) => void;
declare var setInterval: (callback: (...args: unknown[]) => void, ms: number, ...args: unknown[]) => unknown;
declare var clearInterval: (id: unknown) => void;
declare class Buffer {
  static from(data: string | ArrayBuffer | Buffer, encoding?: string): Buffer;
  static alloc(size: number): Buffer;
  static isBuffer(obj: unknown): obj is Buffer;
  toString(encoding?: string): string;
  length: number;
}

declare module 'http' {
  interface IncomingMessage {
    url?: string;
    method?: string;
    headers: Record<string, string | string[] | undefined>;
    on(event: 'data', listener: (chunk: Buffer) => void): this;
    on(event: 'end', listener: () => void): this;
    on(event: 'error', listener: (err: Error) => void): this;
    on(event: string, listener: (...args: unknown[]) => void): this;
  }

  interface ServerResponse {
    writeHead(statusCode: number, headers?: Record<string, string>): this;
    setHeader(name: string, value: string | string[]): this;
    end(data?: string | Buffer): void;
    write(data: string | Buffer): boolean;
    statusCode: number;
  }

  interface Server {
    listen(port: number, callback?: () => void): this;
    listen(port: number, hostname: string, callback?: () => void): this;
    close(callback?: (err?: Error) => void): this;
  }

  function createServer(
    requestListener?: (req: IncomingMessage, res: ServerResponse) => void
  ): Server;
}

declare module 'fs' {
  function existsSync(path: string): boolean;
  function readFileSync(path: string, encoding: string): string;
  function readFileSync(path: string): Buffer;
  function writeFileSync(path: string, data: string | Buffer, encoding?: string): void;
  function readFile(
    path: string,
    callback: (err: Error | null, data: Buffer) => void
  ): void;
  function mkdirSync(path: string, options?: { recursive?: boolean }): string | undefined;
  function readdirSync(path: string): string[];
  function statSync(path: string): { isDirectory(): boolean; isFile(): boolean };
  function unlinkSync(path: string): void;
}

declare module 'path' {
  function join(...paths: string[]): string;
  function resolve(...paths: string[]): string;
  function extname(path: string): string;
  function basename(path: string, ext?: string): string;
  function dirname(path: string): string;
  function relative(from: string, to: string): string;
  const sep: string;
}

declare module 'crypto' {
  function randomUUID(): string;
  function randomBytes(size: number): Buffer;
  function createHash(algorithm: string): {
    update(data: string | Buffer): { digest(encoding: string): string };
  };
  function scryptSync(password: string | Buffer, salt: string | Buffer, keylen: number): Buffer;
  function timingSafeEqual(a: Buffer, b: Buffer): boolean;
}

declare module 'url' {
  function parse(urlString: string): {
    pathname: string | null;
    query: string | null;
    hash: string | null;
    host: string | null;
    hostname: string | null;
    port: string | null;
    protocol: string | null;
    search: string | null;
  };
}

declare module 'querystring' {
  function parse(str: string): Record<string, string | string[]>;
  function stringify(obj: Record<string, string | string[]>): string;
}
