const mongoose = require('mongoose');
const { Schema } = mongoose;

const SECTION_TYPES = ['about', 'schedule', 'speakers', 'sponsors', 'venue', 'faq', 'contact'];
const FIELD_TYPES = ['text', 'textarea', 'email', 'phone', 'number', 'select', 'radio', 'checkbox', 'date'];

// One block of the landing page. `items` is generic: schedule (a=time,b=title), speakers (a=name,b=role),
// sponsors (a=name,b=link/description), faq (a=question,b=answer), about (a=highlight)
const sectionSchema = new Schema({
  type: { type: String, enum: SECTION_TYPES, required: true },
  title: { type: String, default: '', maxlength: 120 },
  body: { type: String, default: '', maxlength: 5000 },
  image: String,
  items: [new Schema({ a: { type: String, default: '', maxlength: 300 }, b: { type: String, default: '', maxlength: 1000 } }, { _id: false })],
  visible: { type: Boolean, default: true },
});

// One question of the registration form
const fieldSchema = new Schema({
  key: { type: String, required: true, match: /^[a-z0-9_]{1,40}$/ },
  label: { type: String, required: true, trim: true, maxlength: 120 },
  type: { type: String, enum: FIELD_TYPES, required: true },
  required: { type: Boolean, default: false },
  options: [{ type: String, maxlength: 100 }],
  min: Number, // min length (text) or min value (number)
  max: Number,
});

const ticketSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  quantity: { type: Number, required: true, min: 0, max: 1000000 },
});

const eventSchema = new Schema(
  {
    org: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 150 },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: '', maxlength: 5000 },
    category: { type: String, default: 'Other', maxlength: 60 },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ }, // YYYY-MM-DD
    startTime: { type: String, default: '' },
    endTime: { type: String, default: '' },
    venue: { type: String, default: '', maxlength: 300 },
    mode: { type: String, enum: ['offline', 'online'], default: 'offline' },
    organizerName: { type: String, default: '', maxlength: 120 },
    contactEmail: { type: String, default: '', maxlength: 120 },
    contactPhone: { type: String, default: '', maxlength: 30 },
    banner: String,
    logo: String,

    // landing page
    headline: { type: String, default: '', maxlength: 150 },
    tagline: { type: String, default: '', maxlength: 300 },
    theme: {
      template: { type: String, enum: ['classic', 'modern'], default: 'classic' },
      primary: { type: String, default: '#0f766e', match: /^#[0-9a-fA-F]{6}$/ },
      background: { type: String, default: '#ffffff', match: /^#[0-9a-fA-F]{6}$/ },
      text: { type: String, default: '#1f2937', match: /^#[0-9a-fA-F]{6}$/ },
      font: { type: String, enum: ['sans', 'serif', 'rounded', 'mono'], default: 'sans' },
    },
    sections: [sectionSchema],

    // registration
    formFields: [fieldSchema],
    tickets: [ticketSchema],
    maxRegistrations: { type: Number, default: 0, min: 0 }, // 0 = no overall limit
    regStart: Date,
    regEnd: Date,

    status: { type: String, enum: ['draft', 'published', 'closed', 'cancelled'], default: 'draft' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
module.exports.SECTION_TYPES = SECTION_TYPES;
