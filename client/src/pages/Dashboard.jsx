import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  getNotes,
  createNote,
  deleteNote,
  updateNote,
} from "../services/noteService";
import NoteCard from "../components/Notecard";
import { toggleFavorite } from "../services/noteService";

const Dashboard = () => {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [searchText, setSearchText] = useState("");
  const [filteredNotes, setFilteredNotes] = useState([]);
  const [searchActive, setSearchActive] = useState(false);
  const [category, setCategory] = useState("General");
  const [filterCategory, setFilterCategory] = useState("All");

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const data = await getNotes();
      setNotes(data.notes);
    } catch (error) {
      setError("Failed to load notes");
    }
  };

  const handleInputChange = (e) => {
    setSearchText(e.target.value.toLowerCase());
    setSearchActive(false);
  };

  const handleSearch = () => {
    const filtered = notes.filter((note) =>
      note.title.toLowerCase().includes(searchText)
    );
    setFilteredNotes(filtered);
    setSearchActive(true);
  };

  const handleFavoriteToggle = async (id, currentState) => {
    try {
      await toggleFavorite(id, !currentState);

      // ⭐ OPTIMISTIC UI UPDATE
      setNotes((prev) =>
        prev.map((n) =>
          n._id === id ? { ...n, isFavorite: !currentState } : n
        )
      );
    } catch (error) {
      console.log("Favorite Toggle Error:", error);
    }
  };

  const togglePin = async (id) => {
    try {
      const { data } = await axios.patch(
        `http://localhost:5000/api/note/pin/${id}`,
        {},
        { withCredentials: true }
      );

      if (data.success) {
        setNotes((prev) => {
          const updated = prev.map((n) =>
            n._id === id ? { ...n, isPinned: !n.isPinned } : n
          );

          // FINAL SORT LOGIC
          return updated.sort((a, b) => {
            if (b.isPinned !== a.isPinned) {
              return b.isPinned - a.isPinned;
            }
            return new Date(b.createdAt) - new Date(a.createdAt);
          });
        });
      }
    } catch (error) {
      console.log("Pin toggle error:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        const updatedNote = await updateNote(editingId, {
          title,
          content,
          category,
        });
        setNotes(
          notes.map((note) => (note._id === editingId ? updatedNote : note))
        );
        setEditingId(null);
      } else {
        const newNote = await createNote({ title, content, category });
        setNotes([...notes, newNote]);
      }

      setTitle("");
      setContent("");
      setCategory("General");
      setError("");
    } catch (error) {
      setError("Operation Failed");
    }
  };

  const handleEdit = (note) => {
    setTitle(note.title);
    setContent(note.content);
    setCategory(note.category);
    setEditingId(note._id);
  };

  const handleDelete = async (id) => {
    try {
      await deleteNote(id);
      setNotes(notes.filter((note) => note._id !== id));
    } catch (error) {
      setError("Delete Failed");
    }
  };

  const handleCancel = () => {
    setTitle("");
    setContent("");
    setEditingId(null);
    setCategory("General");
    setError("");
  };

  const categoryFilteredNotes = (searchActive ? filteredNotes : notes).filter(
    (note) => filterCategory === "All" || note.category === filterCategory
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Left Title Section */}
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
              My Notes
            </h1>
            <p className="text-gray-600">
              Create and manage your personal notes
            </p>
          </div>

          {/* Right Search Section */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Search notes..."
              className="px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-900/10 transition-all"
              onChange={handleInputChange}
            />

            <button
              onClick={handleSearch}
              className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-lg transition"
            >
              Search
            </button>
            <select
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-4 py-2 border rounded-lg"
            >
              <option value="All">All</option>
              <option value="General">General</option>
              <option value="Work">Work</option>
              <option value="Personal">Personal</option>
              <option value="Urgent">Urgent</option>
              <option value="Study">Study</option>
            </select>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-3">
            <svg
              className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
            <p className="text-red-700 text-sm font-medium">{error}</p>
          </div>
        )}

        {/* Note Form */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 mb-8 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-900 rounded-lg flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900">
                {editingId ? "Edit Note" : "Create New Note"}
              </h2>
            </div>
            {editingId && (
              <button
                onClick={handleCancel}
                className="text-sm text-gray-600 hover:text-gray-900 font-medium transition-colors duration-200"
              >
                Cancel
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Title Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title
              </label>
              <input
                type="text"
                placeholder="Enter note title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 transition-all duration-200"
                required
              />
            </div>

            {/*Category Area */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none"
              >
                <option value="General">General</option>
                <option value="Work">Work</option>
                <option value="Personal">Personal</option>
                <option value="Urgent">Urgent</option>
                <option value="Study">Study</option>
              </select>
            </div>

            {/* Content Textarea */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Content
              </label>
              <textarea
                placeholder="Write your note content here..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 transition-all duration-200 resize-none"
                rows="5"
                required
              />
            </div>

            {/* Submit Button */}
            <div className="flex items-center space-x-3">
              <button
                type="submit"
                className="flex-1 sm:flex-none bg-gray-900 hover:bg-gray-800 text-white font-semibold px-6 py-3 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-[1.01] active:scale-[0.99]"
              >
                {editingId ? (
                  <span className="flex items-center justify-center space-x-2">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    <span>Update Note</span>
                  </span>
                ) : (
                  <span className="flex items-center justify-center space-x-2">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 4v16m8-8H4"
                      />
                    </svg>
                    <span>Create Note</span>
                  </span>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Notes Grid */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              All Notes{" "}
              {notes.length > 0 && (
                <span className="text-gray-500 text-base font-normal">
                  ({notes.length})
                </span>
              )}
            </h2>
          </div>

          {notes.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-gray-100">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No notes yet
              </h3>
              <p className="text-gray-500 text-sm">
                Create your first note to get started!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {categoryFilteredNotes.map((note) => (
                <NoteCard
                  key={note._id}
                  note={note}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onFavoriteToggle={handleFavoriteToggle}
                  onPinToggle={togglePin}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
