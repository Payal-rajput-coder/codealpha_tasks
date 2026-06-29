require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { connectDB } = require('../config/database');

const User = require('../models/User');
const Route = require('../models/Route');
const Bus = require('../models/Bus');
const Schedule = require('../models/Schedule');

const seed = async () => {
  await connectDB();
  console.log('🌱 Seeding database...');

  // Clear existing
  await Promise.all([User.deleteMany(), Route.deleteMany(), Bus.deleteMany(), Schedule.deleteMany()]);
  console.log('✓ Cleared existing data');

  // Users
  const adminPass = await bcrypt.hash('Admin@1234', 12);
  const userPass = await bcrypt.hash('Demo@1234', 12);

  const [admin, user1, user2] = await User.insertMany([
    { name: 'Super Admin', email: 'admin@demo.com', phone: '+919000000001', password: adminPass, role: 'admin', isEmailVerified: true, isActive: true },
    { name: 'Rahul Sharma', email: 'user@demo.com', phone: '+919000000002', password: userPass, role: 'user', isEmailVerified: true, isActive: true, concessionCategory: 'student' },
    { name: 'Priya Patel', email: 'priya@demo.com', phone: '+919000000003', password: userPass, role: 'user', isEmailVerified: true, isActive: true, concessionCategory: 'none' },
  ]);
  console.log(`✓ Created ${3} users`);

  // Routes
  const routes = await Route.insertMany([
    {
      routeNumber: 'BRT-01', name: 'City Express', description: 'Main city express connecting central bus stand to airport',
      origin: { name: 'Central Bus Stand', code: 'CBS', coordinates: { lat: 23.0225, lng: 72.5714 } },
      destination: { name: 'Ahmedabad Airport', code: 'AMD', coordinates: { lat: 23.0773, lng: 72.6346 } },
      stops: [
        { name: 'Central Bus Stand', code: 'CBS', order: 1, distanceFromStart: 0, estimatedTime: 0 },
        { name: 'Kalupur', code: 'KLP', order: 2, distanceFromStart: 3, estimatedTime: 10 },
        { name: 'Naroda', code: 'NRD', order: 3, distanceFromStart: 12, estimatedTime: 30 },
        { name: 'Ahmedabad Airport', code: 'AMD', order: 4, distanceFromStart: 22, estimatedTime: 55 },
      ],
      totalDistance: 22, estimatedDuration: 55,
      fare: { baseFare: 50, perKmRate: 2.5, concessionRates: { student: 0.5, senior: 0.5, disabled: 0.25, employee: 0.75 } },
      passTypes: [
        { type: 'daily', price: 60, validDays: 1 },
        { type: 'weekly', price: 350, validDays: 7 },
        { type: 'monthly', price: 1200, validDays: 30 },
        { type: 'quarterly', price: 3200, validDays: 90 },
        { type: 'yearly', price: 11000, validDays: 365 },
      ],
      isActive: true,
    },
    {
      routeNumber: 'BRT-02', name: 'Suburban Connect', description: 'Suburban route connecting satellite areas',
      origin: { name: 'Satellite Bus Depot', code: 'SAT', coordinates: { lat: 23.0307, lng: 72.5169 } },
      destination: { name: 'ISCON Cross Roads', code: 'ISC', coordinates: { lat: 23.0275, lng: 72.5084 } },
      stops: [
        { name: 'Satellite Bus Depot', code: 'SAT', order: 1, distanceFromStart: 0, estimatedTime: 0 },
        { name: 'Prahladnagar', code: 'PHL', order: 2, distanceFromStart: 4, estimatedTime: 12 },
        { name: 'ISCON Cross Roads', code: 'ISC', order: 3, distanceFromStart: 8, estimatedTime: 25 },
      ],
      totalDistance: 8, estimatedDuration: 25,
      fare: { baseFare: 30, perKmRate: 2.0, concessionRates: { student: 0.5, senior: 0.5, disabled: 0.25, employee: 0.75 } },
      passTypes: [
        { type: 'daily', price: 40, validDays: 1 },
        { type: 'weekly', price: 220, validDays: 7 },
        { type: 'monthly', price: 750, validDays: 30 },
        { type: 'quarterly', price: 2000, validDays: 90 },
        { type: 'yearly', price: 7500, validDays: 365 },
      ],
      isActive: true,
    },
    {
      routeNumber: 'EXP-01', name: 'Surat Express', description: 'Inter-city express to Surat',
      origin: { name: 'Ahmedabad ST Bus Stand', code: 'AHST', coordinates: { lat: 23.0204, lng: 72.5806 } },
      destination: { name: 'Surat Central', code: 'SRCT', coordinates: { lat: 21.1702, lng: 72.8311 } },
      stops: [
        { name: 'Ahmedabad ST Bus Stand', code: 'AHST', order: 1, distanceFromStart: 0, estimatedTime: 0 },
        { name: 'Anand', code: 'AND', order: 2, distanceFromStart: 68, estimatedTime: 75 },
        { name: 'Vadodara', code: 'VDR', order: 3, distanceFromStart: 110, estimatedTime: 120 },
        { name: 'Surat Central', code: 'SRCT', order: 4, distanceFromStart: 265, estimatedTime: 270 },
      ],
      totalDistance: 265, estimatedDuration: 270,
      fare: { baseFare: 200, perKmRate: 1.2, concessionRates: { student: 0.5, senior: 0.5, disabled: 0.25, employee: 0.75 } },
      passTypes: [
        { type: 'monthly', price: 5000, validDays: 30 },
        { type: 'quarterly', price: 13000, validDays: 90 },
        { type: 'yearly', price: 45000, validDays: 365 },
      ],
      isActive: true,
    },
  ]);
  console.log(`✓ Created ${routes.length} routes`);

  // Buses
  const buses = await Bus.insertMany([
    {
      busNumber: 'GJ-01-BUS-001', registrationNumber: 'GJ01AB1234', model: 'Volvo 9400', manufacturer: 'Volvo', year: 2022,
      type: 'AC', totalSeats: 40, assignedRoute: routes[0]._id, status: 'active', fuelType: 'diesel',
      amenities: ['ac', 'wifi', 'usb_charging', 'cctv', 'gps'],
      driver: { name: 'Mahesh Patel', licenseNumber: 'GJ0120150001234', phone: '+919876500001' },
      conductor: { name: 'Suresh Kumar', employeeId: 'EMP-001', phone: '+919876500002' },
    },
    {
      busNumber: 'GJ-01-BUS-002', registrationNumber: 'GJ01AB5678', model: 'Ashok Leyland Lynx', manufacturer: 'Ashok Leyland', year: 2021,
      type: 'Non-AC', totalSeats: 52, assignedRoute: routes[1]._id, status: 'active', fuelType: 'cng',
      amenities: ['gps', 'cctv'],
      driver: { name: 'Ramesh Shah', licenseNumber: 'GJ0120160005678', phone: '+919876500003' },
      conductor: { name: 'Dinesh Modi', employeeId: 'EMP-002', phone: '+919876500004' },
    },
    {
      busNumber: 'GJ-01-BUS-003', registrationNumber: 'GJ01CD9012', model: 'Volvo B11R', manufacturer: 'Volvo', year: 2023,
      type: 'Sleeper', totalSeats: 36, assignedRoute: routes[2]._id, status: 'active', fuelType: 'diesel',
      amenities: ['ac', 'wifi', 'usb_charging', 'cctv', 'gps', 'tv'],
      driver: { name: 'Viral Joshi', licenseNumber: 'GJ0120190009012', phone: '+919876500005' },
      conductor: { name: 'Kamlesh Trivedi', employeeId: 'EMP-003', phone: '+919876500006' },
    },
  ]);
  console.log(`✓ Created ${buses.length} buses`);

  // Schedules (today + tomorrow)
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);

  const scheduleData = [];
  const times = [['06:00', '06:55'], ['08:30', '09:25'], ['12:00', '12:55'], ['17:00', '17:55'], ['20:00', '20:55']];

  for (const date of [today, tomorrow]) {
    for (const [dep, arr] of times) {
      scheduleData.push({
        route: routes[0]._id, bus: buses[0]._id,
        departureTime: dep, arrivalTime: arr,
        date, availableSeats: 40, status: 'scheduled',
      });
    }
    scheduleData.push(
      { route: routes[1]._id, bus: buses[1]._id, departureTime: '07:00', arrivalTime: '07:25', date, availableSeats: 52, status: 'scheduled' },
      { route: routes[1]._id, bus: buses[1]._id, departureTime: '09:00', arrivalTime: '09:25', date, availableSeats: 52, status: 'scheduled' },
      { route: routes[1]._id, bus: buses[1]._id, departureTime: '18:00', arrivalTime: '18:25', date, availableSeats: 52, status: 'scheduled' },
      { route: routes[2]._id, bus: buses[2]._id, departureTime: '08:00', arrivalTime: '12:30', date, availableSeats: 36, status: 'scheduled' },
      { route: routes[2]._id, bus: buses[2]._id, departureTime: '22:00', arrivalTime: '02:30', date, availableSeats: 36, status: 'scheduled' },
    );
  }

  const schedules = await Schedule.insertMany(scheduleData);
  console.log(`✓ Created ${schedules.length} schedules`);

  console.log('\n🎉 Database seeded successfully!\n');
  console.log('📋 Demo Accounts:');
  console.log('   Admin  → admin@demo.com / Admin@1234');
  console.log('   User   → user@demo.com  / Demo@1234');
  console.log('   User 2 → priya@demo.com / Demo@1234\n');

  process.exit(0);
};

seed().catch(err => { console.error('Seed failed:', err); process.exit(1); });
