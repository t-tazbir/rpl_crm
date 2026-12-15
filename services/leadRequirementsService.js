const LEAD_STAGES = ['Lead', 'Prospect', 'High Prospect', 'Priority', 'High Priority', 'Won'];
const LEAD_CATEGORIES = ['Residential', 'Commercial'];
const BEDROOM_PREFERENCES = ['Studio Apartment', '2BHK', '3BHK', '4BHK', '5BHK Duplex', '5BHK Simplex'];
const COMMERCIAL_TYPES = ['Rental', 'Office', 'Restaurant', 'Cafe'];
const AMENITIES = ['Swimming Pool', 'Gym', 'Trace', 'Play Ground', 'BBQ Place', 'Lounge', 'EV Charging Dock'];

function normalizeAmenities(value) {
    if (value === undefined) return undefined;
    if (!Array.isArray(value) || value.some(item => typeof item !== 'string' || !AMENITIES.includes(item))) {
        throw new Error('Invalid amenities selection.');
    }
    return [...new Set(value)];
}

function normalizePrice(value, field) {
    if (value === undefined) return undefined;
    if (value === null || value === '') return null;
    const number = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(number) || number < 0 || !/^\d{1,13}(\.\d{1,2})?$/.test(String(value).trim())) {
        throw new Error(`${field} must be between 0 and 9999999999999.99, with up to two decimal places.`);
    }
    return number;
}

function validateCategoryFields(category, bedroomPreference, commercialType) {
    if (category != null && category !== '' && !LEAD_CATEGORIES.includes(category)) {
        throw new Error('Category must be Residential or Commercial.');
    }
    if (bedroomPreference != null && bedroomPreference !== '' && !BEDROOM_PREFERENCES.includes(bedroomPreference)) {
        throw new Error('Invalid bedroom preference.');
    }
    if (commercialType != null && commercialType !== '' && !COMMERCIAL_TYPES.includes(commercialType)) {
        throw new Error('Invalid commercial type.');
    }
    if (category === 'Residential' && commercialType) throw new Error('Commercial Type is only valid for Commercial leads.');
    if (category === 'Commercial' && bedroomPreference) throw new Error('Bedroom Preference is only valid for Residential leads.');
    if (!category && (bedroomPreference || commercialType)) throw new Error('Select a category before entering property requirements.');
}

function validatePriceRange(minValue, maxValue) {
    const min = normalizePrice(minValue, 'Minimum Price');
    const max = normalizePrice(maxValue, 'Maximum Price');
    if (min !== undefined && max !== undefined && min !== null && max !== null && min > max) {
        throw new Error('Minimum Price cannot be greater than Maximum Price.');
    }
    return { min, max };
}

module.exports = {
    LEAD_STAGES,
    LEAD_CATEGORIES,
    BEDROOM_PREFERENCES,
    COMMERCIAL_TYPES,
    AMENITIES,
    normalizeAmenities,
    validateCategoryFields,
    validatePriceRange
};
