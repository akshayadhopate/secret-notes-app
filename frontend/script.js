// frontend/script.js

document.addEventListener('DOMContentLoaded', () => {
    // UI Elements

    // frontend/script.js (add this inside the DOMContentLoaded listener)

    let feedbackTimer; // This will hold our timeout

    /**
     * Displays a feedback message to the user and clears it after a delay.
     * @param {string} message The message to display.
     * @param {string} type The type of message ('success' or 'error').
     */
    function showFeedback(message, type = 'success') {
        // Clear any existing timer
        clearTimeout(feedbackTimer);

        feedbackContainer.textContent = message;
        // Set the class for styling (e.g., success or error)
        feedbackContainer.className = `visible ${type}`;

        // Set a timer to hide the message after 3 seconds
        feedbackTimer = setTimeout(() => {
            feedbackContainer.className = ''; // Remove all classes to hide it
        }, 3000);
    }

    const secretCodeInput = document.getElementById('secretCodeInput');
    const noteContent = document.getElementById('noteContent');
    const saveButton = document.getElementById('saveButton');
    const fetchButton = document.getElementById('fetchButton');
    const feedbackContainer = document.getElementById('feedbackContainer');

    // frontend/script.js

// This code now points to the deployed backend when not running locally.
const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:5000/api/notes'
    : 'https://secret-notes-app.onrender.com'; // <-- PASTE YOUR RENDER URL HERE

    // =============================================
    //           CRYPTO HELPER FUNCTIONS
    // =============================================

    /**
     * Hashes the secret code using SHA-256.
     * This hash is used as the note's unique ID.
     * @param {string} secretCode The user's secret code.
     * @returns {string} The resulting SHA-256 hash.
     */
    function hashSecretCode(secretCode) {
        return CryptoJS.SHA256(secretCode).toString();
    }

    /**
     * Encrypts text using AES with the secret code.
     * @param {string} text The note content to encrypt.
     * @param {string} secretCode The user's secret code (the key).
     * @returns {string} The encrypted ciphertext.
     */
    function encryptNote(text, secretCode) {
        return CryptoJS.AES.encrypt(text, secretCode).toString();
    }

    /**
     * Decrypts ciphertext using AES with the secret code.
     * @param {string} ciphertext The encrypted note content.
     * @param {string} secretCode The user's secret code (the key).
     * @returns {string} The original decrypted text.
     */
    function decryptNote(ciphertext, secretCode) {
        const bytes = CryptoJS.AES.decrypt(ciphertext, secretCode);
        return bytes.toString(CryptoJS.enc.Utf8);
    }

    // We will add event listeners here in Step 4...

    // frontend/script.js (add this to the end of the file)

    // =============================================
    //           EVENT LISTENERS & API CALLS
    // =============================================

    // --- Save Note Button ---
    // frontend/script.js (REPLACE the old event listeners with these)

    // --- Save Note Button ---
    saveButton.addEventListener('click', async () => {
        const code = secretCodeInput.value;
        const content = noteContent.value;

        if (!code || !content) {
            showFeedback('Please provide a secret code and note content.', 'error');
            return;
        }

        // --- UX Improvement: Set loading state ---
        saveButton.disabled = true;
        fetchButton.disabled = true;
        saveButton.textContent = 'Saving...';

        try {
            const hash = hashSecretCode(code);
            const encryptedContent = encryptNote(content, code);

            const response = await fetch(`${API_BASE_URL}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ hash, encryptedContent }),
            });

            if (!response.ok) throw new Error('Failed to save note.');

            showFeedback('Note saved successfully!', 'success');
        } catch (error) {
            showFeedback('Error: Could not save note.', 'error');
            console.error(error);
        } finally {
            // --- UX Improvement: Restore UI state ---
            saveButton.disabled = false;
            fetchButton.disabled = false;
            saveButton.textContent = 'Save Note';
        }
    });

    // --- Fetch Note Button ---
    fetchButton.addEventListener('click', async () => {
        const code = secretCodeInput.value;

        if (!code) {
            showFeedback('Please provide a secret code to load a note.', 'error');
            return;
        }

        // --- UX Improvement: Set loading state ---
        saveButton.disabled = true;
        fetchButton.disabled = true;
        fetchButton.textContent = 'Loading...';
        noteContent.value = ''; // Clear the text area

        try {
            const hash = hashSecretCode(code);
            const response = await fetch(`${API_BASE_URL}/${hash}`);

            if (response.status === 404) {
                showFeedback('No note found for this secret code. Create one!', 'success');
                return; // Important: return here so the finally block can execute
            }

            if (!response.ok) throw new Error('Failed to fetch note.');

            const result = await response.json();
            const decryptedContent = decryptNote(result.encryptedContent, code);

            noteContent.value = decryptedContent;
            showFeedback('Note loaded successfully!', 'success');
        } catch (error) {
            showFeedback('Error: Could not load note.', 'error');
            console.error(error);
        } finally {
            // --- UX Improvement: Restore UI state ---
            saveButton.disabled = false;
            fetchButton.disabled = false;
            fetchButton.textContent = 'Load Note';
        }
    });

    // frontend/script.js (add this to the end of the file)

    let debounceTimer;

    noteContent.addEventListener('input', () => {
        // Clear the previous timer on every keystroke
        clearTimeout(debounceTimer);

        const code = secretCodeInput.value;
        // Only attempt to autosave if a secret code has been entered
        if (!code) {
            return;
        }

        // Set a new timer
        debounceTimer = setTimeout(() => {
            // Use the existing save logic, but with more subtle feedback
            console.log("Autosaving...");
            showFeedback('Autosaving...', 'success');

            // We can simply click the save button programmatically
            // This reuses all our existing logic and UI states!
            saveButton.click();

        }, 2000); // Autosave after 2 seconds of inactivity
    });


});