import { Injectable, NotFoundException } from '@nestjs/common';
import { EthereumClientService } from './services/ethereum-client.service';

// USDC contract address on Ethereum mainnet
const USDC_CONTRACT_ADDRESS = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';

// ERC20 Transfer event signature
const TRANSFER_EVENT_SIGNATURE = 'Transfer(address,address,uint256)';

@Injectable()
export class AppService {
  private transferEventTopic: string;

  constructor(private readonly ethereumClient: EthereumClientService) {
    // Calculate Transfer event topic hash (keccak256 of "Transfer(address,address,uint256)")
    this.transferEventTopic = this.ethereumClient.keccak256Hash(
      TRANSFER_EVENT_SIGNATURE,
    );
  }

  async getUsdcTransfers(blockNumber: number): Promise<any[]> {
    try {
      // First, verify block exists
      const block = await this.ethereumClient.getBlockByNumber(blockNumber);

      if (!block) {
        throw new Error(`Block ${blockNumber} not found`);
      }

      // Get all logs for this block using eth_getLogs
      const logs = await this.ethereumClient.getLogs(
        blockNumber,
        blockNumber,
        USDC_CONTRACT_ADDRESS,
        [this.transferEventTopic],
      );

      if (logs.length === 0) {
        throw new NotFoundException(
          `No USDC transfers found for block ${blockNumber}`,
        );
      }

      // Parse the logs
      const transfers = logs.map((log) =>
        this.ethereumClient.decodeTransferLog(log),
      );

      return transfers;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      if (error instanceof Error) {
        throw new Error(`Error fetching USDC transfers: ${error.message}`);
      }
      throw new Error('Unknown error occurred while fetching USDC transfers');
    }
  }
}
