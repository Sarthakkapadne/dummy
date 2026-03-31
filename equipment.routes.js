const express = require('express');
const router = express.Router();
const EquipmentController = require('../controllers/equipment.controller');
const { validateEquipment, validateMaintenance } = require('../validators/equipment.validator');

// Get all equipment
router.get('/', EquipmentController.getAll);

// Create new equipment
router.post('/', validateEquipment, EquipmentController.create);

// Update equipment
router.put('/:id', validateEquipment, EquipmentController.update);

// Log maintenance
router.post('/:id/maintenance', validateMaintenance, EquipmentController.logMaintenance);

// Get maintenance history
router.get('/:id/maintenance', EquipmentController.getHistory);

// Delete/Retire asset
router.delete('/:id', EquipmentController.delete);

module.exports = router;
