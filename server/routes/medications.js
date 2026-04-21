const express = require('express');
const router = express.Router();
const { getMedications, createMedication, updateMedication, logMedicationTaken, deleteMedication } = require('../controllers/medicationController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getMedications);
router.post('/', createMedication);
router.put('/:id', updateMedication);
router.post('/:id/log', logMedicationTaken);
router.delete('/:id', deleteMedication);

module.exports = router;
