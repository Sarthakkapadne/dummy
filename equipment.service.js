const pool = require('../db');

class EquipmentService {
    /**
     * Create a new equipment record
     */
    static async createEquipment(data) {
        const query = `
            INSERT INTO equipment (
                name, category, brand, model, serial_no, 
                purchase_date, purchase_price, warranty_expiry, 
                location, branch_id, status, notes
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
            RETURNING *;
        `;
        const values = [
            data.name, data.category, data.brand, data.model, data.serial_no,
            data.purchase_date || null, data.purchase_price || 0, data.warranty_expiry || null,
            data.location, data.branch_id, data.status || 'active', data.notes
        ];
        
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    /**
     * Get all equipment with filters
     */
    static async getAllEquipment(filters = {}) {
        let query = 'SELECT * FROM equipment WHERE 1=1';
        const values = [];
        let counter = 1;

        if (filters.status) {
            query += ` AND status = $${counter++}`;
            values.push(filters.status);
        }

        if (filters.branchId) {
            query += ` AND branch_id = $${counter++}`;
            values.push(filters.branchId);
        }

        if (filters.search) {
            query += ` AND (name ILIKE $${counter} OR asset_code ILIKE $${counter} OR serial_no ILIKE $${counter})`;
            values.push(`%${filters.search}%`);
            counter++;
        }

        query += ' ORDER BY created_at DESC';
        const result = await pool.query(query, values);
        return result.rows;
    }

    /**
     * Update equipment record
     */
    static async updateEquipment(id, data) {
        const query = `
            UPDATE equipment SET
                name = COALESCE($1, name),
                category = COALESCE($2, category),
                brand = COALESCE($3, brand),
                model = COALESCE($4, model),
                serial_no = COALESCE($5, serial_no),
                purchase_date = $6,
                purchase_price = $7,
                warranty_expiry = $8,
                location = COALESCE($9, location),
                status = COALESCE($10, status),
                notes = COALESCE($11, notes)
            WHERE id = $12
            RETURNING *;
        `;
        const values = [
            data.name, data.category, data.brand, data.model, data.serial_no,
            data.purchase_date, data.purchase_price, data.warranty_expiry,
            data.location, data.status, data.notes, id
        ];

        const result = await pool.query(query, values);
        return result.rows[0];
    }

    /**
     * Log maintenance and update equipment status
     */
    static async logMaintenance(equipmentId, data) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // 1. Insert maintenance log
            const logQuery = `
                INSERT INTO equipment_maintenance (
                    equipment_id, service_date, service_type, 
                    description, cost, performed_by, vendor, next_due_date
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                RETURNING *;
            `;
            const logValues = [
                equipmentId, data.service_date, data.service_type,
                data.description, data.cost || 0, data.performed_by, 
                data.vendor, data.next_due_date
            ];
            const logResult = await client.query(logQuery, logValues);

            // 2. Update equipment last_serviced_at and next_service_due
            const updateQuery = `
                UPDATE equipment SET
                    last_serviced_at = $1,
                    next_service_due = $2
                WHERE id = $3;
            `;
            await client.query(updateQuery, [data.service_date, data.next_due_date, equipmentId]);

            await client.query('COMMIT');
            return logResult.rows[0];
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Get maintenance history
     */
    static async getMaintenanceHistory(equipmentId) {
        const query = 'SELECT * FROM equipment_maintenance WHERE equipment_id = $1 ORDER BY service_date DESC';
        const result = await pool.query(query, [equipmentId]);
        return result.rows;
    }

    /**
     * Delete/Retire equipment
     */
    static async deleteEquipment(id) {
        const query = 'DELETE FROM equipment WHERE id = $1 RETURNING *';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }
}

module.exports = EquipmentService;
