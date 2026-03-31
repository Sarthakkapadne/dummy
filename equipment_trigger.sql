-- Sequence for Asset Code generation
CREATE SEQUENCE IF NOT EXISTS seq_asset_code START 1;

-- Function to generate asset code and update metadata
CREATE OR REPLACE FUNCTION fn_generate_asset_code()
RETURNS TRIGGER AS $$
BEGIN
    -- Only generate asset_code if it's NULL (on INSERT)
    IF NEW.asset_code IS NULL THEN
        NEW.asset_code := 'EQP-' || LPAD(nextval('seq_asset_code')::text, 6, '0');
    END IF;

    -- Update updated_at on every modification
    NEW.updated_at := CURRENT_TIMESTAMP;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for equipment table
DROP TRIGGER IF EXISTS trg_equipment_asset_code ON equipment;
CREATE TRIGGER trg_equipment_asset_code
BEFORE INSERT OR UPDATE ON equipment
FOR EACH ROW
EXECUTE FUNCTION fn_generate_asset_code();
