import { Router } from 'express';
import { smartSearch, propertyValuation, neighborhoodInsights } from '../controllers/aiController';

const router = Router();

router.post('/smart-search', smartSearch);
router.post('/valuation', propertyValuation);
router.get('/neighborhood', neighborhoodInsights);

export default router;
