import { Injectable } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import { keccak_256 } from 'js-sha3';

interface JsonRpcRequest {
  jsonrpc: string;
  method: string;
  params: any[];
  id: number;
}

interface JsonRpcResponse {
  jsonrpc: string;
  result?: any;
  error?: {
    code: number;
    message: string;
  };
  id: number;
}

interface EthLog {
  address: string;
  topics: string[];
  data: string;
  blockNumber: string;
  transactionHash: string;
  transactionIndex: string;
  blockHash: string;
  logIndex: string;
  removed: boolean;
}

@Injectable()
export class EthereumClientService {
  private rpcUrl: string;
  private axiosInstance: AxiosInstance;

  constructor() {
    // Use environment variable for RPC URL, fallback to public endpoint
    this.rpcUrl = process.env.ETH_RPC_URL || 'https://eth.llamarpc.com';
    this.axiosInstance = axios.create({
      baseURL: this.rpcUrl,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Calculate keccak256 hash of a string (Ethereum standard)
   */
  keccak256Hash(data: string): string {
    const hash = keccak_256(data);
    return '0x' + hash;
  }

  /**
   * Convert number to hex string (0x format)
   */
  numberToHex(number: number): string {
    return '0x' + number.toString(16);
  }

  /**
   * Convert hex string to number
   */
  hexToNumber(hex: string): number {
    return parseInt(hex, 16);
  }

  /**
   * Decode address from hex (topic[1] or topic[2])
   */
  private decodeAddress(hex: string): string {
    // Address is 20 bytes (40 hex chars), but topics are 32 bytes (64 hex chars)
    // So we need to extract the last 40 chars
    const cleanHex = hex.startsWith('0x') ? hex.slice(2) : hex;
    return '0x' + cleanHex.slice(-40);
  }

  /**
   * Decode uint256 from hex data
   */
  private decodeUint256(hex: string): string {
    // Remove 0x prefix and convert to BigInt
    const cleanHex = hex.startsWith('0x') ? hex.slice(2) : hex;
    return BigInt('0x' + cleanHex).toString();
  }

  /**
   * Decode Transfer event log
   */
  decodeTransferLog(log: EthLog): {
    from: string;
    to: string;
    value: string;
    transactionHash: string;
    logIndex: number;
    blockNumber: number;
  } {
    // Transfer event has 3 topics:
    // topics[0] = keccak256("Transfer(address,address,uint256)")
    // topics[1] = from (indexed address)
    // topics[2] = to (indexed address)
    // data = value (uint256)

    if (log.topics.length !== 3) {
      throw new Error('Invalid Transfer event log: expected 3 topics');
    }

    const from = this.decodeAddress(log.topics[1]);
    const to = this.decodeAddress(log.topics[2]);
    const value = this.decodeUint256(log.data);

    return {
      from,
      to,
      value,
      transactionHash: log.transactionHash,
      logIndex: this.hexToNumber(log.logIndex),
      blockNumber: this.hexToNumber(log.blockNumber),
    };
  }

  /**
   * Make JSON-RPC call to Ethereum node
   */
  async callRpc(method: string, params: any[]): Promise<any> {
    const request: JsonRpcRequest = {
      jsonrpc: '2.0',
      method,
      params,
      id: 1,
    };

    try {
      const response = await this.axiosInstance.post<JsonRpcResponse>(
        '',
        request,
      );

      if (response.data.error) {
        throw new Error(
          `RPC Error: ${response.data.error.message} (code: ${response.data.error.code})`,
        );
      }

      return response.data.result;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`HTTP Error: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * Get block by number
   */
  async getBlockByNumber(blockNumber: number): Promise<any> {
    const blockHex = this.numberToHex(blockNumber);
    return await this.callRpc('eth_getBlockByNumber', [blockHex, false]);
  }

  /**
   * Get logs for a specific block and address
   */
  async getLogs(
    fromBlock: number,
    toBlock: number,
    address: string,
    topics: string[],
  ): Promise<EthLog[]> {
    const fromBlockHex = this.numberToHex(fromBlock);
    const toBlockHex = this.numberToHex(toBlock);

    const logs = await this.callRpc('eth_getLogs', [
      {
        fromBlock: fromBlockHex,
        toBlock: toBlockHex,
        address: address.toLowerCase(),
        topics,
      },
    ]);

    return logs as EthLog[];
  }
}
