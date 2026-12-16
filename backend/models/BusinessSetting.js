import mongoose from 'mongoose';

const businessSettingSchema = new mongoose.Schema(
  {
    businessName: {
      type: String,
      trim: true,
      default: 'NARULA CARS',
    },
    logo: {
      type: String,
      trim: true,
      default: '/narula-cars-logo.jpg',
    },
    phone: {
      type: String,
      trim: true,
      default: '+91 88603 07854',
    },
    whatsapp: {
      type: String,
      trim: true,
      default: '+91 88603 07854',
    },
    email: {
      type: String,
      trim: true,
      default: 'contact@narulacars.com',
    },
    address: {
      type: String,
      trim: true,
      default:
        'outside street no 22 corner, near Ajmal khan park, Block A, Karol Bagh, New Delhi, Delhi, 110005',
    },
    plusCode: {
      type: String,
      trim: true,
      default: 'M52X+28 New Delhi, Delhi',
    },
    directionsUrl: {
      type: String,
      trim: true,
      default:
        'https://www.google.com/maps/dir/?api=1&destination=NARULA+CARS,+outside+street+no+22+corner,+near+Ajmal+khan+park,+Block+A,+Karol+Bagh,+New+Delhi,+Delhi+110005',
    },
    openingHours: {
      type: String,
      trim: true,
      default: 'Tue–Sun: 10:00 AM – 8:00 PM | Mon: Closed',
    },
    servicesSummary: {
      type: String,
      trim: true,
      default:
        'Used car sales, exchange services, finance facility, insurance facility, in-store shopping & delivery.',
    },
    description: {
      type: String,
      trim: true,
      default:
        'NARULA CARS is a trusted pre-owned car dealership in Karol Bagh, New Delhi providing multi-point inspected sales, exchange services, finance & insurance facilities, and complete RTO ownership transfer.',
    },
    rtoSettings: {
      rtoAssistanceEnabled: { type: Boolean, default: true },
      supportedStates: {
        type: [String],
        default: [
          'Delhi (DL)',
          'Haryana (HR)',
          'Uttar Pradesh (UP)',
          'Maharashtra (MH)',
          'Punjab (PB)',
        ],
      },
      standardRtoFeeNote: {
        type: String,
        default: 'Complete RC transfer, NOC, and hypothecation removal handled end-to-end.',
      },
      nocAssistance: { type: Boolean, default: true },
    },
    socialLinks: {
      instagram: { type: String, default: '' },
      facebook: { type: String, default: '' },
      youtube: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

const BusinessSetting = mongoose.model('BusinessSetting', businessSettingSchema);
export default BusinessSetting;
