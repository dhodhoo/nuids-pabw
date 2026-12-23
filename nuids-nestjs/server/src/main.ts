import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

@Module({
  imports: [ServeStaticModule.forRoot({ rootPath: join(__dirname, '../../client/dist') })],
})
class AppModule {}

NestFactory.create(AppModule).then((app) => app.listen(3000));
