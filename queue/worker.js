const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { Client } = require('pg');

const workerId = 'worker-1';

async function startWorker() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
    });

    await client.connect();
    console.log('✅ Worker started');

    while (true) {
        try {
            await client.query('BEGIN');

            const res = await client.query(`
        SELECT id
        FROM task_queue
        WHERE status = 'PENDING'
        ORDER BY created_at
        FOR UPDATE SKIP LOCKED
        LIMIT 1
      `);

            if (res.rows.length === 0) {
                await client.query('COMMIT');
                await new Promise(r => setTimeout(r, 2000));
                continue;
            }

            const taskId = res.rows[0].id;

            await client.query(`
        UPDATE task_queue
        SET status = 'PROCESSING',
            locked_at = NOW(),
            locked_by = $1
        WHERE id = $2
      `, [workerId, taskId]);

            await client.query('COMMIT');

            console.log(`⏳ Processing task ${taskId}`);

            // Simulate work
            await new Promise(r => setTimeout(r, 3000));

            await client.query(`
        UPDATE task_queue
        SET status = 'COMPLETED',
            finished_at = NOW()
        WHERE id = $1
      `, [taskId]);

            console.log(`✅ Completed task ${taskId}`);
        } catch (err) {
            await client.query('ROLLBACK');
            console.error('❌ Worker error:', err.message);
            // Wait a bit before retrying on error to avoid loop spam
            await new Promise(r => setTimeout(r, 5000));
        }
    }
}

startWorker();
