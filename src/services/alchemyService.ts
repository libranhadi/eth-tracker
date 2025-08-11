import axios from "axios";
import {config} from "../config";

const ALCHEMY_BASE_URL = `https://eth-mainnet.g.alchemy.com/nft/v2/${config.alchemyKey}`;

export class AlchemyService {
async getCollectionHolders(baycContract: string): Promise<{
    owners: string[];
    totalHolders: number;
    fromCache: boolean;
  }> {
    const url = `${ALCHEMY_BASE_URL}/getOwnersForCollection?contractAddress=${baycContract}`;
    let fromCache = false;
    try {
      const response = await axios.get(url);
      const data = response.data;

      if (!data.ownerAddresses || data.ownerAddresses.length === 0) {
        throw new Error("No holders found from Alchemy API");
      }

      return {
        owners: data.ownerAddresses,
        totalHolders: data.ownerAddresses.length,
        fromCache,
      };
    } catch (err) {
      console.error("[AlchemyService] Failed to fetch holders:", err);
      throw err;
    }
  }
}
