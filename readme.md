# ETH Backend Service

## Features

### ETH TRACK
- Get ETH Value

## API Documentation

### ETH TRACKER
| Endpoint       | Method | Description                  | Auth Required |
|----------------|--------|------------------------------|---------------|
|`/api/bayc/eth-value?epochTime=`|GET|  GET TOTAL ETH   | No            |

## Technologies Used

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Cache**: Redis

## Prerequisites
- Node.js (v16 or higher)
- Yarn or npm
- TypeScript (v4 or higher)
- alchemy sdk
- ether 6
- redis

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/libranhadi/eth-tracker.git
   cd eth-tracker
   ```
2. Install dependencies
   ```bash
        npm install
    ```

3. Run Redis Via Docker
```
    docker run -d \
    --name redis-server \
    -p 6379:6379 \
    redis:latest

    docker exec -it redis-server redis-cli
```

4. Set up environment variables:
Create a .env file in the root directory with the following variables:
 ```bash
    PORT=sample
    REDIS_URL=redis://localhost:6379
    PORT=sample
    RATE_LIMIT_WINDOW_MS=sample
    RATE_LIMIT_MAX_REQUESTS=sample
    ALCHEMY_URL=sample
    ALCHEMY_KEY=sample
 ```

5. Start The server:
```bash
   npm run dev
```