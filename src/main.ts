import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Logger, ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { getPublicBaseUrl } from './modules/product/products/mappings/product-dto.mapper';
import { assertMailConfig } from './modules/mail/mail.service';

async function bootstrap(): Promise<void> {
  // Fail fast on a malformed PUBLIC_BASE_URL instead of 500-ing every product request.
  Logger.log(`Public base URL for assets: ${getPublicBaseUrl().origin}`);
  assertMailConfig();
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: [process.env.CORS_ORIGIN] });
  process.on('unhandledRejection', err => console.error(err));
  const config = new DocumentBuilder()
    .setTitle('Merch Shop Products & Orders')
    .setDescription('A full list of all routes for the T&T Merch Shop')
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 3000);
  const url = await app.getUrl();
  Logger.log(`Swagger UI is running at: ${url}/api`);
}

void bootstrap();
