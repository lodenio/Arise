import { ExerciseUnitSchema, StatKeySchema, type ExerciseUnit, type StatKey } from "@arise/shared";
import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface WorkoutLogDocument extends Document {
  userId: Types.ObjectId;
  questId: Types.ObjectId;
  exerciseId: string;
  exerciseName: string;
  primaryStat: StatKey;
  unit: ExerciseUnit;
  delta: number;
  newTotal: number;
  xpAwarded: number;
  loggedAt: Date;
}

const WorkoutLogSchema = new Schema<WorkoutLogDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    questId: {
      type: Schema.Types.ObjectId,
      ref: "Quest",
      required: true,
    },
    exerciseId: { type: String, required: true, maxlength: 64 },
    exerciseName: { type: String, required: true, maxlength: 80 },
    primaryStat: { type: String, required: true, enum: StatKeySchema.options },
    unit: { type: String, required: true, enum: ExerciseUnitSchema.options },
    delta: { type: Number, required: true, min: 0.1 },
    newTotal: { type: Number, required: true, min: 0 },
    xpAwarded: { type: Number, required: true, default: 0, min: 0 },
    loggedAt: { type: Date, required: true, default: () => new Date() },
  },
  { timestamps: false },
);

WorkoutLogSchema.index({ userId: 1, loggedAt: -1 });

export const WorkoutLogModel: Model<WorkoutLogDocument> =
  (mongoose.models.WorkoutLog as Model<WorkoutLogDocument> | undefined) ??
  mongoose.model<WorkoutLogDocument>("WorkoutLog", WorkoutLogSchema);
