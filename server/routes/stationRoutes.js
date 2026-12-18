const express = require('express');
const {
  getStations,
  createStation,
  updateStation,
  deleteStation,
} = require('../controllers/stationController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getStations);
router.post('/', protect, authorizeRoles('admin'), createStation);
router.put('/:id', protect, authorizeRoles('admin'), updateStation);
router.delete('/:id', protect, authorizeRoles('admin'), deleteStation);

module.exports = router;
