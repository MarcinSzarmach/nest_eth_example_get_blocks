# ETH USDC Tracker

NestJS application to track USDC transfers on Ethereum network.

## Installation

```bash
npm install
```

## Running the app

```bash
# development
npm run start:dev

# production mode
npm run start:prod
```

## API

### GET /block/:blockNumber

Returns all USDC transfers that occurred in the specified block.

**Parameters:**
- `blockNumber` (number): The Ethereum block number

**Response:**
```json
{
  "blockNumber": 12345678,
  "transfers": [
    {
      "from": "0x...",
      "to": "0x...",
      "value": "1000000",
      "transactionHash": "0x...",
      "logIndex": 0
    }
  ]
}
```

## Configuration

The application connects to Ethereum mainnet. You can configure the RPC endpoint by setting the `ETH_RPC_URL` environment variable.

Default: Uses public Ethereum RPC endpoint.
