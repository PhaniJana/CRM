import mongoose from "mongoose";

const leadSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  status: { type: String, enum: ['New Lead', 'Contacted', 'Requirement Collected', 'Property Suggested', 'Visit Scheduled', 'Visit Completed', 'Booked', 'Lost'], default: 'New Lead' },
  source: { type: String, enum: ['Website', 'Phone', 'Email', 'Referral', 'Social Media', 'Other'], default: 'Website' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Agent' },
  notes: { type: String },
}, { timestamps: true });

export const Lead = mongoose.model('Lead', leadSchema);
