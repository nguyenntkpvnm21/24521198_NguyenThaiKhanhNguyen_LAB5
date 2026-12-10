import mongoose from 'mongoose';

const appealSignatureSchema = new mongoose.Schema(
  {
    reelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EvidenceReel',
      required: true,
    },
    voterHash: { type: String, required: true },
  },
  { timestamps: true },
);

appealSignatureSchema.index({ reelId: 1, voterHash: 1 }, { unique: true });

export default mongoose.model('AppealSignature', appealSignatureSchema);