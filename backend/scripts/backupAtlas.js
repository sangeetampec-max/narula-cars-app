import fs from 'fs/promises';
import path from 'path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { fileURLToPath } from 'url';
import { connectDB } from '../config/db.js';
import Car from '../models/Car.js';
import Enquiry from '../models/Enquiry.js';
import BusinessSetting from '../models/BusinessSetting.js';
import User from '../models/User.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runBackup() {
  await connectDB();
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = path.resolve(__dirname, `../backups/${stamp}`);
  await fs.mkdir(backupDir, { recursive: true });

  const [cars, enquiries, settings, users] = await Promise.all([
    Car.find().select('+registrationNumber').lean(),
    Enquiry.find().lean(),
    BusinessSetting.find().lean(),
    User.find().select('-password').lean(),
  ]);

  await Promise.all([
    fs.writeFile(path.join(backupDir, 'cars.json'), JSON.stringify(cars, null, 2)),
    fs.writeFile(path.join(backupDir, 'enquiries.json'), JSON.stringify(enquiries, null, 2)),
    fs.writeFile(path.join(backupDir, 'settings.json'), JSON.stringify(settings, null, 2)),
    fs.writeFile(path.join(backupDir, 'users-metadata.json'), JSON.stringify(users, null, 2)),
  ]);

  console.log(
    `Backup complete at ${backupDir} (${cars.length} cars, ${enquiries.length} enquiries, ${users.length} users)`
  );
  await mongoose.disconnect();
}

runBackup().catch(async (err) => {
  console.error('Backup failed:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
