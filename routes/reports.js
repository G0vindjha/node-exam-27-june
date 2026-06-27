const express = require('express');
const Router = express.Router();

Router.get('/dashboard', (req, res, next) => {
    res.status(200).json({ message: "GET /api/reports/dashboard" });
});
Router.get('/agent-workload', (req, res, next) => {
    res.status(200).json({ message: "GET /api/reports/agent-workload" });
});
Router.get('/my-tickets', (req, res, next) => {
    res.status(200).json({ message: "GET /api/reports/my-tickets" });
});

module.exports = Router;