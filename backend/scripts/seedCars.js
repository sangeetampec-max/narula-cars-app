import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Car from '../models/Car.js';
import User from '../models/User.js';
import BusinessSetting from '../models/BusinessSetting.js';

dotenv.config();

const SAMPLE_25_CARS = [
  { slug: 'hyundai-creta', bodyType: 'SUV', isFeatured: true, priceNegotiable: true, brand: 'Hyundai', model: 'Creta', variant: 'SX (O) 1.5 Turbo', manufacturingYear: 2022, registrationYear: 2022, price: 1485000, originalPrice: 1850000, fuelType: 'Petrol', transmission: 'Automatic', kilometersDriven: 24500, color: 'Polar White', ownership: '1st Owner', rtoCode: 'DL-01', rtoCity: 'New Delhi', rtoState: 'Delhi', rtoTransferStatus: 'included' },
  { slug: 'maruti-swift', bodyType: 'Hatchback', isFeatured: false, priceNegotiable: true, brand: 'Maruti Suzuki', model: 'Swift', variant: 'ZXI+ Dual Tone', manufacturingYear: 2021, registrationYear: 2021, price: 665000, originalPrice: 890000, fuelType: 'Petrol', transmission: 'Manual', kilometersDriven: 31000, color: 'Solid Fire Red', ownership: '1st Owner', rtoCode: 'DL-04', rtoCity: 'Janakpuri', rtoState: 'Delhi', rtoTransferStatus: 'included' },
  { slug: 'tata-nexon', bodyType: 'SUV', isFeatured: false, priceNegotiable: true, brand: 'Tata', model: 'Nexon', variant: 'XZ+ Lux Sunroof', manufacturingYear: 2022, registrationYear: 2022, price: 985000, originalPrice: 1290000, fuelType: 'Diesel', transmission: 'Manual', kilometersDriven: 29400, color: 'Daytona Grey', ownership: '1st Owner', rtoCode: 'HR-26', rtoCity: 'Gurugram', rtoState: 'Haryana', rtoTransferStatus: 'noc_ready' },
  { slug: 'mahindra-xuv700', bodyType: 'SUV', seatingCapacity: 7, isFeatured: true, priceNegotiable: true, brand: 'Mahindra', model: 'XUV700', variant: 'AX7 Luxury Pack', manufacturingYear: 2023, registrationYear: 2023, price: 2190000, originalPrice: 2650000, fuelType: 'Diesel', transmission: 'Automatic', kilometersDriven: 18200, color: 'Midnight Black', ownership: '1st Owner', rtoCode: 'DL-10', rtoCity: 'Dwarka', rtoState: 'Delhi', rtoTransferStatus: 'included' },
  { slug: 'honda-city', bodyType: 'Sedan', isFeatured: false, priceNegotiable: true, brand: 'Honda', model: 'City', variant: 'ZX CVT i-VTEC', manufacturingYear: 2021, registrationYear: 2021, price: 1125000, originalPrice: 1520000, fuelType: 'Petrol', transmission: 'Automatic', kilometersDriven: 33500, color: 'Platinum White Pearl', ownership: '1st Owner', rtoCode: 'UP-16', rtoCity: 'Noida', rtoState: 'Uttar Pradesh', rtoTransferStatus: 'noc_ready' },
  { slug: 'toyota-fortuner', bodyType: 'SUV', seatingCapacity: 7, isFeatured: false, priceNegotiable: false, brand: 'Toyota', model: 'Fortuner', variant: '4x2 AT Sigma', manufacturingYear: 2020, registrationYear: 2020, price: 3250000, originalPrice: 4100000, fuelType: 'Diesel', transmission: 'Automatic', kilometersDriven: 54000, color: 'Attitude Black', ownership: '1st Owner', rtoCode: 'HR-26', rtoCity: 'Gurugram', rtoState: 'Haryana', rtoTransferStatus: 'included' },
  { slug: 'kia-seltos', bodyType: 'SUV', isFeatured: false, priceNegotiable: true, brand: 'Kia', model: 'Seltos', variant: 'GTX+ DCT', manufacturingYear: 2022, registrationYear: 2022, price: 1540000, originalPrice: 1980000, fuelType: 'Petrol', transmission: 'Automatic', kilometersDriven: 22100, color: 'Aurora Black Pearl', ownership: '1st Owner', rtoCode: 'DL-03', rtoCity: 'Sheikh Sarai', rtoState: 'Delhi', rtoTransferStatus: 'included' },
  { slug: 'maruti-baleno', bodyType: 'Hatchback', isFeatured: false, priceNegotiable: true, brand: 'Maruti Suzuki', model: 'Baleno', variant: 'Alpha AGS', manufacturingYear: 2023, registrationYear: 2023, price: 795000, originalPrice: 990000, fuelType: 'Petrol', transmission: 'Automatic', kilometersDriven: 14500, color: 'Nexa Blue', ownership: '1st Owner', rtoCode: 'DL-08', rtoCity: 'Wazirpur', rtoState: 'Delhi', rtoTransferStatus: 'included' },
  { slug: 'hyundai-i20', bodyType: 'Hatchback', isFeatured: false, priceNegotiable: true, brand: 'Hyundai', model: 'i20', variant: 'Asta (O) IVT', manufacturingYear: 2021, registrationYear: 2021, price: 810000, originalPrice: 1090000, fuelType: 'Petrol', transmission: 'Automatic', kilometersDriven: 28900, color: 'Starry Night', ownership: '1st Owner', rtoCode: 'DL-02', rtoCity: 'Tilak Marg', rtoState: 'Delhi', rtoTransferStatus: 'included' },
  { slug: 'tata-harrier', bodyType: 'SUV', isFeatured: false, priceNegotiable: true, brand: 'Tata', model: 'Harrier', variant: 'XZA+ Dark Edition', manufacturingYear: 2022, registrationYear: 2022, price: 1695000, originalPrice: 2260000, fuelType: 'Diesel', transmission: 'Automatic', kilometersDriven: 32000, color: 'Oberon Black', ownership: '1st Owner', rtoCode: 'HR-51', rtoCity: 'Faridabad', rtoState: 'Haryana', rtoTransferStatus: 'noc_ready' },
  { slug: 'mahindra-thar', bodyType: 'SUV', seatingCapacity: 4, isFeatured: true, priceNegotiable: true, brand: 'Mahindra', model: 'Thar', variant: 'LX Hard Top 4WD', manufacturingYear: 2022, registrationYear: 2022, price: 1450000, originalPrice: 1750000, fuelType: 'Diesel', transmission: 'Automatic', kilometersDriven: 19800, color: 'Napoli Black', ownership: '1st Owner', rtoCode: 'PB-10', rtoCity: 'Ludhiana', rtoState: 'Punjab', rtoTransferStatus: 'noc_ready' },
  { slug: 'volkswagen-virtus', bodyType: 'Sedan', isFeatured: false, priceNegotiable: false, brand: 'Volkswagen', model: 'Virtus', variant: 'GT Plus 1.5 TSI', manufacturingYear: 2023, registrationYear: 2023, price: 1590000, originalPrice: 1920000, fuelType: 'Petrol', transmission: 'Automatic', kilometersDriven: 12400, color: 'Wild Cherry Red', ownership: '1st Owner', rtoCode: 'DL-01', rtoCity: 'New Delhi', rtoState: 'Delhi', rtoTransferStatus: 'included' },
  { slug: 'skoda-kushaq', bodyType: 'SUV', isFeatured: false, priceNegotiable: true, brand: 'Skoda', model: 'Kushaq', variant: 'Style 1.5 TSI DSG', manufacturingYear: 2022, registrationYear: 2022, price: 1425000, originalPrice: 1890000, fuelType: 'Petrol', transmission: 'Automatic', kilometersDriven: 26300, color: 'Carbon Steel', ownership: '1st Owner', rtoCode: 'UP-16', rtoCity: 'Noida', rtoState: 'Uttar Pradesh', rtoTransferStatus: 'extra_charges', rtoChargesEstimate: 12000 },
  { slug: 'toyota-innova-crysta', bodyType: 'MUV / MPV', seatingCapacity: 7, isFeatured: false, priceNegotiable: true, brand: 'Toyota', model: 'Innova Crysta', variant: '2.4 ZX 7-Seater', manufacturingYear: 2020, registrationYear: 2020, price: 1975000, originalPrice: 2580000, fuelType: 'Diesel', transmission: 'Automatic', kilometersDriven: 62000, color: 'Super White', ownership: '1st Owner', rtoCode: 'DL-04', rtoCity: 'Janakpuri', rtoState: 'Delhi', rtoTransferStatus: 'included' },
  { slug: 'maruti-brezza', bodyType: 'SUV', isFeatured: false, priceNegotiable: true, brand: 'Maruti Suzuki', model: 'Brezza', variant: 'ZXI+ Smart Hybrid', manufacturingYear: 2023, registrationYear: 2023, price: 1140000, originalPrice: 1390000, fuelType: 'Hybrid', transmission: 'Manual', kilometersDriven: 16200, color: 'Sizzling Red', ownership: '1st Owner', rtoCode: 'DL-09', rtoCity: 'Dwarka', rtoState: 'Delhi', rtoTransferStatus: 'included' },
  { slug: 'hyundai-venue', bodyType: 'SUV', isFeatured: false, priceNegotiable: true, brand: 'Hyundai', model: 'Venue', variant: 'SX Diesel', manufacturingYear: 2021, registrationYear: 2021, price: 895000, originalPrice: 1180000, fuelType: 'Diesel', transmission: 'Manual', kilometersDriven: 38500, color: 'Titan Grey', ownership: '1st Owner', rtoCode: 'HR-26', rtoCity: 'Gurugram', rtoState: 'Haryana', rtoTransferStatus: 'noc_ready' },
  { slug: 'maruti-wagonr', bodyType: 'Hatchback', isFeatured: false, priceNegotiable: true, brand: 'Maruti Suzuki', model: 'Wagon R', variant: 'VXI CNG', manufacturingYear: 2022, registrationYear: 2022, price: 545000, originalPrice: 685000, fuelType: 'CNG', transmission: 'Manual', kilometersDriven: 27400, color: 'Silky Silver', ownership: '1st Owner', rtoCode: 'DL-07', rtoCity: 'Mayur Vihar', rtoState: 'Delhi', rtoTransferStatus: 'included' },
  { slug: 'tata-punch', bodyType: 'SUV', isFeatured: false, priceNegotiable: false, brand: 'Tata', model: 'Punch', variant: 'Creative iRA', manufacturingYear: 2023, registrationYear: 2023, price: 735000, originalPrice: 920000, fuelType: 'Petrol', transmission: 'Manual', kilometersDriven: 13900, color: 'Tornado Blue', ownership: '1st Owner', rtoCode: 'DL-05', rtoCity: 'Loni Road', rtoState: 'Delhi', rtoTransferStatus: 'included' },
  { slug: 'mg-hector', bodyType: 'SUV', isFeatured: false, priceNegotiable: true, brand: 'MG', model: 'Hector', variant: 'Sharp Pro DCT', manufacturingYear: 2022, registrationYear: 2022, price: 1650000, originalPrice: 2150000, fuelType: 'Petrol', transmission: 'Automatic', kilometersDriven: 23000, color: 'Glaze Red', ownership: '1st Owner', rtoCode: 'MH-02', rtoCity: 'Mumbai West', rtoState: 'Maharashtra', rtoTransferStatus: 'noc_ready' },
  { slug: 'honda-amaze', bodyType: 'Sedan', isFeatured: false, priceNegotiable: true, brand: 'Honda', model: 'Amaze', variant: 'VX CVT', manufacturingYear: 2021, registrationYear: 2021, price: 725000, originalPrice: 960000, fuelType: 'Petrol', transmission: 'Automatic', kilometersDriven: 34200, color: 'Radiant Red', ownership: '1st Owner', rtoCode: 'DL-03', rtoCity: 'Sheikh Sarai', rtoState: 'Delhi', rtoTransferStatus: 'included' },
  { slug: 'kia-sonet', bodyType: 'SUV', isFeatured: false, priceNegotiable: true, brand: 'Kia', model: 'Sonet', variant: 'HTX 1.0 iMT', manufacturingYear: 2022, registrationYear: 2022, price: 965000, originalPrice: 1210000, fuelType: 'Petrol', transmission: 'Manual', kilometersDriven: 25700, color: 'Intense Red', ownership: '1st Owner', rtoCode: 'UP-16', rtoCity: 'Noida', rtoState: 'Uttar Pradesh', rtoTransferStatus: 'extra_charges', rtoChargesEstimate: 8500 },
  { slug: 'tata-nexon-ev', bodyType: 'EV', isFeatured: false, priceNegotiable: false, brand: 'Tata', model: 'Nexon EV', variant: 'Empowered+ LR', manufacturingYear: 2024, registrationYear: 2024, price: 1580000, originalPrice: 1940000, fuelType: 'Electric', transmission: 'Automatic', kilometersDriven: 7800, color: 'Pristine White', ownership: '1st Owner', rtoCode: 'DL-01', rtoCity: 'New Delhi', rtoState: 'Delhi', rtoTransferStatus: 'included' },
  { slug: 'maruti-alto', bodyType: 'Hatchback', isFeatured: false, priceNegotiable: true, brand: 'Maruti Suzuki', model: 'Alto K10', variant: 'VXI+', manufacturingYear: 2020, registrationYear: 2020, price: 395000, originalPrice: 540000, fuelType: 'Petrol', transmission: 'Manual', kilometersDriven: 36000, color: 'Granite Grey', ownership: '2nd Owner', rtoCode: 'DL-06', rtoCity: 'Sarai Kale Khan', rtoState: 'Delhi', rtoTransferStatus: 'included' },
  { slug: 'bmw-3-series', bodyType: 'Luxury', isFeatured: false, priceNegotiable: true, brand: 'BMW', model: '3 Series', variant: '320d Luxury Line', manufacturingYear: 2020, registrationYear: 2020, price: 3390000, originalPrice: 5200000, fuelType: 'Diesel', transmission: 'Automatic', kilometersDriven: 41000, color: 'Mineral Grey', ownership: '1st Owner', rtoCode: 'HR-26', rtoCity: 'Gurugram', rtoState: 'Haryana', rtoTransferStatus: 'noc_ready' },
  { slug: 'mercedes-c-class', bodyType: 'Luxury', isFeatured: false, priceNegotiable: true, brand: 'Mercedes-Benz', model: 'C-Class', variant: 'C200 Progressive', manufacturingYear: 2021, registrationYear: 2021, price: 3850000, originalPrice: 5750000, fuelType: 'Petrol', transmission: 'Automatic', kilometersDriven: 29500, color: 'Obsidian Black', ownership: '1st Owner', rtoCode: 'DL-01', rtoCity: 'New Delhi', rtoState: 'Delhi', rtoTransferStatus: 'included' },
];

