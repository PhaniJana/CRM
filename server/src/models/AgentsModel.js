import mongoose from "mongoose";

const agentSchema = new mongoose.Schema({
    name: {type:String, required: true},
    email: {type:String, required: true, unique: true},
    password: {type:String, required: true},
    role: { type: String, enum: ['admin', 'agent'], default: 'agent' },
    active: {type:Boolean, default: true},
    lastAssignedAt: { type: Date, default: null },
},{timestamps: true});

export const Agent = mongoose.model('Agent', agentSchema);
