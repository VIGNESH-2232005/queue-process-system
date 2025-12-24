const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

async function showQueueStatus() {
    const client = await pool.connect();
    try {
        console.log('--- Queue Status ---');

        // Count by status
        const countRes = await client.query(`
            SELECT status, COUNT(*) 
            FROM task_queue 
            GROUP BY status 
            ORDER BY status
        `);
        console.table(countRes.rows);

        // Show recent tasks
        console.log('\n--- Recent Tasks ---');
        const recentRes = await client.query(`
            SELECT id, status, created_at, finished_at, error 
            FROM task_queue 
            ORDER BY created_at DESC 
            LIMIT 10
        `);
        console.table(recentRes.rows);

    } catch (err) {
        console.error('Error querying status:', err);
    } finally {
        client.release();
        await pool.end();
    }
}

showQueueStatus();
