import mongoose from 'mongoose';

const fpsSampleSchema = new mongoose.Schema(
  {
    timestampMs: {
      type: Number,
      required: true,
      cast: false,
      min: 0,
      validate: { validator: Number.isFinite, message: 'timestampMs must be finite' },
    },
    fps: {
      type: Number,
      required: true,
      cast: false,
      min: 0,
      validate: { validator: Number.isFinite, message: 'fps must be finite' },
    },
  },
  { _id: false },
);

const simulatedTimelineSchema = new mongoose.Schema(
  {
    banAt: { type: Date, required: true },
    handcamStartAt: { type: Date, required: true },
    handcamEndAt: {
      type: Date,
      required: true,
      validate: {
        validator(end) {
          return this.handcamStartAt == null || this.handcamStartAt <= end;
        },
        message: 'handcamEndAt must not precede handcamStartAt',
      },
    },
  },
  { _id: false },
);

const evidenceReelSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    videoUrl: { type: String, required: true },
    fps: { type: Number, required: true, default: 60 },
    verticalRecoilDeg: { type: Number, required: true },
    syncOffsetMs: { type: Number, default: 0 },
    fpsSamples: {
      type: [fpsSampleSchema],
      default: undefined,
      set(value) {
        if (value !== undefined && !Array.isArray(value)) {
          throw new mongoose.Error.CastError('Array', value, 'fpsSamples');
        }
        // Validate raw entries before Mongoose can compact a sparse array.
        for (const sample of value ?? []) {
          if (sample == null || typeof sample !== 'object' || Array.isArray(sample)) {
            throw new mongoose.Error.CastError('Embedded', sample, 'fpsSamples');
          }
        }
        return value;
      },
      validate: {
        validator(samples) {
          if (samples === undefined) return true;
          const timestamps = new Set();
          for (const sample of samples) {
            if (sample == null || timestamps.has(sample.timestampMs)) return false;
            timestamps.add(sample.timestampMs);
          }
          return true;
        },
        message: 'FPS samples must be objects with unique timestamps',
      },
    },
    simulatedTimeline: { type: simulatedTimelineSchema, default: null },
    endorsements: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

evidenceReelSchema.index({ createdAt: -1, endorsements: -1 });

export default mongoose.model('EvidenceReel', evidenceReelSchema);
