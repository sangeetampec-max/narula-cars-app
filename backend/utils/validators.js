export function validateCarPayload(body, isUpdate = false) {
  const errors = [];
  const requiredFields = [
    ['brand', 'Brand'],
    ['model', 'Model'],
    ['variant', 'Variant'],
    ['manufacturingYear', 'Manufacturing year'],
    ['price', 'Selling price'],
    ['fuelType', 'Fuel type'],
    ['transmission', 'Transmission'],
    ['kilometersDriven', 'Kilometers driven'],
    ['color', 'Color'],
  ];

  if (!isUpdate) {
    for (const [key, label] of requiredFields) {
      if (body[key] === undefined || body[key] === null || String(body[key]).trim() === '') {
        errors.push(`${label} is required.`);
      }
    }
  }

  if (body.price !== undefined && Number(body.price) <= 0) {
    errors.push('Selling price must be greater than 0.');
  }
  if (body.kilometersDriven !== undefined && Number(body.kilometersDriven) < 0) {
    errors.push('Kilometers driven cannot be negative.');
  }
  if (body.manufacturingYear !== undefined) {
    const yr = Number(body.manufacturingYear);
    if (Number.isNaN(yr) || yr < 1995 || yr > new Date().getFullYear() + 1) {
      errors.push('Manufacturing year is out of valid range.');
    }
  }

  return errors;
}

export function validateEnquiryPayload(body) {
  const errors = [];
  if (!body.customerName || !String(body.customerName).trim()) {
    errors.push('Customer name is required.');
  }
  if (!body.phone || !/^[+\d\s-]{8,20}$/.test(String(body.phone).trim())) {
    errors.push('A valid phone number is required.');
  }
  if (body.email && !/^\S+@\S+\.\S+$/.test(String(body.email).trim())) {
    errors.push('Email format is invalid.');
  }
  return errors;
}
