// Distance calculator using Haversine formula and dictionary of coordinates

const CITIES_COORDINATES = {
    // Origin
    'lahore': { lat: 31.5497, lng: 74.3436 },
    
    // Major Cities
    'karachi': { lat: 24.8607, lng: 67.0011 },
    'islamabad': { lat: 33.6844, lng: 73.0479 },
    'rawalpindi': { lat: 33.5909, lng: 73.0535 },
    'faisalabad': { lat: 31.4181, lng: 73.0776 },
    'multan': { lat: 30.1575, lng: 71.5249 },
    'peshawar': { lat: 34.0151, lng: 71.5249 },
    'quetta': { lat: 30.1798, lng: 66.9750 },
    'sialkot': { lat: 32.4945, lng: 74.5229 },
    'gujranwala': { lat: 32.1617, lng: 74.1883 },
    'hyderabad': { lat: 25.3960, lng: 68.3578 },
    'sukkur': { lat: 27.7052, lng: 68.8574 },
    'bahawalpur': { lat: 29.3956, lng: 71.6836 }
};

/**
 * Calculates distance between two coordinates using Haversine formula
 * @returns {number} distance in kilometers
 */
function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance in km
    return d;
}

function deg2rad(deg) {
    return deg * (Math.PI / 180);
}

/**
 * Calculates delivery distance cost from Lahore
 * @param {string} destinationCity 
 * @returns {number} dynamic cost based on distance
 */
export const calculateDistanceCost = (destinationCity) => {
    if (!destinationCity) return 200; // Default flat rate if no city provided

    const cityLower = destinationCity.toLowerCase().trim();
    
    // Check if we have exact match or partial match
    let destCoords = null;
    for (const [city, coords] of Object.entries(CITIES_COORDINATES)) {
        if (cityLower.includes(city)) {
            destCoords = coords;
            break;
        }
    }

    // If city is unknown, apply a flat standard rate
    if (!destCoords) return 250; 

    const origin = CITIES_COORDINATES['lahore'];
    const distanceKm = getDistanceFromLatLonInKm(origin.lat, origin.lng, destCoords.lat, destCoords.lng);

    // Calculate cost: Free for Lahore (< 50km)
    // For others: Base 100 + Rs. 0.5 per km
    if (distanceKm < 50) return 0; // Same city / very close

    const calculatedCost = Math.round(100 + (distanceKm * 0.5));
    return calculatedCost;
};
