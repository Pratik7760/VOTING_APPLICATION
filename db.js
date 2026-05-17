const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI =
    process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/voting_app';

mongoose.set('strictQuery', false);

mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('MongoDB disconnected');
});

mongoose.connection.on('reconnected', () => {
    console.log('MongoDB reconnected');
});

async function connectMongo() {
    try {
        await mongoose.connect(MONGODB_URI, {
            serverSelectionTimeoutMS: 5000,
        });
        console.log('Connected to MongoDB server:', MONGODB_URI);
    } catch (err) {
        console.error('MongoDB connection error:', err);
        console.error('Make sure your MongoDB server is running and accessible at the configured URI.');
        throw err;
    }
}

module.exports = {
    connectMongo,
    connection: mongoose.connection,
};