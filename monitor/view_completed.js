require('dotenv').config({ path: '../.env' });
const { Pool } = require('pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function viewCompleted() {
    const client = await pool.connect();
    try {
        const res = await client.query(`
            SELECT id, status, finished_at, output, error 
            FROM task_queue 
            WHERE status IN ('COMPLETED', 'FAILED') 
            ORDER BY finished_at DESC 
            LIMIT 20
        `);
        console.log(`--- COMPLETED/FAILED TASKS (Last ${res.rowCount}) ---`);
        if (res.rowCount > 0) console.table(res.rows);
        else console.log("No completed tasks yet.");
    } catch (err) {
        console.error(err);
    } finally {
        client.release();
        await pool.end();
    }
}

viewCompleted();
