import mongoose from 'mongoose';

const analyticsSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true, unique: true },
    visitors: { type: Number, default: 0 },
    pageViews: { type: Number, default: 0 },
    dailyRevenue: { type: Number, default: 0 },
    activeUsers: { type: Number, default: 0 },
    newRegistrations: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  }
);

const Analytics = mongoose.model('Analytics', analyticsSchema);
export default Analytics;
