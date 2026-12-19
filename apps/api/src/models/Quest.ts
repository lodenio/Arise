import {
  DAILY_QUEST_WARNING,
  ExerciseUnitSchema,
  QuestCategorySchema,
  QuestExerciseCategorySchema,
  QuestStatusSchema,
  RewardTypeSchema,
  StatKeySchema,
  type Quest,
  type QuestCategory,
  type QuestExercise,
  type QuestRewardOption,
  type QuestStatus,
} from "@arise/shared";
import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface QuestDocument extends Document {
  userId: Types.ObjectId;
  title: string;
  subtitle: string;
  category: QuestCategory;
  status: QuestStatus;
  exercises: QuestExercise[];
  rewardOptions: QuestRewardOption[];
  warningText: string;
  startedAt: Date;
  deadlineAt: Date;
  completedAt: Date | null;
  rewardClaimed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const QuestExerciseSubSchema = new Schema<QuestExercise>(
  {
    id: { type: String, required: true, maxlength: 64 },
    name: { type: String, required: true, maxlength: 80 },
    category: { type: String, required: true, enum: QuestExerciseCategorySchema.options },
    primaryStat: { type: String, required: true, enum: StatKeySchema.options },
    unit: { type: String, required: true, enum: ExerciseUnitSchema.options },
    current: { type: Number, required: true, default: 0, min: 0 },
    target: { type: Number, required: true, min: 1 },
    completed: { type: Boolean, required: true, default: false },
  },
  { _id: false },
);

const QuestRewardOptionSubSchema = new Schema<QuestRewardOption>(
  {
    id: { type: String, required: true },
    slotNumber: { type: Number, required: true, min: 1, max: 6 },
    type: { type: String, required: true, enum: RewardTypeSchema.options },
    label: { type: String, required: true, maxlength: 120 },
    amount: { type: Number, min: 0 },
    skillId: { type: String },
  },
  { _id: false },
);

const QuestSchema = new Schema<QuestDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true, maxlength: 120 },
    subtitle: { type: String, required: true, maxlength: 160 },
    category: {
      type: String,
      required: true,
      enum: QuestCategorySchema.options,
    },
    status: {
      type: String,
      required: true,
      enum: QuestStatusSchema.options,
      default: "UNREAD",
    },
    exercises: {
      type: [QuestExerciseSubSchema],
      required: true,
      validate: {
        validator: (val: QuestExercise[]) => val.length >= 1,
        message: "Quest must contain at least one exercise.",
      },
    },
    rewardOptions: {
      type: [QuestRewardOptionSubSchema],
      required: true,
      default: [],
    },
    warningText: {
      type: String,
      default: DAILY_QUEST_WARNING,
      maxlength: 300,
    },
    startedAt: { type: Date, required: true },
    deadlineAt: { type: Date, required: true },
    completedAt: { type: Date, default: null },
    rewardClaimed: { type: Boolean, required: true, default: false },
  },
  { timestamps: true },
);

QuestSchema.index({ userId: 1, category: 1, status: 1, deadlineAt: -1 });

/** Maps a Mongoose Quest document into the shared Quest DTO contract. */
export function toQuestDTO(doc: QuestDocument): Quest {
  return {
    id: String(doc._id),
    title: doc.title,
    subtitle: doc.subtitle,
    category: doc.category,
    status: doc.status,
    exercises: doc.exercises.map((ex) => ({
      id: ex.id,
      name: ex.name,
      category: ex.category,
      primaryStat: ex.primaryStat,
      unit: ex.unit,
      current: ex.current,
      target: ex.target,
      completed: ex.completed,
    })),
    warningText: doc.warningText,
    startedAt: doc.startedAt.toISOString(),
    deadlineAt: doc.deadlineAt.toISOString(),
    completedAt: doc.completedAt ? doc.completedAt.toISOString() : null,
    rewardClaimed: doc.rewardClaimed,
  };
}

export const QuestModel: Model<QuestDocument> =
  (mongoose.models.Quest as Model<QuestDocument> | undefined) ??
  mongoose.model<QuestDocument>("Quest", QuestSchema);
