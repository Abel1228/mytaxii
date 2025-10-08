interface RouteCalculation {
  distance: number; // in meters
  duration: number; // in seconds
  distanceText: string;
  durationText: string;
}

interface PriceCalculation {
  basePrice: number;
  distancePrice: number;
  timePrice: number;
  totalPrice: number;
}

export const calculateRoute = async (
  origin: { latitude: number; longitude: number },
  destination: { latitude: number; longitude: number }
): Promise<RouteCalculation | null> => {
  try {
    const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      console.error('Google Maps API key is missing');
      return null;
    }

    const originStr = `${origin.latitude},${origin.longitude}`;
    const destinationStr = `${destination.latitude},${destination.longitude}`;

    console.log('Calculating route from:', originStr, 'to:', destinationStr);

    const url = `https://maps.googleapis.com/maps/api/directions/json?` +
      `origin=${originStr}` +
      `&destination=${destinationStr}` +
      `&key=${apiKey}`;

    console.log('API URL:', url);

    const response = await fetch(url);
    const data = await response.json();

    console.log('Directions API Response:', data);

    if (data.status === 'OK' && data.routes.length > 0) {
      const route = data.routes[0];
      const leg = route.legs[0];
      
      const result = {
        distance: leg.distance.value, // meters
        duration: leg.duration.value, // seconds
        distanceText: leg.distance.text,
        durationText: leg.duration.text
      };

      console.log('Route calculated:', result);
      return result;
    } else {
      console.error('Directions API error:', data.status, data.error_message);
      return null;
    }
  } catch (error) {
    console.error('Error calculating route:', error);
    return null;
  }
};

export const calculatePrice = (
  distance: number, // in meters
  duration: number, // in seconds
  packageType: "basic" | "premium" | "luxury"
): PriceCalculation => {
  const distanceKm = distance / 1000; // Convert to kilometers
  const durationMinutes = duration / 60; // Convert to minutes

  console.log(`Calculating price for ${packageType}:`, {
    distance: distanceKm.toFixed(2) + ' km',
    duration: durationMinutes.toFixed(2) + ' min'
  });

  // Base pricing for Ethiopia (in ETB)
  const pricing = {
    basic: {
      baseFare: 25,
      perKm: 12,
      perMinute: 2,
      minFare: 50
    },
    premium: {
      baseFare: 40,
      perKm: 18,
      perMinute: 3,
      minFare: 80
    },
    luxury: {
      baseFare: 60,
      perKm: 25,
      perMinute: 5,
      minFare: 120
    }
  };

  const rates = pricing[packageType];
  
  const distancePrice = distanceKm * rates.perKm;
  const timePrice = durationMinutes * rates.perMinute;
  const totalPrice = rates.baseFare + distancePrice + timePrice;

  const finalPrice = Math.max(totalPrice, rates.minFare);

  console.log(`💰 ${packageType} price breakdown:`, {
    baseFare: rates.baseFare,
    distancePrice: distancePrice.toFixed(2),
    timePrice: timePrice.toFixed(2),
    totalPrice: finalPrice.toFixed(2)
  });

  return {
    basePrice: rates.baseFare,
    distancePrice,
    timePrice,
    totalPrice: finalPrice
  };
};

// Calculate prices for all packages
export const calculateAllPackagePrices = (
  distance: number,
  duration: number
) => {
  console.log('Calculating prices for all packages:', {
    distance: (distance / 1000).toFixed(2) + ' km',
    duration: (duration / 60).toFixed(2) + ' min'
  });

  const packages = ["basic", "premium", "luxury"] as const;
  
  const results = packages.map(packageType => {
    const price = calculatePrice(distance, duration, packageType);
    return {
      packageType,
      totalPrice: Math.round(price.totalPrice),
      distance: distance / 1000, // in km
      duration: Math.round(duration / 60) 
    };
  });

  console.log('Package prices calculated:', results);
  return results;
};