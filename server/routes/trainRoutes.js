const express = require('express');
const {
  getTrains,
  searchTrains,
  getLocalTrains,
  getTrainById,
  getLiveTrainStatus,
  createTrain,
  updateTrain,
  deleteTrain,
} = require('../controllers/trainController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getTrains);
router.get('/local', getLocalTrains);
router.get('/live/:trainNumber', getLiveTrainStatus);
router.post('/search', searchTrains);
router.get('/:id', getTrainById);

router.post('/', protect, authorizeRoles('admin'), createTrain);
router.put('/:id', protect, authorizeRoles('admin'), updateTrain);
router.delete('/:id', protect, authorizeRoles('admin'), deleteTrain);

module.exports = router;
