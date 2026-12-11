// Creates a demo organization so you can log in quickly:  npm run seed  (inside /server)
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Organization = require('./models/Organization');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const email = 'demo@eventhub.test';
  if (!(await Organization.exists({ email }))) {
    await Organization.create({
      name: 'Demo Tech Club',
      email,
      phone: '9876543210',
      description: 'Demo organization for reviewers',
      passwordHash: await bcrypt.hash('Demo@123', 10),
    });
    console.log('Created demo org -> demo@eventhub.test / Demo@123');
  } else console.log('Demo org already exists');
  await mongoose.disconnect();
})();
