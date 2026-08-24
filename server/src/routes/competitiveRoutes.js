import { Router } from 'express';
import { 
  getCodingProfiles, 
  syncAllProfilesController, 
  syncSingleProfileController 
} from '../controllers/competitiveController.js';

const router = Router();

router.get('/', getCodingProfiles);
router.post('/sync', syncAllProfilesController);
router.post('/:id/sync', syncSingleProfileController);

export default router;
