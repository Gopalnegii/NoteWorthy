const mongoose = require('mongoose');
const Note = require('../models/Note');

/**
 * POST /api/notes
 */
const createNote = async (req, res, next) => {
  try {
    const { title, content } = req.body;

    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({ message: 'Title and content are required.' });
    }

    const note = await Note.create({
      userId: req.user.id,
      title: title.trim(),
      content,
    });

    return res.status(201).json({ note });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/notes
 */
const getNotes = async (req, res, next) => {
  try {
    const notes = await Note.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.status(200).json({ notes });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/notes/:id
 */
const updateNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid note ID.' });
    }

    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({ message: 'Title and content are required.' });
    }

    const note = await Note.findOneAndUpdate(
      { _id: id, userId: req.user.id },
      { title: title.trim(), content },
      { new: true, runValidators: true }
    );

    if (!note) {
      return res.status(404).json({ message: 'Note not found.' });
    }

    return res.status(200).json({ note });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/notes/:id
 */
const deleteNote = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid note ID.' });
    }

    const note = await Note.findOneAndDelete({ _id: id, userId: req.user.id });

    if (!note) {
      return res.status(404).json({ message: 'Note not found.' });
    }

    return res.status(200).json({ message: 'Note deleted successfully.' });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createNote,
  getNotes,
  updateNote,
  deleteNote,
};
