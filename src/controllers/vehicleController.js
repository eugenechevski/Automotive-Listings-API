const Vehicle = require('../models/Vehicle');
const { saveFiles } = require('../services/storageService');

const createVehicle = async (req, res, next) => {
  try {
    const { title, make, model, year, price, mileage, images = [], isPublished } = req.body;

    const vehicle = await Vehicle.create({
      title,
      make,
      model,
      year,
      price,
      mileage,
      images,
      isPublished: typeof isPublished === 'boolean' ? isPublished : true,
      dealer: req.user.userId,
    });

    return res.status(201).json({ vehicle });
  } catch (err) {
    return next(err);
  }
};

const buildQuery = (queryParams) => {
  const { make, model, min_price, max_price } = queryParams;
  const query = {};

  if (make) query.make = new RegExp(`^${make}$`, 'i');
  if (model) query.model = new RegExp(`^${model}$`, 'i');

  const price = {};
  if (typeof min_price === 'number') price.$gte = min_price;
  if (typeof max_price === 'number') price.$lte = max_price;
  if (Object.keys(price).length > 0) query.price = price;

  return query;
};

const getVehicles = async (req, res, next) => {
  try {
    const page = req.query.page && req.query.page > 0 ? req.query.page : 1;
    const limit = req.query.limit && req.query.limit > 0 ? req.query.limit : 10;
    const sort = req.query.sort || '-createdAt';
    const query = buildQuery(req.query);

    const [vehicles, total] = await Promise.all([
      Vehicle.find(query)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('dealer', 'name email role'),
      Vehicle.countDocuments(query),
    ]);

    return res.json({
      data: vehicles,
      meta: {
        total,
        page,
        limit,
      },
    });
  } catch (err) {
    return next(err);
  }
};

const getVehicleById = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).populate('dealer', 'name email role');

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    return res.json({ vehicle });
  } catch (err) {
    return next(err);
  }
};

const assertOwnership = (vehicle, user) => {
  const isAdmin = user.role === 'ADMIN';
  const isOwner = vehicle.dealer.toString() === user.userId;
  return isAdmin || isOwner;
};

const updateVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    if (!assertOwnership(vehicle, req.user)) {
      return res.status(403).json({ message: 'You cannot update this listing' });
    }

    const allowedFields = ['title', 'make', 'model', 'year', 'price', 'mileage', 'images', 'isPublished'];
    allowedFields.forEach((field) => {
      if (field in req.body) {
        vehicle[field] = req.body[field];
      }
    });

    await vehicle.save();

    return res.json({ vehicle });
  } catch (err) {
    return next(err);
  }
};

const deleteVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    if (!assertOwnership(vehicle, req.user)) {
      return res.status(403).json({ message: 'You cannot delete this listing' });
    }

    await vehicle.deleteOne();

    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
};

const uploadImages = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    if (!assertOwnership(vehicle, req.user)) {
      return res.status(403).json({ message: 'You cannot add images to this listing' });
    }

    const imageUrls = saveFiles(req.files || []);
    vehicle.images.push(...imageUrls);
    await vehicle.save();

    return res.status(200).json({ vehicle, imagesAdded: imageUrls });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  createVehicle,
  getVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
  uploadImages,
};
