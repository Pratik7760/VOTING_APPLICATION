const express = require('express');
const app = express();
require('dotenv').config();
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const { connectMongo, connection } = require('./db');
const PORT = process.env.PORT || 3000;
const { jwtAuthMiddleware } = require('./jwt');

app.use(bodyParser.json());

// Import the router files
const userRoutes = require('./routes/userRoute');
const candidateRoutes = require('./routes/candidateRoutes');

// Return 503 if MongoDB is not connected yet
app.use((req, res, next) => {
    if (connection.readyState !== 1) {
        return res.status(503).json({
            error: 'Database not connected. Please start MongoDB and retry.',
        });
    }
    next();
});

// Use the routes
app.use('/user', userRoutes);
app.use('/candidate', candidateRoutes);


function startServer() {
    app.listen(PORT, () => {
        console.log(`Server listening on port ${PORT}`);
        if (connection.readyState !== 1) {
            console.warn('Warning: MongoDB is not connected. Some routes may not work until the database becomes available.');
        }
    });
}

connectMongo()
    .then(startServer)
    .catch((err) => {
        console.warn('Failed to connect to MongoDB at startup. Starting server anyway.');
        startServer();
    });