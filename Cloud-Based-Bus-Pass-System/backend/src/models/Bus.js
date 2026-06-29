const mongoose = require('mongoose');

const seatSchema = new mongoose.Schema({
  seatNumber: { type: String, required: true },
  row: Number,
  column: String,
  isWindow: { type: Boolean, default: false },
  isDisabled: { type: Boolean, default: false }, // Reserved for disabled passengers
  isActive: { type: Boolean, default: true },
});

const busSchema = new mongoose.Schema({
  busNumber: {
    type: String,
    required: [true, 'Bus number is required'],
    unique: true,
    uppercase: true,
    trim: true,
  },
  registrationNumber: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
  },
  model: { type: String, required: true },
  manufacturer: String,
  year: Number,
  type: {
    type: String,
    enum: ['AC', 'Non-AC', 'Sleeper', 'Semi-Sleeper', 'Express', 'Ordinary'],
    required: true,
  },
  totalSeats: { type: Number, required: true },
  seats: [seatSchema],
  amenities: [{
    type: String,
    enum: ['wifi', 'usb_charging', 'ac', 'tv', 'gps', 'cctv', 'wheelchair_ramp'],
  }],
  assignedRoute: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Route',
  },
  driver: {
    name: String,
    licenseNumber: String,
    phone: String,
  },
  conductor: {
    name: String,
    employeeId: String,
    phone: String,
  },
  currentLocation: {
    lat: Number,
    lng: Number,
    updatedAt: Date,
  },
  status: {
    type: String,
    enum: ['active', 'maintenance', 'inactive', 'retired'],
    default: 'active',
  },
  fuelType: {
    type: String,
    enum: ['diesel', 'petrol', 'electric', 'cng', 'hybrid'],
    default: 'diesel',
  },
  lastMaintenanceDate: Date,
  nextMaintenanceDate: Date,
  mileage: Number,
  isActive: { type: Boolean, default: true },
}, {
  timestamps: true,
});

// Auto-generate seats when totalSeats is set
busSchema.pre('save', function (next) {
  if (this.isNew && this.totalSeats && this.seats.length === 0) {
    const rows = Math.ceil(this.totalSeats / 4);
    const columns = ['A', 'B', 'C', 'D'];
    let seatCount = 0;

    for (let row = 1; row <= rows; row++) {
      for (let col = 0; col < columns.length && seatCount < this.totalSeats; col++) {
        seatCount++;
        this.seats.push({
          seatNumber: `${row}${columns[col]}`,
          row,
          column: columns[col],
          isWindow: col === 0 || col === 3,
          isDisabled: seatCount <= 2, // First 2 seats reserved for disabled
        });
      }
    }
  }
  next();
});

busSchema.index({ busNumber: 1 });
busSchema.index({ assignedRoute: 1 });
busSchema.index({ status: 1 });

module.exports = mongoose.model('Bus', busSchema);
