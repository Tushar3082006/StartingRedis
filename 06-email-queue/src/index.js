import express from 'express'
import Redis from 'ioredis'

const app = express()
app.use(express.json())

const redis = new Redis({
    host: '127.0.0.1',
    port : 6379,
    family: 4
})

redis.on("connect", () => console.log("✅ connect"));
redis.on("ready", () => console.log("✅ ready"));
redis.on("error", (err) => console.log("❌", err.message));
redis.on("close", () => console.log("🔴 close"));
redis.on("end", () => console.log("❌ end"));
redis.on("reconnecting", () => console.log("🟡 reconnecting"));

const QUEUE_KEY = "queue:emails"

app.post('/emails', async (req, res)=>{
    const job = {
        to: req.body.to,
        subject: req.body.subject | 'No subject',
        body: req.body.body || 'No Content',
        createdAt: new Date().toISOString()
    }
    await redis.lpush(QUEUE_KEY, JSON.stringify(job));
    res.json({ queued: true, job});
})

app.get('/emails/process-one', async (req, res) => {
    const rawJob = await redis.rpop(QUEUE_KEY);
    if(!rawJob){
        return res.json({ message: "No jobs in the queue"});
    }
    const job = JSON.parse(rawJob)
    res.json({ message: 'Email Sent', job})
} )

app.listen(3000, ()=>{
    console.log('Server is running on port 3000');
    
})