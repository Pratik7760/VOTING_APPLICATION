const express = require('express');
const router = express.Router();

const User = require('../models/user');

const { jwtAuthMiddleware, generateToken } = require('../jwt');



// ================= SIGNUP ROUTE =================
router.post('/signup', async(req, res) => {

    try {

        const data = req.body;

        // make the very first registered user an admin
        const userCount = await User.countDocuments();
        data.role = userCount === 0 ? 'admin' : (data.role || 'voter');

        // Create new user
        const newUser = new User(data);

        // Save user
        const response = await newUser.save();

        console.log('Data saved successfully');

        // Create JWT payload
        const payload = {
            id: response.id
        };

        // Generate token
        const token = generateToken(payload);

        console.log('Generated Token:', token);

        // Send response
        res.status(200).json({
            message: userCount === 0 ? 'Admin user registered successfully' : 'User registered successfully',
            response: response,
            token: token
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
});




// ================= LOGIN ROUTE =================
router.post('/login', async(req, res) => {

    try {

        const { aadharCardNumber, password } = req.body;

        // Check input fields
        if (!aadharCardNumber || !password) {

            return res.status(400).json({
                error: 'Aadhar Card Number and Password are required'
            });
        }

        // Find user
        const user = await User.findOne({
            aadharCardNumber: aadharCardNumber
        });

        // Check user existence and password
        if (!user || !(await user.comparePassword(password))) {

            return res.status(401).json({
                error: 'Invalid Aadhar Card Number or Password'
            });
        }

        // Create JWT payload
        const payload = {
            id: user.id
        };

        // Generate token
        const token = generateToken(payload);

        console.log("Login successful");

        // Send token
        res.status(200).json({
            message: 'Login successful',
            token: token
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
});




// ================= PROFILE ROUTE =================
router.get('/profile', jwtAuthMiddleware, async(req, res) => {

    try {

        // Get user data from token
        const userData = req.user;

        console.log("User Data:", userData);

        const userId = userData.id;

        // Find user
        const user = await User.findById(userId);

        // Check user
        if (!user) {

            return res.status(404).json({
                error: 'User not found'
            });
        }

        // Send user data
        res.status(200).json({
            user: user
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
});
// ================= UPDATE PROFILE ROUTE =================// ================= UPDATE PASSWORD ROUTE =================
router.put('/profile/password', jwtAuthMiddleware, async(req, res) => {

    try {

        // Get user ID from token
        const userId = req.user.id;

        // Get passwords from body
        const { currentPassword, newPassword } = req.body;

        // Find user
        const user = await User.findById(userId);

        // Check user
        if (!user) {

            return res.status(404).json({
                error: 'User not found'
            });
        }

        // Check current password
        if (!(await user.comparePassword(currentPassword))) {

            return res.status(401).json({
                error: 'Current password is incorrect'
            });
        }

        // Update password
        user.password = newPassword;

        // Save new password
        await user.save();

        console.log('Password updated');

        // Send response
        res.status(200).json({
            message: 'Password updated successfully'
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
});



// ================= EXPORT ROUTER =================
module.exports = router;