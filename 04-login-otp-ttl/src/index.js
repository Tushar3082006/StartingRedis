import express, { json } from 'express'
import Redis from 'ioredis'

const app = express();
app.use(express.json())
const redis = new Redis({
    host: "127.0.0.1",
    port: 6379,
    family: 4,
})
redis.on("connect", () => console.log("✅ connect"));
redis.on("ready", () => console.log("✅ ready"));
redis.on("error", (err) => console.log("❌", err.message));
redis.on("close", () => console.log("🔴 close"));
redis.on("end", () => console.log("❌ end"));
redis.on("reconnecting", () => console.log("🟡 reconnecting"));

function otpKey(phone) {
    return `otp:${phone}`
}

app.post('/otp', async (req, res)=>{
    const {phone} = req.body;
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await redis.set(otpKey(phone), otp, 'EX', 30); 
    res.json({ message: 'OTP sent', otp});
})



app.post('/otp/verify', async (req, res)=> {
    const { phone, otp } = req.body;
    const savedOtp = await redis.get(otpKey(phone))

    if(!savedOtp){
        return res.status(400).json({ message: "OTP expired or not found"});
    }

    if(savedOtp!=otp){
        return res.status(400).json({ message: "Invalid OTP"})
    }

    await redis.del(otpKey(phone));
    res.json({ messge: "'OTP verified successfully"})

})

app.get('/otp/:phone/ttl', async (req, res)=>{
    const ttl = await redis.ttl(otpKey(req.params.phone));
    res.json({ ttl});
})

app.listen(3000, ()=>{
    console.log('Server running on port 3000');
    
})


