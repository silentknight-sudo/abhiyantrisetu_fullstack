import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { buildOpenApi, configureApp } from './bootstrap';
import { ENV, type Env } from './config/env';

async function main() {
  // rawBody: webhook signatures are computed over the exact bytes received.
  const app = await NestFactory.create(AppModule, { rawBody: true });
  const env = app.get<Env>(ENV);
  configureApp(app, env);
  // Finish in-flight requests and close DB/Redis cleanly when Render restarts the server.
  app.enableShutdownHooks();
  if (env.NODE_ENV !== 'production') SwaggerModule.setup('docs', app, buildOpenApi(app));
  await app.listen(env.PORT);
}

// A stray rejected promise is logged instead of taking the whole server down.
const log = new Logger('Process');
process.on('unhandledRejection', (reason) => log.error(`Unhandled rejection: ${String(reason)}`));

void main();
