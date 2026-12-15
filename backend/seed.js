// Creates the first admin account (there is no public sign-up).
//   npm run seed        -> admin only
//   npm run seed:demo   -> admin + demo staff, doctors, patients
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const cfg = require('./config/env');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Patient = require('./models/Patient');
const Medicine = require('./models/Medicine');
const Ward = require('./models/Ward');
const { validatePassword } = require('./utils/password');

const demo = process.argv.includes('--demo');

async function createUser(name, email, role, password) {
  if (await User.findOne({ email })) return false;
  await User.create({ name, email, role, password: await bcrypt.hash(password, 12) });
  return true;
}

(async () => {
  await mongoose.connect(cfg.mongoUri);

  const email = ( 'kkm.com').toLowerCase();
  // process.env.ADMIN_EMAIL ||
  const password =  'Kkm4545@keshav';
  // process.env.ADMIN_PASSWORD ||
  const problem = validatePassword(password, email);
  if (problem) {
    console.error(`ADMIN_PASSWORD is too weak: ${problem}`);
    process.exit(1);
  }
  const made = await createUser(process.env.ADMIN_NAME || 'System Admin', email, 'admin', password);
  console.log(made ? `Admin created: ${email}` : `Admin already exists: ${email}`);

  if (demo) {
    const pw = 'Demo@Staff2026!';
    await createUser('Dr. Demo Doctor', 'doctor@hospital.com', 'doctor', pw);
    await createUser('Nancy Nurse', 'nurse@hospital.com', 'nurse', pw);
    await createUser('Rita Reception', 'reception@hospital.com', 'receptionist', pw);
    console.log(`Demo staff created (doctor@/nurse@/reception@hospital.com) with password: ${pw}`);

    if ((await Doctor.countDocuments()) === 0) {
      await Doctor.insertMany([
        { name: 'Dr. Anil Sharma', department: 'Cardiology', specialization: 'Interventional Cardiologist', qualification: 'MD, DM', experience: 15, consultationFee: 800, availableDays: ['Mon', 'Wed', 'Fri'], phone: '9800000001' },
        { name: 'Dr. Priya Nair', department: 'Pediatrics', specialization: 'Child Specialist', qualification: 'MD', experience: 9, consultationFee: 500, availableDays: ['Tue', 'Thu', 'Sat'], phone: '9800000002' },
        { name: 'Dr. Rahul Verma', department: 'Orthopedics', specialization: 'Joint Replacement', qualification: 'MS Ortho', experience: 12, consultationFee: 700, availableDays: ['Mon', 'Tue', 'Thu'], phone: '9800000003' },
        { name: 'Dr. Meera Das', department: 'Neurology', specialization: 'Neurologist', qualification: 'MD, DM', experience: 11, consultationFee: 900, availableDays: ['Wed', 'Fri', 'Sat'], phone: '9800000004' },
      ]);
    }
    if ((await Patient.countDocuments()) === 0) {
      for (const p of [
        { name: 'Ravi Kumar', age: 45, gender: 'Male', phone: '9876543210', bloodGroup: 'B+', status: 'Outpatient', address: 'Bhubaneswar' },
        { name: 'Sita Devi', age: 32, gender: 'Female', phone: '9123456780', bloodGroup: 'O+', status: 'Admitted', allergies: 'Penicillin' },
        { name: 'Arjun Patel', age: 8, gender: 'Male', phone: '9988776655', bloodGroup: 'A+', status: 'Outpatient' },
        { name: 'Lakshmi Rao', age: 67, gender: 'Female', phone: '9090909090', bloodGroup: 'AB-', status: 'Admitted', medicalHistory: 'Hypertension, Type 2 diabetes' },
      ]) await Patient.create(p); // one by one so patient IDs are generated in order
    }
    if ((await Medicine.countDocuments()) === 0) {
      await Medicine.insertMany([
        { name: 'Paracetamol 500mg', category: 'Analgesic', price: 2, stock: 400, reorderLevel: 100 },
        { name: 'Amoxicillin 250mg', category: 'Antibiotic', price: 8, stock: 120, reorderLevel: 60 },
        { name: 'Metformin 500mg', category: 'Diabetes', price: 3, stock: 35, reorderLevel: 50 },
        { name: 'Amlodipine 5mg', category: 'Cardiac', price: 4, stock: 210, reorderLevel: 60 },
        { name: 'ORS Sachet', category: 'General', price: 15, stock: 12, reorderLevel: 40 },
      ]);
    }
    if ((await Ward.countDocuments()) === 0) {
      await Ward.insertMany([
        { name: 'General Ward A', type: 'General', totalBeds: 20, dailyCharge: 800 },
        { name: 'Private Rooms', type: 'Private', totalBeds: 8, dailyCharge: 2500 },
        { name: 'ICU', type: 'ICU', totalBeds: 6, dailyCharge: 6000 },
        { name: 'Paediatric Ward', type: 'Paediatric', totalBeds: 10, dailyCharge: 1200 },
      ]);
    }
    console.log('Demo doctors, patients, medicines and wards added.');
  }
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
