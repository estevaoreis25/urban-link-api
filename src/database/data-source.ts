import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { existsSync } from 'fs';
import { join } from 'path';

// Load test environment if NODE_ENV is test
if (process.env.NODE_ENV === 'test') {
  const testEnvPath = join(__dirname, '../../.env.test');
  if (existsSync(testEnvPath)) {
    config({ path: testEnvPath });
  }
} else {
  const envPath = join(__dirname, '../../.env.local');
  if (existsSync(envPath)) {
    config({ path: envPath });
  } else {
    config();
  }
}

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432', 10),
  username: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME,
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  synchronize: false,
  logging: false,
});
