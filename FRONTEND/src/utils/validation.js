/** @typedef {{ valid: true, value?: string }} ValidResult */
/** @typedef {{ valid: false, message: string }} InvalidResult */
/** @typedef {ValidResult | InvalidResult} ValidationResult */

export const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z]{2,})+$/;
export const UPI_REGEX = /^[a-z0-9.\-_]{2,256}@[a-z]{2,64}$/i;
export const URL_REGEX = /^https?:\/\/.+/i;

const ok = (value) => ({ valid: true, value });
const fail = (message) => ({ valid: false, message });

export function validateRequired(value, fieldName = 'This field') {
  if (value === null || value === undefined || String(value).trim() === '') {
    return fail(`${fieldName} is required.`);
  }
  return ok(String(value).trim());
}

export function validateEmail(email) {
  const trimmed = String(email || '').trim();
  if (!trimmed) return fail('Email address is required.');
  if (!EMAIL_REGEX.test(trimmed)) {
    return fail('Please enter a valid email address.');
  }
  return ok(trimmed);
}

export function validatePassword(password, { minLength = 6, maxLength = 128 } = {}) {
  const value = String(password || '');
  if (!value) return fail('Password is required.');
  if (value.length < minLength) {
    return fail(`Password must be at least ${minLength} characters.`);
  }
  if (value.length > maxLength) {
    return fail(`Password must be at most ${maxLength} characters.`);
  }
  if (!/[A-Z]/.test(value)) {
    return fail('Password must contain at least one uppercase letter.');
  }
  if (!/[a-z]/.test(value)) {
    return fail('Password must contain at least one lowercase letter.');
  }
  if (!/\d/.test(value)) {
    return fail('Password must contain at least one number.');
  }
  if (!/[!@#$%^&*()_\-+=[\]{};:'",.<>/?\\|`~]/.test(value)) {
    return fail('Password must contain at least one special character.');
  }
  return ok(value);
}

export function validatePasswordMatch(password, confirm) {
  const pwd = validatePassword(password);
  if (!pwd.valid) return pwd;
  if (password !== confirm) {
    return fail('Passwords do not match.');
  }
  return ok(password);
}

export function validateName(name, { minLength = 3, maxLength = 100, fieldName = 'Full name' } = {}) {
  const trimmed = String(name || '').trim();
  if (!trimmed) return fail(`${fieldName} is required.`);
  if (trimmed.length < minLength) {
    return fail(`${fieldName} must be at least ${minLength} characters.`);
  }
  if (trimmed.length > maxLength) {
    return fail(`${fieldName} must be at most ${maxLength} characters.`);
  }
  if (!/^[a-zA-Z\s.'-]+$/.test(trimmed)) {
    return fail(`${fieldName} can only contain letters, spaces, and . ' -`);
  }
  return ok(trimmed);
}

export function validateOtp(otp, digits = 4) {
  const value = String(otp || '').replace(/\D/g, '');
  if (value.length !== digits) {
    return fail(`Please enter a valid ${digits}-digit OTP.`);
  }
  return ok(value);
}

export function validatePhone(phone, { required = true } = {}) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) {
    return required ? fail('Phone number is required.') : ok('');
  }
  const normalized = digits.length > 10 ? digits.slice(-10) : digits;
  if (normalized.length !== 10) {
    return fail('Please enter a valid 10-digit phone number.');
  }
  if (!/^[6-9]/.test(normalized)) {
    return fail('Phone number must start with 6, 7, 8, or 9.');
  }
  return ok(normalized);
}

export function validatePincode(pincode, { required = true } = {}) {
  const value = String(pincode || '').replace(/\D/g, '');
  if (!value) {
    return required ? fail('Pincode is required.') : ok('');
  }
  if (value.length !== 6) {
    return fail('Pincode must be exactly 6 digits.');
  }
  return ok(value);
}

