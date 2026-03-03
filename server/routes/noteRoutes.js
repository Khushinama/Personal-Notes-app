import express from 'express'
import protect from '../middleware/authMiddleware.js'
import { createNote, deleteNote, getNotes, toggleFavorite, togglePin, updateNote } from '../controller/notesController.js'

const noteRouter = express.Router()

noteRouter.get('/', protect, getNotes)
noteRouter.post('/', protect, createNote)
noteRouter.put('/:id', protect, updateNote)
noteRouter.delete('/:id', protect, deleteNote)
noteRouter.patch("/:id/favorite",protect, toggleFavorite);
noteRouter.patch("/pin/:id",protect, togglePin);


export default noteRouter;