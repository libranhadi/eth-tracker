import { ethers } from "ethers";
import { config } from "../config";
import { Logger } from "../utils/logger";
import { CacheService } from './cacheService'
import { CacheData } from '../types';
import { Alchemy, Network, AlchemyProvider } from 'alchemy-sdk';
import { AlchemyService } from "./alchemyService";

const BAYC_CONTRACT = "0xbc4ca0eda7647a8ab7c2061c2e118a18a936f13d";
const ERC721_ABI = [
  "function totalSupply() view returns (uint256)",
  "function ownerOf(uint256 tokenId) view returns (address)"
];

export class BAYCService {
  private alchemy: Alchemy;
  private cacheService: CacheService;
  private provider: ethers.JsonRpcProvider;
  private alchemyService : AlchemyService;

  constructor() {
    this.cacheService = new CacheService();
    this.alchemy = new Alchemy({
      apiKey: config.alchemyKey,
      network: Network.ETH_MAINNET,
    });

    this.provider = new ethers.JsonRpcProvider(config.alchemyUrl);
    this.alchemyService = new AlchemyService();
  }

  private async epochToBlockNumber(epoch: number): Promise<number> {
    const latestBlock = await this.alchemy.core.getBlockNumber();
    let low = 0;
    let high = latestBlock;
    let blockNumber = latestBlock;

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const block = await this.alchemy.core.getBlock(mid);
      if (!block) break;

      if (block.timestamp === epoch) {
        return mid;
      } else if (block.timestamp < epoch) {
        low = mid + 1;
      } else {
        high = mid - 1;
        blockNumber = mid;
      }
    }
    return blockNumber;
  }

  private async getTotalEthFromOwners( owners: string[],blockNumber: number ): Promise<bigint> {
    const BATCH_SIZE = 50;
    let totalEth = ethers.parseEther("0");

    for (let i = 0; i < owners.length; i += BATCH_SIZE) {
      const batch = owners.slice(i, i + BATCH_SIZE);

      const balances = await Promise.allSettled(
        batch.map(addr => this.provider.getBalance(addr, blockNumber))
      );

      for (const res of balances) {
        if (res.status === "fulfilled") {
          totalEth += res.value;
        }
      }
      Logger.info(`Processed ${i + batch.length}/${owners.length} holders`);
    }
    return totalEth;
  }

  async getTotalETHValue(epoch: number): Promise<{
    totalEthValue: string;
    totalHolders: number;
    averageEthPerHolder: string;
    fromCache: boolean;
  }> {
    const cacheKey = `bayc:ethValue:${epoch}`;
    
    const cached = await this.cacheService.get(cacheKey);
    if (cached) {
      Logger.info(`Returning cached data for epoch time: ${epoch}`);
      return {
        totalEthValue: cached.totalEthValue,
        totalHolders: cached.totalHolders,
        averageEthPerHolder: ethers.formatEther(
          ethers.parseEther(cached.totalEthValue) / BigInt(cached.totalHolders)
        ),
        fromCache: true,
      };
    }

    Logger.info(`Calculating fresh data for epoch time: ${epoch}`);

    const blockNumber = await this.epochToBlockNumber(epoch);
    const contract = new ethers.Contract(BAYC_CONTRACT, ERC721_ABI, this.provider);

    const totalSupply: number = await contract.totalSupply({ blockTag: blockNumber });

    Logger.info(`BAYC total supply at block ${blockNumber}: ${totalSupply}`);

    const { owners, totalHolders }  = await this.alchemyService.getCollectionHolders(BAYC_CONTRACT)
    Logger.info(`BAYC holders FINISHED`);
    Logger.info(`TOTAL HOlDERS : ${totalHolders}`);

    const totalEth = await this.getTotalEthFromOwners(owners, blockNumber);
    Logger.info(`BAYC total eth FINISHED`);
    const totalEthValue = ethers.formatEther(totalEth);
    const averageEthPerHolder = ethers.formatEther(totalEth / BigInt(totalHolders));
   
    const result = {
      totalEthValue,
      totalHolders,
      averageEthPerHolder,
    };

    const cacheData: CacheData = {
      totalEthValue: result.totalEthValue,
      totalHolders: result.totalHolders,
      calculatedAt: Date.now(),
    };

    await this.cacheService.set(cacheKey, cacheData, 3600);

    return { ...result, fromCache: false };
  }
}
