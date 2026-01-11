const express = require('express');
const { queryRAG } = require('../controllers/queryController');

const router = express.Router();

router.post('/query', queryRAG);

module.exports = router;
