// services/notesService.js
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/note'; // ✅ change this if backend runs on 4000

export const getNotes = async () => {
  const res = await axios.get(API_URL, { withCredentials: true });
  return res.data;
};

export const createNote = async (note) => {
  const res = await axios.post(API_URL, note, { withCredentials: true });
  return res.data;
};

export const updateNote = async (id, note) => {
  const res = await axios.put(`${API_URL}/${id}`, note, { withCredentials: true });
  return res.data;
};

export const deleteNote = async (id) => {
  await axios.delete(`${API_URL}/${id}`, { withCredentials: true });
};


export const toggleFavorite = async (id, isFavorite) => {
  const res = await axios.patch(
    `${API_URL}/${id}/favorite`,
    { isFavorite },
    { withCredentials: true }
  );
  return res.data;
};