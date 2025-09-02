// backend/routes/notes.js
const express = require('express');
const router = express.Router();
const Note = require('../models/Note'); // Import the Note model

// --- GET a note by its hash (ID) ---
// GET /api/notes/:hash
router.get('/:hash', async (req, res) => {
    try {
        const note = await Note.findById(req.params.hash);
        if (!note) {
            // If no note is found, it's not an error, it just means it's a new note.
            // We send a 404 Not Found status.
            return res.status(404).json({ message: 'Note not found.' });
        }
        // If found, send back the encrypted content.
        res.json({ encryptedContent: note.encryptedContent });
    } catch (error) {
        console.error('Error fetching note:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// --- CREATE or UPDATE a note ---
// POST /api/notes
router.post('/', async (req, res) => {
    const { hash, encryptedContent } = req.body;

    // Basic validation
    if (!hash || !encryptedContent) {
        return res.status(400).json({ message: 'Hash and content are required.' });
    }

    try {
        // Find a note by its hash (_id) and update it.
        // The { upsert: true, new: true } options mean:
        // - upsert: true -> If no document is found, create a new one.
        // - new: true -> Return the new (or updated) document, not the old one.
        const updatedNote = await Note.findByIdAndUpdate(
            hash, 
            { encryptedContent }, 
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        res.status(200).json({ message: 'Note saved successfully!', note: updatedNote });
    } catch (error) {
        console.error('Error saving note:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;