import mongoose from "mongoose";

const notesSchema = new mongoose.Schema({

    user:{ type: mongoose.Schema.Types.ObjectId, ref:"User", required: true},
    title: { type: String, trim:true, default: "Untitled"  },
    content: {type: String, required: true},

    isFavorite : {type: Boolean, default:false},
    isPinned : {type: Boolean, default : false},
    category: { type: String, default: "General" }

  },

  { timestamps: true }

)

const notesModel = mongoose.models.notes || mongoose.model('notes', notesSchema)

export default notesModel;