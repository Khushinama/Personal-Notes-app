import React, { useEffect, useState } from "react";
import { getNotes, deleteNote, updateNote } from "../services/noteService";
import NoteCard from "../components/Notecard";

const Favorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchFavoriteNotes();
  }, []);

  const fetchFavoriteNotes = async () => {
    try {
      const data = await getNotes();

      const favNotes = data.notes.filter((n) => n.isFavorite === true);

      setFavorites(favNotes);
    } catch (error) {
      setError("Failed to load favorites");
    }
  };

  // ---------------- Edit Favorite Note ----------------
  const handleEdit = async (note) => {
    const newTitle = prompt("Update Title:", note.title);
    if (!newTitle) return;

    try {
      await updateNote(note._id, { title: newTitle, content: note.content });
      fetchFavoriteNotes();
    } catch (err) {
      console.log(err);
    }
  };

  // ---------------- Delete Favorite Note ----------------
  const handleDelete = async (id) => {
    try {
      await deleteNote(id);
      setFavorites((prev) => prev.filter((n) => n._id !== id));
    } catch (err) {
      setError("Delete failed");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8 max-w-7xl">
        {/* ----------- HEADER ----------- */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            ⭐ Favorite Notes
          </h1>
          <p className="text-gray-600">Notes you marked as favorite</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {/* ------------ NOTES GRID ------------ */}
        {favorites.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-10 text-center">
            <h2 className="text-xl font-semibold text-gray-700 mb-2">
              No Favorites Yet ❤️
            </h2>
            <p className="text-gray-500">
              Tap the ⭐ icon in your dashboard to save notes here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {favorites.map((note) => (
              <NoteCard
                key={note._id}
                note={note}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
