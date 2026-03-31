const { body } = require('express-validator');

exports.validateEquipment = [
    body('name').notEmpty().withMessage('Asset name is required'),
    body('category').optional().isString(),
    body('brand').optional().isString(),
    body('model').optional().isString(),
    body('serial_no').optional().isString(),
    body('purchase_date').optional().isISO8601(),
    body('purchase_price').optional().isDecimal(),
    body('warranty_expiry').optional().isISO8601(),
    body('location').optional().isString(),
    body('branch_id').isUUID().withMessage('Valid branch ID is required'),
    body('status').optional().isIn(['active', 'under_maintenance', 'retired', 'disposed'])
];

exports.validateMaintenance = [
    body('service_date').notEmpty().isISO8601().withMessage('Valid service date is required'),
    body('service_type').optional().isString(),
    body('description').optional().isString(),
    body('cost').optional().isDecimal(),
    body('performed_by').optional().isString(),
    body('vendor').optional().isString(),
    body('next_due_date').optional().isISO8601()
];
