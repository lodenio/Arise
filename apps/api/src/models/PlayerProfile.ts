import {
  DEFAULT_BASE_STATS,
  calculateXpForNextLevel,
  type PlayerProfile,
  type Stats,
} from "@arise/shared";
import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface PlayerProfileDocument extends Document {
  userId: Types.ObjectId;
  name: string;
  job: string;
  title: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  fatigue: number;
  remainingPoints: number;
  gold: number;
  streakDays: number;
  stats: Stats;
  createdAt: Date;
  updatedAt: Date;
}

const statField = (defaultVal: number) => ({
  type: Number,
  required: true,
  min: 1,
  max: 9999,
  default: defaultVal,
});

const StatsSubSchema = new Schema<Stats>(
  {
    strength: statField(DEFAULT_BASE_STATS.strength),
    vitality: statField(DEFAULT_BASE_STATS.vitality),
    agility: statField(DEFAULT_BASE_STATS.agility),
    intelligence: statField(DEFAULT_BASE_STATS.intelligence),
    sense: statField(DEFAULT_BASE_STATS.sense),
  },
  { _id: false },
);

const PlayerProfileSchema = new Schema<PlayerProfileDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 40,
    },
    job: {
      type: String,
      required: true,
      default: "NONE",
      maxlength: 40,
    },
    title: {
      type: String,
      required: true,
      default: "NONE",
      maxlength: 60,
    },
    level: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
      max: 999,
    },
    xp: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    xpToNextLevel: {
      type: Number,
      required: true,
      default: () => calculateXpForNextLevel(1),
      min: 1,
    },
    hp: {
      type: Number,
      required: true,
      default: 100,
      min: 0,
    },
    maxHp: {
      type: Number,
      required: true,
      default: 100,
      min: 1,
    },
    mp: {
      type: Number,
      required: true,
      default: 10,
      min: 0,
    },
    maxMp: {
      type: Number,
      required: true,
      default: 10,
      min: 1,
    },
    fatigue: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      max: 100,
    },
    remainingPoints: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    gold: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    streakDays: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    stats: {
      type: StatsSubSchema,
      required: true,
      default: () => ({ ...DEFAULT_BASE_STATS }),
    },
  },
  {
    timestamps: true,
  },
);

/** Maps a Mongoose PlayerProfile document into the shared API DTO contract. */
export function toPlayerProfileDTO(doc: PlayerProfileDocument): PlayerProfile {
  return {
    id: String(doc._id),
    name: doc.name,
    job: doc.job,
    title: doc.title,
    level: doc.level,
    xp: doc.xp,
    xpToNextLevel: doc.xpToNextLevel,
    hp: doc.hp,
    maxHp: doc.maxHp,
    mp: doc.mp,
    maxMp: doc.maxMp,
    fatigue: doc.fatigue,
    remainingPoints: doc.remainingPoints,
    gold: doc.gold,
    streakDays: doc.streakDays,
    stats: {
      strength: doc.stats.strength,
      vitality: doc.stats.vitality,
      agility: doc.stats.agility,
      intelligence: doc.stats.intelligence,
      sense: doc.stats.sense,
    },
  };
}

export const PlayerProfileModel: Model<PlayerProfileDocument> =
  (mongoose.models.PlayerProfile as Model<PlayerProfileDocument> | undefined) ??
  mongoose.model<PlayerProfileDocument>("PlayerProfile", PlayerProfileSchema);
