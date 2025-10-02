const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const mongoose = require('mongoose');
const redis = require('redis');
const axios = require('axios');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });
const redisClient = redis.createClient({
  url: `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`
});

app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Define a simple schema
const DataSchema = new mongoose.Schema({
  content: String,
  processed: Boolean,
  timestamp: { type: Date, default: Date.now }
});
const Data = mongoose.model('Data', DataSchema);

// Connect to Redis
redisClient.connect().catch(err => console.error('Redis connection error:', err));

// WebSocket handling
wss.on('connection', ws => {
  console.log('WebSocket client connected');
  ws.on('message', async message => {
    const data = JSON.parse(message);
    // Save to MongoDB
    const newData = new Data({ content: data.content, processed: false });
    await newData.save();
    // Push to Redis queue for background processing
    await redisClient.lPush('tasks', JSON.stringify({ id: newData._id, content: data.content }));
    ws.send(JSON.stringify({ status: 'Task received', id: newData._id }));
  });
});

// REST API to get processed data
app.get('/api/data', async (req, res) => {
  const data = await Data.find({ processed: true });
  res.json(data);
});

// REST API to call Go microservice
app.get('/api/compute/:number', async (req, res) => {
  try {
    const response = await axios.get(`http://go_microservice:8080/compute/${req.params.number}`);
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ error: 'Error calling Go microservice' });
  }
});

server.listen(3000, () => console.log('Node.js server running on port 3000'));