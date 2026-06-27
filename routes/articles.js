const express = require('express');

const Router = express.Router();

Router.post('/', (req, res, next) => {
    res.status(200).json({ message: "POST /api/articles" });
});
Router.get('/', (req, res, next) => {
    res.status(200).json({ message: "GET /api/articles" });
});
Router.get('/:id', (req, res, next) => {
    res.status(200).json({ message: "GET /api/articles/:id" });
});
Router.put('/:id', (req, res, next) => {
    res.status(200).json({ message: "PUT /api/articles/:id" });
});
Router.post('/:id/status', (req, res, next) => {
    res.status(200).json({ message: "PATCH /api/articles/:id/status" });
});

module.exports = Router;