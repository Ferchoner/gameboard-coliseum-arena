import 'reflect-metadata';
import { Global, type INestApplicationContext, Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { Clock } from '../common/clock.js';
import { InvalidConfigError, loadConfig } from '../config/config.js';
import { ConfigModule } from '../config/config.module.js';
import { DatabaseModule } from '../database/database.module.js';
import { UsersModule } from '../modules/users/users.module.js';

/** El reloj, que en la aplicación da `CommonModule` a todos los módulos. */
@Global()
@Module({ providers: [Clock], exports: [Clock] })
class ClockModule {}

/**
 * Arranca lo justo para que una orden de consola cambie una cuenta: la
 * configuración, la base de datos y las cuentas, sin rutas, ni canal de
 * tiempo real, ni tareas periódicas (ADR-017, Y2). Termina el proceso si la
 * configuración no vale.
 */
export async function openConsoleApp(): Promise<INestApplicationContext> {
  let config;
  try {
    // Solo usa la base de datos. Lo demás toma los valores de `pnpm dev` si faltan.
    config = loadConfig({
      DATABASE_URL: 'postgres://gameboard:gameboard@localhost:5432/gameboard',
      FRONTEND_ORIGIN: 'http://localhost:3001',
      ...process.env,
      NODE_ENV: 'development',
      LOG_LEVEL: 'error',
    });
  } catch (error) {
    console.error(error instanceof InvalidConfigError ? error.message : error);
    process.exit(1);
  }

  @Module({ imports: [ConfigModule.forRoot(config), ClockModule, DatabaseModule, UsersModule] })
  class ConsoleModule {}

  return NestFactory.createApplicationContext(ConsoleModule, { logger: ['error'] });
}
