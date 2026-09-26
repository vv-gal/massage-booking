const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
const pool = new Pool({ /* Настройки для подключения к БД */ });

module.exports.registerUser = async (req, res) => {
  const { name, email, password, role } = req.body;

  // Проверяем, если пользователь с таким email уже существует
  const existingUser = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  if (existingUser.rows.length > 0) {
    return res.status(400).json({ message: 'Пользователь с таким email уже существует' });
  }

  // Хэшируем пароль перед сохранением в БД
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  try {
    const newUser = await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, email, hashedPassword, role]
    );
    res.status(201).json(newUser.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Ошибка при регистрации пользователя' });
  }
};
