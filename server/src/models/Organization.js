const mongoose = require('mongoose');

const organizationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    logo: String,
    description: { type: String, default: '', maxlength: 1000 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

organizationSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.passwordHash; // never send the hash to the client
    return ret;
  },
});

module.exports = mongoose.model('Organization', organizationSchema);