export function validateUrl(url, { required = true } = {}) {
  const trimmed = String(url || '').trim();
  if (!trimmed) {
    return required ? fail('URL is required.') : ok('');
  }
  try {
    const parsed = new URL(trimmed);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return fail('URL must start with http:// or https://');
    }
  } catch {
    return fail('Please enter a valid URL.');
  }
  if (!URL_REGEX.test(trimmed)) {
    return fail('Please enter a valid URL.');
  }
  return ok(trimmed);
}

export function validateAddress(text) {
  const trimmed = String(text || '').trim();
  if (!trimmed) return fail('Address is required.');
  if (trimmed.length < 10) {
    return fail('Address must be at least 10 characters.');
  }
  if (trimmed.length > 500) {
    return fail('Address must be at most 500 characters.');
  }
  return ok(trimmed);
}

export function validateCityState(value, fieldName) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return fail(`${fieldName} is required.`);
  if (trimmed.length < 2) {
    return fail(`${fieldName} must be at least 2 characters.`);
  }
  if (trimmed.length > 80) {
    return fail(`${fieldName} must be at most 80 characters.`);
  }
  return ok(trimmed);
}

export function validateProductForm({ title, price, description, category, image, inventory }) {
  const titleResult = validateRequired(title, 'Product name');
  if (!titleResult.valid) return titleResult;
  if (titleResult.value.length < 2) {
    return fail('Product name must be at least 2 characters.');
  }

  const priceNum = Number(price);
  if (price === '' || price === null || price === undefined || Number.isNaN(priceNum)) {
    return fail('Price is required and must be a number.');
  }
  if (priceNum <= 0) return fail('Price must be greater than 0.');
  if (priceNum > 100000000) return fail('Price is too large.');

  const descResult = validateRequired(description, 'Description');
  if (!descResult.valid) return descResult;
  if (descResult.value.length < 10) {
    return fail('Description must be at least 10 characters.');
  }

  const catResult = validateRequired(category, 'Category');
  if (!catResult.valid) return catResult;

  const urlResult = validateUrl(image);
  if (!urlResult.valid) return urlResult;

  // Validate inventory if provided
  if (inventory !== '' && inventory !== null && inventory !== undefined) {
    const invNum = Number(inventory);
    if (Number.isNaN(invNum)) {
      return fail('Inventory must be a number.');
    }
    if (invNum < 0) {
      return fail('Inventory cannot be negative.');
    }
  }

  return ok();
}

export function validateBulkProducts(jsonInput) {
  if (!String(jsonInput || '').trim()) {
    return fail('JSON input is required.');
  }
  let products;
  try {
    products = JSON.parse(jsonInput);
  } catch {
    return fail('Invalid JSON format.');
  }
  if (!Array.isArray(products)) {
    return fail('JSON must be an array of products.');
  }
  if (products.length === 0) {
    return fail('Add at least one product to import.');
  }
  if (products.length > 100) {
    return fail('You can import at most 100 products at once.');
  }
  for (let i = 0; i < products.length; i++) {
    const item = products[i];
    const result = validateProductForm({
      title: item?.title,
      price: item?.price,
      description: item?.description,
      category: item?.category,
      image: item?.image,
      inventory: item?.inventory
    });
    if (!result.valid) {
      return fail(`Product #${i + 1}: ${result.message}`);
    }
  }
  return ok();
}

export function validateShippingForm(data) {
  const name = validateName(data.name, { minLength: 2, fieldName: 'Full name' });
  if (!name.valid) return name;

  const phone = validatePhone(data.phone, { required: true });
  if (!phone.valid) return phone;

  const address = validateAddress(data.address);
  if (!address.valid) return address;

  const city = validateCityState(data.city, 'City');
  if (!city.valid) return city;

  const state = validateCityState(data.state, 'State');
  if (!state.valid) return state;

  const country = validateCityState(data.country, 'Country');
  if (!country.valid) return country;

  const pincode = validatePincode(data.pincode, { required: true });
  if (!pincode.valid) return pincode;

  if (data.zipcode?.trim()) {
    const zip = String(data.zipcode).trim();
    if (zip.length < 3 || zip.length > 12) {
      return fail('Zipcode must be between 3 and 12 characters.');
    }
  }

  return ok();
}

