const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('client/build'));

// Import AI customer logic
const AICustomer = require('./server/aiCustomer');

// Initialize AI customer
const aiCustomer = new AICustomer();

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

app.post('/api/chat', (req, res) => {
  const { message, conversationHistory = [] } = req.body;

  try {
    const response = aiCustomer.processMessage(message, conversationHistory);
    res.json({
      success: true,
      response: response.message,
      feedback: response.feedback,
      productKnowledge: response.productKnowledge,
      consumerRights: response.consumerRights
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.post('/api/start-session', (req, res) => {
  const { scenario } = req.body;
  const customerProfile = aiCustomer.initializeSession(scenario);
  
  res.json({
    success: true,
    profile: customerProfile,
    initialMessage: aiCustomer.getOpeningMessage()
  });
});

app.post('/api/evaluate-pitch', (req, res) => {
  const { pitch, product, conversationHistory } = req.body;
  const evaluation = aiCustomer.evaluatePitch(pitch, product, conversationHistory);
  
  res.json({
    success: true,
    evaluation: evaluation
  });
});

// Serve React app for all other routes
app.get('*', (req, res) => {
  res.sendFile(__dirname + '/client/build/index.html');
});

app.listen(PORT, () => {
  console.log(`Sales Training AI Server running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} in your browser`);
});
