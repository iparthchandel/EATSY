const mongoose = require('mongoose');

const AddressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Please add a user'],
    },
    type: {
      type: String,
      enum: ['home', 'work', 'other'],
      default: 'home',
    },
    label: {
      type: String,
      required: [true, 'Please add an address label'],
      trim: true,
    },
    fullName: {
      type: String,
      required: [true, 'Please add full name'],
      trim: true,
    },
    phoneNumber: {
      type: String,
      required: [true, 'Please add phone number'],
      trim: true,
    },
    addressLine1: {
      type: String,
      required: [true, 'Please add address line 1'],
      trim: true,
    },
    addressLine2: {
      type: String,
      trim: true,
    },
    landmark: {
      type: String,
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'Please add city'],
      trim: true,
    },
    state: {
      type: String,
      required: [true, 'Please add state'],
      trim: true,
    },
    pincode: {
      type: String,
      required: [true, 'Please add pincode'],
      trim: true,
    },
    country: {
      type: String,
      default: 'India',
      trim: true,
    },
    coordinates: {
      latitude: {
        type: Number,
      },
      longitude: {
        type: Number,
      },
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure only one default address per user
AddressSchema.pre('save', async function(next) {
  if (this.isDefault) {
    await this.constructor.updateMany(
      { user: this.user, _id: { $ne: this._id } },
      { isDefault: false }
    );
  }
  next();
});

module.exports = mongoose.model('Address', AddressSchema);
