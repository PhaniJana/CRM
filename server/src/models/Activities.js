import mongoose from "mongoose";


const ActivitySchema = new mongoose.Schema({
    lead: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', required: true },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'Agent', default: null },
    action:{ type: String, required: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
},{timestamps: true});

export const Activity = mongoose.model('Activity', ActivitySchema);
