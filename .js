// server.js
require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/learnify', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// User Schema
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  bio: String,
  photo: String,
  streak: { type: Number, default: 0 },
  lastQuizDate: Date,
  createdAt: { type: Date, default: Date.now }
});

// Quiz Schema
const quizSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: String, required: true },
  topic: { type: String, required: true },
  score: { type: String, required: true },
  percentage: { type: Number, required: true },
  date: { type: Date, default: Date.now }
});

// Badge Schema
const badgeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  image: { type: String, required: true },
  earned: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Quiz = mongoose.model('Quiz', quizSchema);
const Badge = mongoose.model('Badge', badgeSchema);

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Authentication Middleware
const authenticate = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Unauthorized' });
  }
};

// API Endpoints

// User Registration
app.post('/api/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    
    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already in use' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = new User({
      email,
      password: hashedPassword,
      name,
      photo: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`
    });

    await user.save();

    // Generate token
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });

    res.json({ token, user: { 
      _id: user._id,
      email: user.email,
      name: user.name,
      photo: user.photo,
      streak: user.streak
    } });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

// User Login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });

    res.json({ token, user: { 
      _id: user._id,
      email: user.email,
      name: user.name,
      photo: user.photo,
      streak: user.streak
    } });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// Get user profile
app.get('/api/profile', authenticate, async (req, res) => {
  try {
    res.json({
      name: req.user.name,
      bio: req.user.bio,
      photo: req.user.photo,
      streak: req.user.streak
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Update user profile
app.put('/api/profile', authenticate, async (req, res) => {
  try {
    const { name, bio, photo } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, bio, photo },
      { new: true }
    );

    res.json({
      name: user.name,
      bio: user.bio,
      photo: user.photo,
      streak: user.streak
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Get quiz history
app.get('/api/quiz-history', authenticate, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ userId: req.user._id })
      .sort({ date: -1 })
      .limit(20);
    res.json(quizzes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch quiz history' });
  }
});

// Record quiz completion
app.post('/api/quiz', authenticate, async (req, res) => {
  try {
    const { subject, topic, score, percentage } = req.body;
    
    // Create new quiz record
    const quiz = new Quiz({
      userId: req.user._id,
      subject,
      topic,
      score,
      percentage,
      date: new Date()
    });
    
    await quiz.save();
    
    // Update user streak
    const user = await User.findById(req.user._id);
    if (user) {
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      
      if (!user.lastQuizDate || 
          user.lastQuizDate.toDateString() === yesterday.toDateString()) {
        // Increment streak if quiz was taken yesterday
        user.streak += 1;
      } else if (user.lastQuizDate.toDateString() !== today.toDateString()) {
        // Reset streak if not taken yesterday or today
        user.streak = 1;
      }
      
      user.lastQuizDate = today;
      await user.save();
    }
    
    // Check for badge achievements
    if (percentage === 100) {
      const hasPerfectBadge = await Badge.findOne({ 
        userId: req.user._id, 
        name: 'Perfect Score' 
      });
      
      if (!hasPerfectBadge) {
        const badge = new Badge({
          userId: req.user._id,
          name: 'Perfect Score',
          image: 'https://cdn-icons-png.flaticon.com/512/3132/3132693.png'
        });
        await badge.save();
      }
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to record quiz' });
  }
});

// Get user badges
app.get('/api/badges', authenticate, async (req, res) => {
  try {
    const badges = await Badge.find({ userId: req.user._id }).sort({ earned: -1 });
    res.json(badges);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch badges' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));