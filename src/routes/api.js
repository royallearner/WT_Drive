const express = require('express');
const router = express.Router();
const apiController = require('../controllers/apiController');

router.get('/units', apiController.getAllUnits);
router.get('/units/:id/topics', apiController.getTopicsByUnit);
router.get('/topics/:id/questions', apiController.getQuestionsByTopic);
router.get('/all', apiController.getAllData);
router.post('/run-code', apiController.runCode);


module.exports = router;
