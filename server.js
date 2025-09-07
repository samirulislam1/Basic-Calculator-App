const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files from the public directory
app.use(express.static(path.join(__dirname )));

// Route for the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname,  'index.html'));
});

// Start the server
app.listen(PORT, () => {
    console.log(`🚀 Calculator app is running on http://localhost:${PORT}`);
    console.log(`📁 Serving files from the public directory`);
    console.log(`⏹️  Press Ctrl+C to stop the server`);
});