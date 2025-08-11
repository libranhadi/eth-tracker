import { Router } from 'express';
import { BAYCController } from '../controller/baycController';

const router = Router();
const baycController = new BAYCController();
router.get('/eth-value', baycController.getTotalETHValue.bind(baycController));


export { router as baycRoutes, baycController };