// backend/models/Note.js
const mongoose = require('mongoose');

const NoteSchema = new mongoose.Schema({
    // We will use the SHA-256 hash of the secret code as the document's ID.
    // Mongoose automatically uses the `_id` field as the primary key.
    _id: {
        type: String,
        required: true,
    },
    // This will store the AES-encrypted note content.
    encryptedContent: {
        type: String,
        required: true,
    },
}, {
    // Automatically add `createdAt` and `updatedAt` timestamps
    timestamps: true, 
});

// Create and export the model
module.exports = mongoose.model('Note', NoteSchema);