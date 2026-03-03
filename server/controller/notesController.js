import notesModel from "../models/notesModel.js";


export const getNotes = async (req, res) => {
  try {
    const userId = req.user;
    const notes = await notesModel.find({ user: userId }).sort({isPinned:-1, createdAt: -1, updatedAt: -1 });

    // ✅ Send both success and notes together
    res.json({ success: true, notes });  
    
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};



export const createNote = async (req, res) =>{

    try {

        const userId = req.user;
        const {title, content, pinned, category} = req.body;

        if(!content || content.trim() === ""){
            return res.json({success: false, message: "Content is required"})
        }

        const note = await notesModel.create({
            user : userId,
            title: title || "Untitled",
            content,
            pinned: pinned || false,
            category: category || "General"
        })

        res.json(note)

    } catch (error) {
        res.json({success:false, message: error.message})
    }

}


export const updateNote = async (req, res) =>{

    try {
        
        const userId = req.user;
        const noteId = req.params.id; 
        const {title, content, pinned, category} = req.body;

        const note = await notesModel.findById(noteId)
        if(!note){
            return res.json({success: false, message: "Note not found"})
        }

        if(note.user.toString() !== userId){
            return res.json({success: false, message: "Not authorized"})
        }

        if(title !== undefined && title !== null){
            note.title = title;
        }
        if(content !== undefined && content !== null){
            note.content = content;
        }
        if(pinned !== undefined && pinned !== null){
            note.pinned = pinned;
        }
         if(category !== undefined && category !== null){
            note.category = category;
        }
        
        const updated = await note.save();
        
        res.json(updated);

    } catch (error) {   
        res.json({success: false, message: error.message})
    }
}


export const deleteNote = async (req,res) => {

    try {
        
        const userId = req.user;
        const noteId = req.params.id; 
       
        const note = await notesModel.findById(noteId)
        if(!note){
            return res.json({success: false, message: "Note not found"})
        }

        if(note.user.toString() !== userId){
            return res.json({success: false, message: "Not authorized"})
        }

       await note.deleteOne();
        res.json({success:true, message:"Note deleted", id: noteId})


    } catch (error) {
        res.json({success: false, message: error.message})
    }

}


export const toggleFavorite = async (req, res) =>{
    
    try {
        
        const noteId = req.params.id;
        const {isFavorite} = req.body

        const note = await notesModel.findOneAndUpdate(
            {_id : noteId, user : req.user},
            {isFavorite},
            {new:true}
        )

        if(!note){
            return res.json({success: false, message:"Note not found"})
        }

        res.json({
            success: true,
            message: isFavorite ? "Added to Favorite" : "Remove from favorites"
        })


    } catch (error) {
        res.json({success: false, message: error.message})
    }

}

export const togglePin = async(req, res) => {

    try {

        const note = await notesModel.findById(req.params.id)

        if(!note){
            return res.json({success: false, message: "Note not found"})
        }

        note.isPinned = !note.isPinned
        await note.save()

        res.json({success:true, note})
        
    } catch (error) {
        return res.json({success: false, message:error.message})
    }
    

}