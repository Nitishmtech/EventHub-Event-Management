const mongoose = require('mongoose');
const { Schema } = mongoose;

const registrationSchema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    regId: { type: String, required: true, unique: true },
    ticketId: Schema.Types.ObjectId,
    ticketName: String,
    email: String, // first email-type answer, used for the confirmation mail
    data: { type: Schema.Types.Mixed, default: {} }, // every submitted answer, keyed by field key
  },
  { timestamps: true }
);

module.exports = mongoose.model('Registration', registrationSchema);
