const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { Pool } = require('pg');
const fs = require('fs');


const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function setup() {
    try {
        const schemaPath = path.join(__dirname, 'schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        console.log('Connecting to database...');
        const client = await pool.connect();
        try {
            console.log('Executing schema...');
            await client.query(schemaSql);
            console.log('Schema setup completed successfully.');
        } finally {
            client.release();
        }
    } catch (err) {
        console.error('Error setting up database:', err.message, err.code ? `(Code: ${err.code})` : '');
    } finally {
        await pool.end();
    }
}

setup();
