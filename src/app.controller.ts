import {
  Controller,
  Get,
  Param,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { AppService } from './app.service';
import { BlockNumberValidationPipe } from './pipes/block-number-validation.pipe';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('block/:blockNumber')
  async getUsdcTransfers(
    @Param('blockNumber', BlockNumberValidationPipe) blockNumber: number,
  ) {
    try {
      const transfers = await this.appService.getUsdcTransfers(blockNumber);
      return {
        blockNumber,
        transfers,
      };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to fetch USDC transfers',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
