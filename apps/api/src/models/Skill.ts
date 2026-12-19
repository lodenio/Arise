import { SkillTypeSchema, type Skill, type SkillType } from "@arise/shared";
import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface SkillDocument extends Document {
  userId: Types.ObjectId;
  skillKey: string;
  name: string;
  type: SkillType;
  level: number;
  isMaxLevel: boolean;
  manaCost: number;
  description: string[];
  effects: string[];
  createdAt: Date;
  updatedAt: Date;
}

const SkillSchema = new Schema<SkillDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    skillKey: {
      type: String,
      required: true,
      trim: true,
      maxlength: 64,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    type: {
      type: String,
      required: true,
      enum: SkillTypeSchema.options,
    },
    level: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
      max: 99,
    },
    isMaxLevel: {
      type: Boolean,
      required: true,
      default: false,
    },
    manaCost: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      max: 10000,
    },
    description: {
      type: [String],
      required: true,
      default: [],
    },
    effects: {
      type: [String],
      required: true,
      default: [],
    },
  },
  { timestamps: true },
);

SkillSchema.index({ userId: 1, skillKey: 1 }, { unique: true });

/** Maps a Mongoose Skill document into the shared Skill DTO contract. */
export function toSkillDTO(doc: SkillDocument): Skill {
  return {
    id: String(doc._id),
    name: doc.name,
    type: doc.type,
    level: doc.level,
    isMaxLevel: doc.isMaxLevel,
    manaCost: doc.manaCost,
    description: [...doc.description],
    effects: [...doc.effects],
  };
}

export const SkillModel: Model<SkillDocument> =
  (mongoose.models.Skill as Model<SkillDocument> | undefined) ??
  mongoose.model<SkillDocument>("Skill", SkillSchema);
