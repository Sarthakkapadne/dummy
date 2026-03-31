const EquipmentService = require('../services/equipment.service');
const { validationResult } = require('express-validator');

class EquipmentController {
    /**
     * Get all equipment
     */
    static async getAll(req, res, next) {
        try {
            const filters = {
                status: req.query.status,
                branchId: req.query.branchId,
                search: req.query.search
            };
            const equipment = await EquipmentService.getAllEquipment(filters);
            res.status(200).json({ success: true, count: equipment.length, data: { equipment } });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Create new equipment
     */
    static async create(req, res, next) {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        try {
            const asset = await EquipmentService.createEquipment(req.body);
            res.status(201).json({ success: true, data: { asset } });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Update equipment
     */
    static async update(req, res, next) {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        try {
            const asset = await EquipmentService.updateEquipment(req.params.id, req.body);
            if (!asset) {
                return res.status(404).json({ success: false, message: 'Equipment not found' });
            }
            res.status(200).json({ success: true, data: { asset } });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Log maintenance
     */
    static async logMaintenance(req, res, next) {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        try {
            const log = await EquipmentService.logMaintenance(req.params.id, req.body);
            res.status(201).json({ success: true, data: { log } });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get maintenance history
     */
    static async getHistory(req, res, next) {
        try {
            const maintenance = await EquipmentService.getMaintenanceHistory(req.params.id);
            res.status(200).json({ success: true, data: { maintenance } });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Delete equipment
     */
    static async delete(req, res, next) {
        try {
            const asset = await EquipmentService.deleteEquipment(req.params.id);
            if (!asset) {
                return res.status(404).json({ success: false, message: 'Equipment not found' });
            }
            res.status(200).json({ success: true, message: 'Asset deleted' });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = EquipmentController;