async function seedCars() {
  await connectDB();

  const force = process.argv.includes('--force');
  const existingCount = await Car.countDocuments();
  if (existingCount > 0 && !force) {
    console.log(`Database already has ${existingCount} cars. Pass --force to replace.`);
    await mongoose.disconnect();
    return;
  }

  if (force) {
    await Car.deleteMany({});
  }

  const owner = await User.findOne({ role: 'owner' });

  const docs = SAMPLE_25_CARS.map(({ slug, ...car }, index) => ({
    ...car,
    registrationNumber: `${car.rtoCode}-NC-${1000 + index}`,
    rtoTransferAvailable: true,
    description: `Well-maintained ${car.manufacturingYear} ${car.brand} ${car.model} ${car.variant} inspected on 150+ quality checkpoints at NARULACARS. Clean service record, verified odometer, and smooth RTO transfer support.`,
    features: [
      '150+ Point Certified Inspection',
      'Verified Odometer Reading',
      'Airbags & ABS',
      'Touchscreen Infotainment',
      'Reverse Parking Camera',
      'Complete RC & Insurance Verified',
    ],
    images: [{ url: `/cars/${slug}.jpg`, publicId: `seed_${slug}` }],
    status: 'available',
    createdBy: owner?._id || null,
    updatedBy: owner?._id || null,
  }));

  await Car.insertMany(docs);
  const existingSettings = await BusinessSetting.findOne();
  if (!existingSettings) {
    await BusinessSetting.create({});
  }

  console.log(`Successfully seeded ${docs.length} cars with real model photos into MongoDB.`);
  await mongoose.disconnect();
}

seedCars().catch(async (err) => {
  console.error('Seed cars failed:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
