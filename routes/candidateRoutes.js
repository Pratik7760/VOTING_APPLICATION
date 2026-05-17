const express = require('express');
const router = express.Router();

const User = require('../models/user');
const Candidate = require('../models/candidate');
const { jwtAuthMiddleware } = require('../jwt');

const checkAdminRole = async(userId) => {
    try {
        const user = await User.findById(userId);
        return user && user.role === 'admin';
    } catch (err) {
        return false;
    }
};

// ================= CREATE CANDIDATE (ADMIN ONLY) =================
router.post('/create', jwtAuthMiddleware, async(req, res) => {
    try {
        if (!(await checkAdminRole(req.user.id))) {
            return res.status(403).json({
                error: 'Access denied. Only admins can create candidates.'
            });
        }

        const candidateData = req.body;
        const candidate = new Candidate(candidateData);
        const response = await candidate.save();

        res.status(201).json({
            message: 'Candidate created successfully',
            candidate: response
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
});

// ================= LIST ALL CANDIDATES =================
router.get('/', async(req, res) => {
    try {
        const candidates = await Candidate.find();
        res.status(200).json({ candidates });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
});

// ================= GET CANDIDATE BY ID =================
router.get('/:id', async(req, res) => {
    try {
        const candidate = await Candidate.findById(req.params.id);
        if (!candidate) {
            return res.status(404).json({
                error: 'Candidate not found'
            });
        }
        res.status(200).json({ candidate });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
});

// ================= VOTE FOR CANDIDATE =================
router.post('/:id/vote', jwtAuthMiddleware, async(req, res) => {
    try {
        const userId = req.user.id;
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                error: 'User not found'
            });
        }

        if (user.isVoted) {
            return res.status(400).json({
                error: 'User has already voted'
            });
        }

        const candidate = await Candidate.findById(req.params.id);
        if (!candidate) {
            return res.status(404).json({
                error: 'Candidate not found'
            });
        }

        candidate.votes.push({ user: user._id });
        candidate.voteCount += 1;
        await candidate.save();

        user.isVoted = true;
        await user.save();

        res.status(200).json({
            message: 'Vote recorded successfully',
            candidate
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
});

// ================= VOTE RESULTS =================
router.get('/results', async(req, res) => {
    try {
        const results = await Candidate.find()
            .select('name party voteCount')
            .sort({ voteCount: -1 });

        res.status(200).json({ results });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// ================= UPDATE CANDIDATE (ADMIN ONLY) =================
router.put('/:id', jwtAuthMiddleware, async(req, res) => {
    try {
        const userId = req.user.id;
        // admin check
        const user = await User.findById(userId);
        if (!user || user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied. Admins only.' });
        }

        const { name, party, age } = req.body;
        if (!name || !party || typeof age === 'undefined') {
            return res.status(400).json({ error: 'name, party and age are required' });
        }

        const candidate = await Candidate.findById(req.params.id);
        if (!candidate) return res.status(404).json({ error: 'Candidate not found' });

        candidate.name = name;
        candidate.party = party;
        candidate.age = age;

        await candidate.save();

        res.status(200).json({ message: 'Candidate updated', candidate });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// ================= DELETE CANDIDATE (ADMIN ONLY) =================
router.delete('/:id', jwtAuthMiddleware, async(req, res) => {
    try {
        const userId = req.user.id;
        const user = await User.findById(userId);
        if (!user || user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied. Admins only.' });
        }

        const candidate = await Candidate.findByIdAndDelete(req.params.id);
        if (!candidate) return res.status(404).json({ error: 'Candidate not found' });

        res.status(200).json({ message: 'Candidate deleted' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

module.exports = router;