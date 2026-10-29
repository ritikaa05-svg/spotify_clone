const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');

async function registerUser(req, res) {
  try {
    const { username, email, password, role='user' } = req.body;

    // Check if the user already exists
    const existingUser = await userModel.findOne({ 
        $or: [{ username }, { email }]
    })

    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await userModel.create({ username, email, password, role });

    return res.status(201).json({
      message: 'User registered successfully',
      user
    });
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error' });
  }
  const token = jwt.sign({ 
    id: user._id,
    role: user.role
  }, process.env.JWT_SECRET)

  res.cookie('token', token)

  res.status(201).json({
    message: 'User registered successfully',
    user
  });
} 