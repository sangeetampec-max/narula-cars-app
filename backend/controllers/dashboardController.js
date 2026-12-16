import Car from '../models/Car.js';
import Enquiry from '../models/Enquiry.js';

export async function getDashboardStats(req, res, next) {
  try {
    const enquiryScope =
      req.user.role === 'staff'
        ? { $or: [{ assignedTo: req.user._id }, { assignedTo: null }] }
        : {};

    const [
      totalCars,
      availableCars,
      soldCars,
      reservedCars,
      rtoIncludedCount,
      rtoNocReadyCount,
      rtoPendingCount,
      totalEnquiries,
      newEnquiries,
      recentCars,
      recentEnquiries,
    ] = await Promise.all([
      Car.countDocuments(),
      Car.countDocuments({ status: 'available' }),
      Car.countDocuments({ status: 'sold' }),
      Car.countDocuments({ status: 'reserved' }),
      Car.countDocuments({ rtoTransferStatus: 'included' }),
      Car.countDocuments({ rtoTransferStatus: 'noc_ready' }),
      Car.countDocuments({ rtoTransferStatus: 'pending' }),
      Enquiry.countDocuments(enquiryScope),
      Enquiry.countDocuments({ ...enquiryScope, status: 'New' }),
      Car.find().sort({ createdAt: -1 }).limit(5).lean(),
      Enquiry.find(enquiryScope)
        .populate('carId', 'brand model manufacturingYear price')
        .populate('assignedTo', 'name role')
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalCars,
        availableCars,
        soldCars,
        reservedCars,
        totalEnquiries,
        newEnquiries,
        rtoSummary: {
          included: rtoIncludedCount,
          nocReady: rtoNocReadyCount,
          pending: rtoPendingCount,
        },
      },
      recentCars,
      recentEnquiries,
    });
  } catch (error) {
    next(error);
  }
}
