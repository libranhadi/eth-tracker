import { Request, Response } from 'express';
import { BAYCService } from '../services/baycService';
import { ValidationUtils } from '../utils/validation';
import { ApiResponse } from '../types';
import { Logger } from '../utils/logger';

export class BAYCController {
  private baycService: BAYCService;

  constructor() {
    this.baycService = new BAYCService();
  }

  async getTotalETHValue(req: Request, res: Response): Promise<void> {
    try {
      const { epochTime } = req.query;

      const validEpochTime = ValidationUtils.sanitizeEpochTime(epochTime);
      if (validEpochTime === null) {
        const response: ApiResponse = {
          success: false,
          error: 'Invalid epoch time. Please provide a valid Unix timestamp.',
        };
        res.status(400).json(response);
        return;
      }

      Logger.info(`Processing request for epoch time: ${validEpochTime}`);

      const result = await this.baycService.getTotalETHValue(validEpochTime);

      const response: ApiResponse = {
        success: true,
        data: {
          epochTime: validEpochTime,
          totalEthValue: result.totalEthValue,
          totalHolders: result.totalHolders,
          averageEthPerHolder: result.averageEthPerHolder,
          calculatedAt: new Date().toISOString(),
        },
      };

      if (result.fromCache) {
        res.set('X-Cache', 'HIT');
      } else {
        res.set('X-Cache', 'MISS');
      }

      res.json(response);

    } catch (error) {
      Logger.error('Error in getTotalETHValue controller', error);
      
      const response: ApiResponse = {
        success: false,
        error: 'Internal server error. Please try again later.',
      };
      
      res.status(500).json(response);
    }
  }
}