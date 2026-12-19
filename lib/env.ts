/**
 * Fail loudly instead of sending `undefined` to an API when a variable is missing.
 * Call it with a literal `process.env.NEXT_PUBLIC_...` so Next.js can inline it.
 */
export function assertEnv(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(
      `Missing environment variable: ${name} (copy .env.example to .env and fill it)`,
    );
  }
  return value;
}
