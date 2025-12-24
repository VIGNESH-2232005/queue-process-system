require('dotenv').config({ path: '../.env' });
const { Pool } = require('pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function viewProcessing() {
    const client = await pool.connect();
    try {
        const res = await client.query(`
            SELECT id, created_at, locked_at, locked_by, input 
            FROM task_queue 
            WHERE status = 'PROCESSING' 
            ORDER BY locked_at ASC
        `);
        console.log(`--- PROCESSING TASKS (${res.rowCount}) ---`);
        if (res.rowCount > 0) console.table(res.rows);
        else console.log("No tasks currently processing.");
    } catch (err) {
        console.error(err);
    } finally {
        client.release();
        await pool.end();
    }
}

viewProcessing();
