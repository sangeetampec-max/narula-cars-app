import BusinessSetting from '../models/BusinessSetting.js';
import cache from '../services/cacheService.js';

const SETTINGS_CACHE_KEY = 'settings:singleton';

async function getOrCreateSettings() {
  let settings = await BusinessSetting.findOne().select('-__v');
  if (!settings) {
    settings = await BusinessSetting.create({});
  }
  return settings;
}

export async function getSettings(_req, res, next) {
  try {
    const cached = cache.get(SETTINGS_CACHE_KEY);
    if (cached) {
      return res.status(200).json({ success: true, settings: cached });
    }

    const settings = await getOrCreateSettings();
    const plain = settings.toObject();
    cache.set(SETTINGS_CACHE_KEY, plain, 60000);
    res.status(200).json({ success: true, settings: plain });
  } catch (error) {
    next(error);
  }
}

export async function updateSettings(req, res, next) {
  try {
    const settings = await getOrCreateSettings();
    const {
      businessName,
      logo,
      phone,
      whatsapp,
      email,
      address,
      plusCode,
      directionsUrl,
      openingHours,
      servicesSummary,
      description,
      rtoSettings,
      socialLinks,
    } = req.body;

    if (businessName !== undefined) settings.businessName = String(businessName).trim();
    if (logo !== undefined) settings.logo = String(logo).trim();
    if (phone !== undefined) settings.phone = String(phone).trim();
    if (whatsapp !== undefined) settings.whatsapp = String(whatsapp).trim();
    if (email !== undefined) settings.email = String(email).trim();
    if (address !== undefined) settings.address = String(address).trim();
    if (plusCode !== undefined) settings.plusCode = String(plusCode).trim();
    if (directionsUrl !== undefined) settings.directionsUrl = String(directionsUrl).trim();
    if (openingHours !== undefined) settings.openingHours = String(openingHours).trim();
    if (servicesSummary !== undefined) settings.servicesSummary = String(servicesSummary).trim();
    if (description !== undefined) settings.description = String(description).trim();

    if (rtoSettings && typeof rtoSettings === 'object') {
      const supportedStates = Array.isArray(rtoSettings.supportedStates)
        ? rtoSettings.supportedStates
        : typeof rtoSettings.supportedStates === 'string'
        ? rtoSettings.supportedStates
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : settings.rtoSettings.supportedStates;

      settings.rtoSettings = {
        rtoAssistanceEnabled:
          rtoSettings.rtoAssistanceEnabled !== undefined
            ? Boolean(rtoSettings.rtoAssistanceEnabled)
            : settings.rtoSettings.rtoAssistanceEnabled,
        supportedStates,
        standardRtoFeeNote:
          rtoSettings.standardRtoFeeNote !== undefined
            ? String(rtoSettings.standardRtoFeeNote)
            : settings.rtoSettings.standardRtoFeeNote,
        nocAssistance:
          rtoSettings.nocAssistance !== undefined
            ? Boolean(rtoSettings.nocAssistance)
            : settings.rtoSettings.nocAssistance,
      };
    }

    if (socialLinks && typeof socialLinks === 'object') {
      settings.socialLinks = {
        ...settings.socialLinks.toObject?.(),
        ...socialLinks,
      };
    }

    await settings.save();
    cache.invalidate(SETTINGS_CACHE_KEY);

    res.status(200).json({
      success: true,
      message: 'Business settings saved successfully.',
      settings,
    });
  } catch (error) {
    next(error);
  }
}
