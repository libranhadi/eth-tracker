export class ValidationUtils {
  static isValidEpochTime(epochTime: number): boolean {
    const now = Math.floor(Date.now() / 1000);
    const ethereumGenesis = 1438269973; 
    
    return epochTime >= ethereumGenesis && epochTime <= now;
  }

  static isValidEthereumAddress(address: string): boolean {
    return /^0x[a-fA-F0-9]{40}$/.test(address);
  }

  static sanitizeEpochTime(input: any): number | null {
    const epochTime = parseInt(input);
    
    if (isNaN(epochTime)) {
      return null;
    }
    
    return this.isValidEpochTime(epochTime) ? epochTime : null;
  }
}