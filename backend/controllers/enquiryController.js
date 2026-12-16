import Enquiry from '../models/Enquiry.js';
import Car from '../models/Car.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { validateEnquiryPayload } from '../utils/validators.js';

export async function createEnquiry(req, res, next) {
  try {
    const errors = validateEnquiryPayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0], errors });
    }

    let validCarId = null;
    if (req.body.carId) {
      const carExists = await Car.exists({ _id: req.body.carId });
      if (!carExists) {
        return res.status(404).json({ success: false, message: 'Selected car does not exist.' });
      }
      validCarId = req.body.carId;
    }

    const enquiry = await Enquiry.create({
      customerName: String(req.body.customerName).trim(),
      phone: String(req.body.phone).trim(),
      email: req.body.email ? String(req.body.email).trim().toLowerCase() : '',
      carId: validCarId,
      message: req.body.message ? String(req.body.message).trim() : '',
      status: 'New',
      assignedTo: req.user?.role === 'staff' ? req.user._id : req.body.assignedTo || null,
    });

    const populated = await Enquiry.findById(enquiry._id)
      .populate('carId', 'brand model variant manufacturingYear price rtoCode')
      .populate('assignedTo', 'name email role');

    res.status(201).json({
      success: true,
      message: 'Enquiry submitted successfully.',
      enquiry: populated,
    });
  } catch (error) {
    next(error);
  }
}

export async function getEnquiries(req, res, next) {
  try {
    const filter = {};
    if (req.user.role === 'staff') {
      filter.$or = [{ assignedTo: req.user._id }, { assignedTo: null }];
    }

    if (req.query.status && req.query.status !== 'all') {
      filter.status = req.query.status;
    }

    if (req.query.search && String(req.query.search).trim()) {
      const regex = new RegExp(escapeRegex(String(req.query.search).trim()), 'i');
      const searchCond = [{ customerName: regex }, { phone: regex }, { email: regex }];
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: searchCond }];
        delete filter.$or;
      } else {
        filter.$or = searchCond;
      }
    }

    const enquiries = await Enquiry.find(filter)
      .populate('carId', 'brand model variant manufacturingYear price status rtoCode')
      .populate('assignedTo', 'name email role')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      enquiries,
    });
  } catch (error) {
    next(error);
  }
}

export async function getEnquiryById(req, res, next) {
  try {
    const enquiry = await Enquiry.findById(req.params.id)
      .populate('carId', 'brand model variant manufacturingYear price status rtoCode')
      .populate('assignedTo', 'name email role');

    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    }

    if (
      req.user.role === 'staff' &&
      enquiry.assignedTo &&
      String(enquiry.assignedTo._id) !== String(req.user._id)
    ) {
      return res.status(403).json({ success: false, message: 'Access denied to this enquiry.' });
    }

    res.status(200).json({ success: true, enquiry });
  } catch (error) {
    next(error);
  }
}

export async function updateEnquiry(req, res, next) {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    }

    if (
      req.user.role === 'staff' &&
      enquiry.assignedTo &&
      String(enquiry.assignedTo) !== String(req.user._id)
    ) {
      return res.status(403).json({
        success: false,
        message: 'Staff can only update enquiries assigned to them or unassigned enquiries.',
      });
    }

    if (req.body.status) {
      enquiry.status = req.body.status;
    }
    if (req.body.internalNotes !== undefined) {
      enquiry.internalNotes = String(req.body.internalNotes);
    }

    // Only owner or manager can assign/reassign enquiries
    if (['owner', 'manager'].includes(req.user.role) && req.body.assignedTo !== undefined) {
      enquiry.assignedTo = req.body.assignedTo || null;
    }

    await enquiry.save();

    const updated = await Enquiry.findById(enquiry._id)
      .populate('carId', 'brand model variant manufacturingYear price status rtoCode')
      .populate('assignedTo', 'name email role');

    res.status(200).json({
      success: true,
      message: 'Enquiry updated.',
      enquiry: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteEnquiry(req, res, next) {
  try {
    const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    }
    res.status(200).json({ success: true, message: 'Enquiry deleted.' });
  } catch (error) {
    next(error);
  }
}
