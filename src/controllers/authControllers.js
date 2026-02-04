const supabase = require('../config/supabaseClient.js');
const bcrypt = require('bcrypt');

// SIGNUP CONTROLLER
exports.signup = async (req, res) => {
  try {
    const { name, email, age, location, password } = req.body;

    // 1. Validate fields
    if (!name || !email || !age || !location || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // 2. Check if email already exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (existingUser) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    // 3. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Insert user
    const { error } = await supabase.from('users').insert([
      {
        name,
        email,
        age,
        location,
        password: hashedPassword
      }
    ]);

    if (error) throw error;

    // 5. Success response
    res.status(201).json({
      message: 'User registered successfully'
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// USER PROFILE CONTROLLER
exports.getProfile = async (req, res) => {
  try {
    const { name } = req.query;

    if (!name) {
      return res.status(400).json({ error: 'Name query parameter is required' });
    }

    const { data, error } = await supabase
      .from('users')
      .select('id, name, email, age, location')
      .eq('name', name)
      .single();

    if (!data) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (error) throw error;

    res.status(200).json(data);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};