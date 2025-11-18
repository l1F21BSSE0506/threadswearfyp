const bcrypt = require('bcrypt');
const User = require('./models/User');

async function seedAdmin() {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) return;
  const existing = await User.findOne({ email: process.env.ADMIN_EMAIL, role: 'admin' });
  if (existing) {
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
    existing.passwordHash = passwordHash;
    await existing.save();
    console.log('Admin user updated');
    return;
  }
  const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
  await User.create({ email: process.env.ADMIN_EMAIL, role: 'admin', passwordHash, name: 'Admin' });
  console.log('Admin user seeded');
}

module.exports = { seedAdmin };