require('dotenv').config({ path: '../.env' });
const { Pool } = require('pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function viewPending() {
    const client = await pool.connect();
    try {
        const res = await client.query(`
            SELECT id, created_at, input 
            FROM task_queue 
            WHERE status = 'PENDING' 
            ORDER BY created_at ASC
        `);
        console.log(`--- PENDING TASKS (${res.rowCount}) ---`);
        if (res.rowCount > 0) console.table(res.rows);
        else console.log("No pending tasks.");
    } catch (err) {
        console.error(err);
    } finally {
        client.release();
        await pool.end();
    }
}

viewPending();
