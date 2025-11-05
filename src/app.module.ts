import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { EthereumClientService } from './services/ethereum-client.service';

@Module({
  imports: [],
  controllers: [AppController],
  providers: [AppService, EthereumClientService],
})
export class AppModule {}
