// Minimal type declarations for Node.js test runner
// Since @types/node is not available

declare module 'node:test' {
  export function describe(name: string, fn: () => void): void;
  export function test(name: string, fn: () => void | Promise<void>): void;
  export function it(name: string, fn: () => void | Promise<void>): void;
  export function before(fn: () => void | Promise<void>): void;
  export function after(fn: () => void | Promise<void>): void;
  export function beforeEach(fn: () => void | Promise<void>): void;
  export function afterEach(fn: () => void | Promise<void>): void;
}

declare module 'node:assert' {
  namespace assert {
    function ok(value: unknown, message?: string): asserts value;
    function strictEqual(actual: unknown, expected: unknown, message?: string): void;
    function deepStrictEqual(actual: unknown, expected: unknown, message?: string): void;
    function notStrictEqual(actual: unknown, expected: unknown, message?: string): void;
    function throws(fn: () => void, message?: string | RegExp | object): void;
    function doesNotThrow(fn: () => void, message?: string): void;
    function fail(message?: string): never;
  }
  export = assert;
}
