import mongoose from 'mongoose';
import Car from '../models/Car.js';
import cache from '../services/cacheService.js';
import { deleteImageByPublicId } from '../services/imageService.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { validateCarPayload } from '../utils/validators.js';

function buildCarFilterQuery(queryParams, isAuthenticated) {
  const filter = {};

  // Public visitors can only view available vehicles
  if (!isAuthenticated) {
    filter.status = 'available';
  } else if (queryParams.status && queryParams.status !== 'all') {
    filter.status = queryParams.status;
  }

  if (queryParams.brand) {
    filter.brand = new RegExp(`^${escapeRegex(String(queryParams.brand).trim())}$`, 'i');
  }

  if (queryParams.fuelType) {
    filter.fuelType = queryParams.fuelType;
  }

  if (queryParams.transmission) {
    filter.transmission = queryParams.transmission;
  }

  if (queryParams.rtoCode) {
    filter.rtoCode = new RegExp(`^${escapeRegex(String(queryParams.rtoCode).trim())}$`, 'i');
  }

  if (queryParams.rtoTransferStatus) {
    filter.rtoTransferStatus = queryParams.rtoTransferStatus;
  }

  if (queryParams.bodyType) {
    filter.bodyType = queryParams.bodyType;
  }

  if (queryParams.featured === 'true') {
    filter.isFeatured = true;
  }

  if (queryParams.priceNegotiable === 'true') {
    filter.priceNegotiable = true;
  } else if (queryParams.priceNegotiable === 'false') {
    filter.priceNegotiable = false;
  }

  if (queryParams.year) {
    const yr = Number(queryParams.year);
    if (!Number.isNaN(yr)) filter.manufacturingYear = { $gte: yr };
  }

  if (queryParams.minPrice || queryParams.maxPrice) {
    filter.price = {};
    if (queryParams.minPrice && !Number.isNaN(Number(queryParams.minPrice))) {
      filter.price.$gte = Number(queryParams.minPrice);
    }
    if (queryParams.maxPrice && !Number.isNaN(Number(queryParams.maxPrice))) {
      filter.price.$lte = Number(queryParams.maxPrice);
    }
    if (Object.keys(filter.price).length === 0) delete filter.price;
  }

  if (queryParams.search && String(queryParams.search).trim()) {
    const regex = new RegExp(escapeRegex(String(queryParams.search).trim()), 'i');
    filter.$or = [
      { brand: regex },
      { model: regex },
      { variant: regex },
      { rtoCode: regex },
      { rtoCity: regex },
      { rtoState: regex },
    ];
  }

  return filter;
}

function getSortOption(sortParam) {
  switch (sortParam) {
    case 'price_asc':
      return { price: 1, createdAt: -1 };
    case 'price_desc':
      return { price: -1, createdAt: -1 };
    case 'km_asc':
      return { kilometersDriven: 1, createdAt: -1 };
    case 'newest':
    default:
      return { createdAt: -1 };
  }
}

async function getFilterFacets(isAuthenticated) {
  const facetKey = `cars:facets:${isAuthenticated ? 'auth' : 'public'}`;
  const cached = cache.get(facetKey);
  if (cached) return cached;

  const baseFilter = isAuthenticated ? {} : { status: 'available' };
  const [brands, years, rtoCodes] = await Promise.all([
    Car.distinct('brand', baseFilter),
    Car.distinct('manufacturingYear', baseFilter),
    Car.distinct('rtoCode', baseFilter),
  ]);

  const facets = {
    brands: brands.filter(Boolean).sort(),
    years: years.filter(Boolean).sort((a, b) => b - a),
    fuelTypes: ['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid'],
    transmissions: ['Manual', 'Automatic'],
    rtoCodes: rtoCodes.filter(Boolean).sort(),
  };

  cache.set(facetKey, facets, 120000);
  return facets;
}

function invalidateCarCaches() {
  cache.invalidateByPrefix('cars:');
  cache.invalidate('sitemap');
}

