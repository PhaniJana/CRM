import mongoose from "mongoose";


const visitSchema = new mongoose.Schema({
    lead: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', required: true },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'Agent', required: true },
    property_name: { type: String, required: true },
    visit_date: { type: Date, required: true },
    visit_status: { type: String, enum: ['Scheduled', 'Completed', 'Cancelled','No Show','Booked'], default: 'Scheduled' },
},{timestamps: true});

export const Visit = mongoose.model('Visit', visitSchema);