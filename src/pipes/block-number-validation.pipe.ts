import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class BlockNumberValidationPipe
  implements PipeTransform<string, number>
{
  transform(value: string): number {
    // Check if value is provided
    if (!value) {
      throw new BadRequestException('Block number is required');
    }
    if (typeof value !== 'string') {
      throw new BadRequestException('Block number must be a string');
    }
    // Check if value is a valid integer
    const blockNumber = parseInt(value, 10);

    if (isNaN(blockNumber)) {
      throw new BadRequestException(
        `Block number must be a valid integer, received: ${value}`,
      );
    }

    // Check if it's a positive number
    if (blockNumber <= 0) {
      throw new BadRequestException('Block number must be a positive integer');
    }

    // Check if it's within safe integer range
    if (blockNumber > Number.MAX_SAFE_INTEGER) {
      throw new BadRequestException(
        'Block number exceeds maximum safe integer',
      );
    }

    // Check if the parsed value matches the original (to catch floats like "123.45")
    if (blockNumber.toString() !== value) {
      throw new BadRequestException(
        `Block number must be an integer, received: ${value}`,
      );
    }

    return blockNumber;
  }
}
