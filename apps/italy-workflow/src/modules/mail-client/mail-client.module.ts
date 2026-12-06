import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MailClientController } from './mail-client.controller';
import { MailClientService } from './mail-client.service';

@Module({
  imports: [HttpModule.register({}), ConfigModule],
  controllers: [MailClientController],
  providers: [MailClientService],
  exports: [MailClientService],
})
export class MailClientModule {}