export async function getCars(req, res, next) {
  try {
    const isAuthenticated = Boolean(req.user);
    const canSeePrivateReg = req.user && ['owner', 'manager'].includes(req.user.role);

    // Cache public catalog queries cleanly for 30s
    const publicCacheKey = !isAuthenticated ? `cars:list:${JSON.stringify(req.query)}` : null;
    if (publicCacheKey) {
      const cachedPayload = cache.get(publicCacheKey);
      if (cachedPayload) {
        return res.status(200).json(cachedPayload);
      }
    }

    const filter = buildCarFilterQuery(req.query, isAuthenticated);
    const sort = getSortOption(req.query.sort);
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 25));
    const skip = (page - 1) * limit;

    let query = Car.find(filter).select('-__v').sort(sort).skip(skip).limit(limit);
    if (canSeePrivateReg) {
      query = query.select('+registrationNumber');
    }

    const [cars, total, filters] = await Promise.all([
      query.lean(),
      Car.countDocuments(filter),
      getFilterFacets(isAuthenticated),
    ]);

    const responsePayload = {
      success: true,
      cars,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      filters,
    };

    if (publicCacheKey) {
      cache.set(publicCacheKey, responsePayload, 30000);
    }

    res.status(200).json(responsePayload);
  } catch (error) {
    next(error);
  }
}

export async function getCarById(req, res, next) {
  try {
    const canSeePrivateReg = req.user && ['owner', 'manager'].includes(req.user.role);
    const identifier = String(req.params.id || '').trim();
    const lookup = mongoose.isValidObjectId(identifier)
      ? { _id: identifier }
      : { slug: identifier.toLowerCase() };

    let query = Car.findOne(lookup).select('-__v');
    if (canSeePrivateReg) {
      query = query.select('+registrationNumber');
    }
    const car = await query.lean();

    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found.' });
    }

    res.status(200).json({ success: true, car });
  } catch (error) {
    next(error);
  }
}

function normalizeCarBody(body) {
  const payload = { ...body };
  if (typeof payload.features === 'string') {
    payload.features = payload.features
      .split(',')
      .map((f) => f.trim())
      .filter(Boolean);
  }
  if (payload.originalPrice === '' || payload.originalPrice === null) {
    payload.originalPrice = null;
  }
  if (payload.rtoChargesEstimate === '' || payload.rtoChargesEstimate === null) {
    payload.rtoChargesEstimate = 0;
  }
  return payload;
}

export async function createCar(req, res, next) {
  try {
    const errors = validateCarPayload(req.body, false);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0], errors });
    }

    const payload = normalizeCarBody(req.body);
    const car = await Car.create({
      ...payload,
      createdBy: req.user._id,
      updatedBy: req.user._id,
    });

    invalidateCarCaches();

    res.status(201).json({
      success: true,
      message: 'Car added to inventory.',
      car,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateCar(req, res, next) {
  try {
    const errors = validateCarPayload(req.body, true);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0], errors });
    }

    const existing = await Car.findById(req.params.id).select('+registrationNumber');
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Car not found.' });
    }

    const previousImages = [...(existing.images || [])];
    const payload = normalizeCarBody(req.body);
    delete payload._id;
    delete payload.createdBy;

    Object.assign(existing, payload, { updatedBy: req.user._id });
    await existing.save();

    // Clean up replaced/removed images only AFTER DB update succeeds so failed saves never lose images
    if (Array.isArray(payload.images)) {
      const nextIds = new Set(payload.images.map((img) => img.publicId));
      const removed = previousImages.filter((img) => img.publicId && !nextIds.has(img.publicId));
      if (removed.length > 0) {
        await Promise.all(removed.map((img) => deleteImageByPublicId(img.publicId)));
      }
    }

    invalidateCarCaches();

    res.status(200).json({
      success: true,
      message: 'Car details updated successfully.',
      car: existing,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteCar(req, res, next) {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found.' });
    }

    if (car.images?.length > 0) {
      await Promise.all(car.images.map((img) => deleteImageByPublicId(img.publicId)));
    }

    await car.deleteOne();
    invalidateCarCaches();

    res.status(200).json({
      success: true,
      message: 'Car removed from inventory.',
    });
  } catch (error) {
    next(error);
  }
}