export function validateCardExpiry(expiry) {
  const value = String(expiry || '').trim();
  if (!/^\d{2}\/\d{2}$/.test(value)) {
    return fail('Expiry must be in MM/YY format.');
  }
  const [mm, yy] = value.split('/').map(Number);
  if (mm < 1 || mm > 12) return fail('Expiry month must be between 01 and 12.');
  const now = new Date();
  const year = 2000 + yy;
  const expiryDate = new Date(year, mm);
  if (expiryDate <= now) {
    return fail('Card has expired.');
  }
  return ok(value);
}

export function validateCardPayment({ cardName, cardNumber, expiry, cvv }) {
  const name = validateName(cardName, { minLength: 2, fieldName: 'Name on card' });
  if (!name.valid) return name;

  const cleanCard = String(cardNumber || '').replace(/\D/g, '');
  if (cleanCard.length < 15 || cleanCard.length > 16) {
    return fail('Please enter a valid card number (15–16 digits).');
  }

  const expiryResult = validateCardExpiry(expiry);
  if (!expiryResult.valid) return expiryResult;

  const cvvDigits = String(cvv || '').replace(/\D/g, '');
  if (cvvDigits.length < 3 || cvvDigits.length > 4) {
    return fail('Please enter a valid CVV (3–4 digits).');
  }

  return ok();
}

export function validateUpi(upiId) {
  const trimmed = String(upiId || '').trim().toLowerCase();
  if (!trimmed) return fail('UPI ID is required.');
  if (!UPI_REGEX.test(trimmed)) {
    return fail('Please enter a valid UPI ID (e.g. name@upi).');
  }
  return ok(trimmed);
}

export function validateProfileUpdate({ name, email, phone }) {
  const nameResult = validateName(name);
  if (!nameResult.valid) return nameResult;

  const emailResult = validateEmail(email);
  if (!emailResult.valid) return emailResult;

  if (phone?.trim()) {
    const phoneResult = validatePhone(phone, { required: false });
    if (!phoneResult.valid) return phoneResult;
  }

  return ok();
}

export function validateChatMessage(message) {
  const trimmed = String(message || '').trim();
  if (!trimmed) return fail('Message cannot be empty.');
  if (trimmed.length > 500) {
    return fail('Message must be at most 500 characters.');
  }
  return ok(trimmed);
}

export function validateSearchQuery(query, { minLength = 2 } = {}) {
  const trimmed = String(query || '').trim();
  if (!trimmed) return fail('Enter a search term.');
  if (trimmed.length < minLength) {
    return fail(`Search must be at least ${minLength} characters.`);
  }
  if (trimmed.length > 100) {
    return fail('Search must be at most 100 characters.');
  }
  return ok(trimmed);
}

export function validatePriceRange(minPrice, maxPrice) {
  const hasMin = minPrice !== '' && minPrice !== null && minPrice !== undefined;
  const hasMax = maxPrice !== '' && maxPrice !== null && maxPrice !== undefined;

  let min = null;
  let max = null;

  if (hasMin) {
    min = Number(minPrice);
    if (Number.isNaN(min) || min < 0) {
      return fail('Minimum price must be a non-negative number.');
    }
  }
  if (hasMax) {
    max = Number(maxPrice);
    if (Number.isNaN(max) || max < 0) {
      return fail('Maximum price must be a non-negative number.');
    }
  }
  if (hasMin && hasMax && min > max) {
    return fail('Minimum price cannot be greater than maximum price.');
  }
  return ok();
}

export function validateImageFile(file) {
  if (!file) return fail('No file selected.');
  if (!file.type.startsWith('image/')) {
    return fail('Please upload an image file (JPEG, PNG, GIF, or WebP).');
  }
  const maxBytes = 2 * 1024 * 1024;
  if (file.size > maxBytes) {
    return fail('Image must be smaller than 2 MB.');
  }
  return ok();
}
