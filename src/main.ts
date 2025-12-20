import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalFilters(new AllExceptionsFilter());
  app.setGlobalPrefix('api');
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  app.enableCors({
    origin: ['http://localhost:3001', 'http://localhost:3000'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Urban Link API')
    .setDescription(
      'RESTful API for news management system with advanced features\n\n' +
        '## Authentication\n\n' +
        '1. **Register** a new user via `POST /api/v1/auth/register`\n' +
        '2. **Login** via `POST /api/v1/auth/login` to get your JWT token\n' +
        '3. Click the **Authorize** button at the top\n' +
        '4. Paste your token in the format: `your-token-here` (without "Bearer")\n' +
        '5. Now you can access protected endpoints (POST, PUT, DELETE)\n\n' +
        '## Public Endpoints\n\n' +
        '- `GET /api/v1/news` - List all news (no auth required)\n' +
        '- `GET /api/v1/news/{id}` - Get news by ID (no auth required)\n\n' +
        '## Protected Endpoints\n\n' +
        '- `POST /api/v1/news` - Create news (requires auth)\n' +
        '- `PUT /api/v1/news/{id}` - Update news (requires auth)\n' +
        '- `DELETE /api/v1/news/{id}` - Delete news (requires auth)',
    )
    .setVersion('1.0')
    .addTag('auth', 'Authentication endpoints')
    .addTag('news', 'News management endpoints')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter your JWT token (without Bearer prefix)',
        in: 'header',
      },
      'JWT-auth',
    )
    .addServer('http://localhost:3000', 'Local Development')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    jsonDocumentUrl: 'api/docs/swagger.json',
    yamlDocumentUrl: 'api/docs/swagger.yaml',
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  await app.listen(process.env.PORT ?? 3000);
  console.log(`🚀 Application is running on: http://localhost:${process.env.PORT ?? 3000}`);
  console.log(`📚 API Documentation: http://localhost:${process.env.PORT ?? 3000}/api/docs`);
  console.log(
    `📄 OpenAPI JSON: http://localhost:${process.env.PORT ?? 3000}/api/docs/swagger.json`,
  );
  console.log(
    `📄 OpenAPI YAML: http://localhost:${process.env.PORT ?? 3000}/api/docs/swagger.yaml`,
  );
  console.log(`🔗 API Endpoint: http://localhost:${process.env.PORT ?? 3000}/api/v1`);
}
void bootstrap();
