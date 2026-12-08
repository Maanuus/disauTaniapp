import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  // Cada módulo define sus tablas en su propio esquema.ts.
  schema: './src/features/*/esquema.ts',
  out: './src/db/migrations',
  dialect: 'sqlite',
  driver: 'expo',
});
