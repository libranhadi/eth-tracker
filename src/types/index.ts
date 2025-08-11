export interface BAYCHolder {
  address: string;
  tokenIds: number[];
  ethBalance: string;
}

export interface EthereumTransaction {
  blockNumber: number;
  timeStamp: string;
  hash: string;
  from: string;
  to: string;
  value: string;
  gas: string;
  gasPrice: string;
  gasUsed: string;
}

export interface ApiResponse {
  success: boolean;
  data?: {
    epochTime: number;
    totalEthValue: string;
    totalHolders: number;
    averageEthPerHolder: string;
    calculatedAt: string;
  };
  error?: string;
}

export interface CacheData {
  totalEthValue: string;
  totalHolders: number;
  calculatedAt: number;
}