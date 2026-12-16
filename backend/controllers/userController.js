import User from '../models/User.js';
import Session from '../models/Session.js';

export const MAX_OWNERS = 5;

export async function getUsers(_req, res, next) {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 }).lean();
    const ownerCount = users.filter((u) => u.role === 'owner').length;
    res.status(200).json({
      success: true,
      users,
      ownerCount,
      maxOwners: MAX_OWNERS,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAssignableEmployees(_req, res, next) {
  try {
    const users = await User.find({ isActive: true })
      .select('name email role')
      .sort({ name: 1 })
      .lean();
    res.status(200).json({ success: true, users });
  } catch (error) {
    next(error);
  }
}

export async function createUser(req, res, next) {
  try {
    const { name, email, password, role, phone, isActive, authProvider } = req.body;
    const provider = authProvider === 'google' ? 'google' : 'local';

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: 'Name and email are required.',
      });
    }

    if (provider !== 'google' && (!password || String(password).length < 6)) {
      return res.status(400).json({
        success: false,
        message: 'Password (at least 6 characters) is required unless using Google Sign-In Only.',
      });
    }

    const allowedRole = ['owner', 'manager', 'staff'].includes(role) ? role : 'staff';

    if (allowedRole === 'owner') {
      const ownerCount = await User.countDocuments({ role: 'owner' });
      if (ownerCount >= MAX_OWNERS) {
        return res.status(400).json({
          success: false,
          message: `Maximum limit of ${MAX_OWNERS} owner accounts reached (5 partners max).`,
        });
      }
    }

    const payload = {
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      role: allowedRole,
      phone: phone ? String(phone).trim() : '',
      authProvider: provider,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    };

    if (password && String(password).trim().length >= 6) {
      payload.password = String(password);
      payload.authProvider = provider === 'google' ? 'both' : 'local';
    }

    const user = await User.create(payload);

    res.status(201).json({
      success: true,
      message: 'Account created.',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        authProvider: user.authProvider,
        avatar: user.avatar || '',
        isActive: user.isActive,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateUser(req, res, next) {
  try {
    const user = await User.findById(req.params.id).select('+password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Employee not found.' });
    }

    if (String(user._id) === String(req.user._id) && req.body.isActive === false) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own owner account.',
      });
    }

    if (req.body.role === 'owner' && user.role !== 'owner') {
      const ownerCount = await User.countDocuments({ role: 'owner' });
      if (ownerCount >= MAX_OWNERS) {
        return res.status(400).json({
          success: false,
          message: `Maximum limit of ${MAX_OWNERS} owner accounts reached (5 partners max).`,
        });
      }
    }

    if (req.body.name !== undefined) user.name = String(req.body.name).trim();
    if (req.body.email !== undefined) user.email = String(req.body.email).toLowerCase().trim();
    if (req.body.phone !== undefined) user.phone = String(req.body.phone).trim();
    if (req.body.role && ['owner', 'manager', 'staff'].includes(req.body.role)) {
      user.role = req.body.role;
    }
    if (req.body.isActive !== undefined) {
      user.isActive = Boolean(req.body.isActive);
      if (!user.isActive) {
        await Session.deleteMany({ userId: user._id });
      }
    }
    if (req.body.password && String(req.body.password).trim().length >= 6) {
      user.password = String(req.body.password);
      if (user.authProvider === 'google') {
        user.authProvider = 'both';
      }
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Employee account updated.',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        isActive: user.isActive,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteUser(req, res, next) {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account.',
      });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Employee not found.' });
    }
    await Session.deleteMany({ userId: req.params.id });
    res.status(200).json({ success: true, message: 'Employee account deleted.' });
  } catch (error) {
    next(error);
  }
}
