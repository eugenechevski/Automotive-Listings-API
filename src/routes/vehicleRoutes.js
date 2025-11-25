const express = require('express');
const {
  createVehicle,
  getVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
  uploadImages,
} = require('../controllers/vehicleController');
const { authenticate, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const {
  createVehicleSchema,
  updateVehicleSchema,
  queryVehicleSchema,
} = require('../validators/vehicleSchemas');
const { upload } = require('../middleware/upload');

const router = express.Router();

router.post(
  '/',
  authenticate,
  requireRole(['DEALER', 'ADMIN']),
  validate(createVehicleSchema),
  createVehicle
);

router.get('/', validate(queryVehicleSchema, 'query'), getVehicles);
router.get('/:id', getVehicleById);

router.patch('/:id', authenticate, validate(updateVehicleSchema), updateVehicle);
router.delete('/:id', authenticate, deleteVehicle);

router.post(
  '/:id/images',
  authenticate,
  requireRole(['DEALER', 'ADMIN']),
  upload.array('images', 5),
  uploadImages
);

module.exports = router;
