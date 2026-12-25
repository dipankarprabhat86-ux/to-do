
import mongoose, { Schema, Document } from "mongoose";
import User from './User'

export interface ITask extends Document {
  title: string;
  completed: boolean;
  priority: "High" | "Medium" | "Low";
  category: string;
  description: string;
  dueDate?: Date;
  user: mongoose.Types.ObjectId
}

const taskSchema = new Schema<ITask>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    priority: {
      type: String,
      enum: ["High", "Medium", "Low"],
      default: "Medium",
    },
    category: {
      type: String,
      default: "General",
    },
    description: {
      type: String,
      default: "",
    },
    dueDate: {
      type: Date,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Task = mongoose.model<ITask>("Task", taskSchema);

export default Task;
