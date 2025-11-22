import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: '*', // specify allowed origin or use '*'
    methods: 'GET,PUT,POST,DELETE', // specify allowed HTTP methods
    allowedHeaders: 'Content-Type, Accept', // specify allowed headers
    credentials: true, // allow cookies and credentials
  });
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
