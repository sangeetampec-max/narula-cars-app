import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';

dotenv.config();

async function setupOwner() {
  await connectDB();

  const name = process.env.OWNER_NAME || 'Narula Owner';
  const email = (process.env.OWNER_EMAIL || 'owner@narulacars.com').toLowerCase().trim();
  const password = process.env.OWNER_PASSWORD || 'NarulaOwner@2026';

  const existingOwner = await User.findOne({ role: 'owner' }).select('+password');
  const shouldUpdate = process.argv.includes('--update');

  if (existingOwner && !shouldUpdate) {
    console.log(`Owner account already exists: ${existingOwner.email}`);
    await mongoose.disconnect();
    return;
  }

  if (existingOwner && shouldUpdate) {
    existingOwner.name = name;
    existingOwner.email = email;
    existingOwner.password = password;
    existingOwner.isActive = true;
    await existingOwner.save();
    console.log(`Owner account updated successfully: ${existingOwner.email}`);
    await mongoose.disconnect();
    return;
  }

  const owner = await User.create({
    name,
    email,
    password,
    role: 'owner',
    isActive: true,
  });

  console.log(`First owner account created successfully: ${owner.email}`);
  await mongoose.disconnect();
}

setupOwner().catch(async (err) => {
  console.error('Setup owner failed:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
