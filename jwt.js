const jwt = require('jsonwebtoken');


// ================= JWT AUTH MIDDLEWARE =================
const jwtAuthMiddleware = (req, res, next) => {

    // Get authorization header
    const authorizationHeader = req.headers.authorization;

    // Check authorization header
    if (!authorizationHeader) {

        return res.status(401).json({
            error: 'Token Not Found'
        });
    }

    // Extract token
    const token = authorizationHeader.split(' ')[1];

    // Check token
    if (!token) {

        return res.status(401).json({
            error: 'Unauthorized'
        });
    }

    try {

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Store decoded data in request
        req.user = decoded;

        // Move to next middleware
        next();

    } catch (err) {

        console.log(err);

        res.status(401).json({
            error: 'Invalid Token'
        });
    }
};



// ================= GENERATE TOKEN =================
const generateToken = (userData) => {

    return jwt.sign(
        userData,
        process.env.JWT_SECRET, {
            expiresIn: '30d'
        }
    );
};



// ================= EXPORT =================
module.exports = {
    jwtAuthMiddleware,
    generateToken
};