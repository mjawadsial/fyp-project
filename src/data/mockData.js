// Mock data for car listings - Currently empty to allow only real user listings
export const mockCarListings = [
  // Mock listings removed - only real user listings will appear
  /*{
    id: 1,
    sellerId: 2,
    title: "Toyota Camry 2020 - Well Maintained",
    brand: "Toyota",
    model: "Camry",
    year: 2020,
    mileage: 45000,
    fuelType: "Gasoline",
    transmission: "Automatic",
    condition: "Very Good",
    askingPrice: 5500000, // PKR
    aiPriceRange: {
      lowerBound: 4900000,
      upperBound: 5500000,
      confidence: 0.85
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", // Example YouTube link
    priceReason: "Recently serviced with new brake pads and oil change",
    aiData: {
      featuresDetected: ["Minor scratches on front bumper", "Clean interior", "Good tire condition"],
      imageAnalysis: "Vehicle appears in good condition with minor cosmetic issues"
    },
    status: "active",
    views: 124,
    averageRating: 4.5,
    totalReviews: 8,
    images: [
      "https://images.unsplash.com/photo-1549317336-206569e8475c?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Karachi",
      country: "Pakistan",
      coordinates: { lat: 24.8607, lng: 67.0011 }
    },
    inspectionReports: [],
    seller: {
      id: 2,
      name: "Ahmed Khan",
      email: "ahmed.khan@email.com",
      phone: "+92-300-1234567",
      role: "user"
    },
    description: "Well-maintained Toyota Camry with low mileage. Regular service records available. Single owner vehicle.",
    createdAt: "2024-01-15",
    updatedAt: "2024-01-15"
  },
  {
    id: 2,
    sellerId: 3,
    title: "Honda Civic 2019 - Reliable Daily Driver",
    brand: "Honda",
    model: "Civic",
    year: 2019,
    mileage: 62000,
    fuelType: "Gasoline",
    transmission: "Manual",
    condition: "Good",
    askingPrice: 4200000, // PKR
    aiPriceRange: {
      lowerBound: 3700000,
      upperBound: 4200000,
      confidence: 0.82
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    priceReason: "Higher mileage but well-maintained with full service history",
    aiData: {
      featuresDetected: ["Normal wear for mileage", "Clean exterior", "Well maintained"],
      imageAnalysis: "Vehicle shows normal wear consistent with mileage"
    },
    status: "active",
    views: 89,
    averageRating: 4.8,
    totalReviews: 5,
    images: [
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1549399904-5a5e0c4c1e7b?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Lahore",
      country: "Pakistan",
      coordinates: { lat: 31.5204, lng: 74.3587 }
    },
    inspectionReports: [],
    seller: {
      id: 3,
      name: "Fatima Ali",
      email: "fatima.ali@email.com",
      phone: "+92-301-2345678",
      role: "user"
    },
    description: "Reliable Honda Civic, perfect for daily commuting. All maintenance up to date.",
    createdAt: "2024-01-12",
    updatedAt: "2024-01-12"
  },
  {
    id: 3,
    sellerId: 4,
    title: "Ford Focus 2021 - Nearly New",
    brand: "Ford",
    model: "Focus",
    year: 2021,
    mileage: 28000,
    fuelType: "Gasoline",
    transmission: "Automatic",
    condition: "Excellent",
    askingPrice: 4800000, // PKR
    aiPriceRange: {
      lowerBound: 4450000,
      upperBound: 4850000,
      confidence: 0.91
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    priceReason: "Like new condition with low mileage and premium features",
    aiData: {
      featuresDetected: ["Excellent condition", "Like new", "No visible damage"],
      imageAnalysis: "Vehicle appears in excellent condition with minimal wear"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1494905998402-395d579af36f?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Islamabad",
      country: "Pakistan",
      coordinates: { lat: 33.6844, lng: 73.0479 }
    },
    inspectionReports: [],
    seller: {
      id: 4,
      name: "Hassan Sheikh",
      email: "hassan.sheikh@email.com",
      phone: "+92-302-3456789",
      role: "dealer"
    },
    description: "Nearly new Ford Focus with excellent condition. Single owner, no accidents.",
    createdAt: "2024-01-10",
    updatedAt: "2024-01-10"
  },
  {
    id: 4,
    sellerId: 5,
    title: "Nissan Altima 2018 - Good Value",
    brand: "Nissan",
    model: "Altima",
    year: 2018,
    mileage: 78000,
    fuelType: "Gasoline",
    transmission: "CVT",
    condition: "Fair",
    askingPrice: 3200000, // PKR
    aiPriceRange: {
      lowerBound: 2700000,
      upperBound: 3200000,
      confidence: 0.75
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    aiData: {
      featuresDetected: ["Higher mileage", "Some wear visible", "Functional condition"],
      imageAnalysis: "Vehicle shows wear consistent with mileage, functional condition"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1553440569-bcc63803a83d?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Rawalpindi",
      country: "Pakistan",
      coordinates: { lat: 33.5651, lng: 73.0169 }
    },
    inspectionReports: [],
    seller: {
      id: 5,
      name: "Aisha Malik",
      email: "aisha.malik@email.com",
      phone: "+92-303-4567890",
      role: "user"
    },
    description: "Solid Nissan Altima with good performance. Recent brake and tire replacement.",
    createdAt: "2024-01-08",
    updatedAt: "2024-01-08"
  },
  {
    id: 5,
    sellerId: 6,
    title: "BMW 3 Series 2020 - Luxury Sedan",
    brand: "BMW",
    model: "3 Series",
    year: 2020,
    mileage: 38000,
    fuelType: "Gasoline",
    transmission: "Automatic",
    condition: "Very Good",
    askingPrice: 8500000, // PKR
    aiPriceRange: {
      lowerBound: 7700000,
      upperBound: 8500000,
      confidence: 0.88
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    aiData: {
      featuresDetected: ["Luxury features visible", "Well maintained", "Premium condition"],
      imageAnalysis: "Luxury vehicle in very good condition with premium features"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1549399904-5a5e0c4c1e7b?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Karachi",
      country: "Pakistan",
      coordinates: { lat: 24.8607, lng: 67.0011 }
    },
    inspectionReports: [],
    seller: {
      id: 6,
      name: "Omar Butt",
      email: "omar.butt@email.com",
      phone: "+92-304-5678901",
      role: "dealer"
    },
    description: "Luxury BMW 3 Series with premium features. Well-maintained by authorized dealer.",
    createdAt: "2024-01-05",
    updatedAt: "2024-01-05"
  },
  {
    id: 6,
    sellerId: 7,
    title: "Volkswagen Jetta 2019 - Fuel Efficient",
    brand: "Volkswagen",
    model: "Jetta",
    year: 2019,
    mileage: 55000,
    fuelType: "Gasoline",
    transmission: "Manual",
    condition: "Good",
    askingPrice: 3800000, // PKR
    aiPriceRange: {
      lowerBound: 3400000,
      upperBound: 3800000,
      confidence: 0.84
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    aiData: {
      featuresDetected: ["Good fuel efficiency", "Clean condition", "Regular maintenance"],
      imageAnalysis: "Vehicle in good condition with efficient design"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1494905998402-395d579af36f?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Lahore",
      country: "Pakistan",
      coordinates: { lat: 31.5204, lng: 74.3587 }
    },
    inspectionReports: [],
    seller: {
      id: 7,
      name: "Zainab Ahmed",
      email: "zainab.ahmed@email.com",
      phone: "+92-305-6789012",
      role: "user"
    },
    description: "Efficient Volkswagen Jetta with great fuel economy. Recent service completed.",
    createdAt: "2024-01-03",
    updatedAt: "2024-01-03"
  },
  {
    id: 7,
    sellerId: 8,
    title: "Audi A4 2020 - Premium Sedan",
    brand: "Audi",
    model: "A4",
    year: 2020,
    mileage: 42000,
    fuelType: "Gasoline",
    transmission: "Automatic",
    condition: "Very Good",
    askingPrice: 7200000,
    aiPriceRange: {
      lowerBound: 6800000,
      upperBound: 7200000,
      confidence: 0.87
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    priceReason: "Premium features and low mileage with full service history",
    aiData: {
      featuresDetected: ["Premium interior", "Advanced tech features", "Well maintained"],
      imageAnalysis: "Luxury vehicle in very good condition with premium features"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Karachi",
      country: "Pakistan",
      coordinates: { lat: 24.8607, lng: 67.0011 }
    },
    inspectionReports: [],
    seller: {
      id: 8,
      name: "Sara Khan",
      email: "sara.khan@email.com",
      phone: "+92-306-7890123",
      role: "user"
    },
    description: "Premium Audi A4 with advanced technology and luxury features. Single owner vehicle.",
    createdAt: "2024-01-01",
    updatedAt: "2024-01-01"
  },
  {
    id: 8,
    sellerId: 9,
    title: "Hyundai Elantra 2019 - Reliable Choice",
    brand: "Hyundai",
    model: "Elantra",
    year: 2019,
    mileage: 58000,
    fuelType: "Gasoline",
    transmission: "Automatic",
    condition: "Good",
    askingPrice: 3500000,
    aiPriceRange: {
      lowerBound: 3200000,
      upperBound: 3500000,
      confidence: 0.83
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    priceReason: "Reliable Korean engineering with good fuel efficiency",
    aiData: {
      featuresDetected: ["Good condition", "Reliable performance", "Well maintained"],
      imageAnalysis: "Vehicle in good condition with reliable features"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1549399904-5a5e0c4c1e7b?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Lahore",
      country: "Pakistan",
      coordinates: { lat: 31.5204, lng: 74.3587 }
    },
    inspectionReports: [],
    seller: {
      id: 9,
      name: "Imran Ali",
      email: "imran.ali@email.com",
      phone: "+92-307-8901234",
      role: "user"
    },
    description: "Reliable Hyundai Elantra with excellent fuel economy and low maintenance costs.",
    createdAt: "2023-12-28",
    updatedAt: "2023-12-28"
  },
  {
    id: 9,
    sellerId: 10,
    title: "Mercedes C-Class 2021 - Luxury Performance",
    brand: "Mercedes-Benz",
    model: "C-Class",
    year: 2021,
    mileage: 25000,
    fuelType: "Gasoline",
    transmission: "Automatic",
    condition: "Excellent",
    askingPrice: 9500000,
    aiPriceRange: {
      lowerBound: 9000000,
      upperBound: 9500000,
      confidence: 0.92
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    priceReason: "Like new condition with premium Mercedes features and low mileage",
    aiData: {
      featuresDetected: ["Excellent condition", "Premium features", "Like new"],
      imageAnalysis: "Luxury vehicle in excellent condition with premium features"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Islamabad",
      country: "Pakistan",
      coordinates: { lat: 33.6844, lng: 73.0479 }
    },
    inspectionReports: [],
    seller: {
      id: 10,
      name: "Ayesha Sheikh",
      email: "ayesha.sheikh@email.com",
      phone: "+92-308-9012345",
      role: "dealer"
    },
    description: "Premium Mercedes C-Class with cutting-edge technology and luxury features.",
    createdAt: "2023-12-25",
    updatedAt: "2023-12-25"
  },
  {
    id: 10,
    sellerId: 11,
    title: "Suzuki Swift 2020 - Compact & Efficient",
    brand: "Suzuki",
    model: "Swift",
    year: 2020,
    mileage: 35000,
    fuelType: "Gasoline",
    transmission: "Manual",
    condition: "Very Good",
    askingPrice: 2800000,
    aiPriceRange: {
      lowerBound: 2500000,
      upperBound: 2800000,
      confidence: 0.86
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    priceReason: "Compact city car with excellent fuel efficiency and low maintenance",
    aiData: {
      featuresDetected: ["Compact design", "Good fuel efficiency", "Well maintained"],
      imageAnalysis: "Compact vehicle in very good condition"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1494905998402-395d579af36f?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Rawalpindi",
      country: "Pakistan",
      coordinates: { lat: 33.5651, lng: 73.0169 }
    },
    inspectionReports: [],
    seller: {
      id: 11,
      name: "Bilal Ahmed",
      email: "bilal.ahmed@email.com",
      phone: "+92-309-0123456",
      role: "user"
    },
    description: "Compact and efficient Suzuki Swift perfect for city driving with low fuel consumption.",
    createdAt: "2023-12-22",
    updatedAt: "2023-12-22"
  },
  {
    id: 11,
    sellerId: 12,
    title: "Toyota Corolla 2018 - Family Favorite",
    brand: "Toyota",
    model: "Corolla",
    year: 2018,
    mileage: 65000,
    fuelType: "Gasoline",
    transmission: "Automatic",
    condition: "Good",
    askingPrice: 3800000,
    aiPriceRange: {
      lowerBound: 3500000,
      upperBound: 3800000,
      confidence: 0.84
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    priceReason: "Reliable Toyota with good resale value and family-friendly features",
    aiData: {
      featuresDetected: ["Reliable performance", "Good condition", "Family friendly"],
      imageAnalysis: "Reliable vehicle in good condition"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1553440569-bcc63803a83d?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Faisalabad",
      country: "Pakistan",
      coordinates: { lat: 31.4504, lng: 73.1350 }
    },
    inspectionReports: [],
    seller: {
      id: 12,
      name: "Nadia Malik",
      email: "nadia.malik@email.com",
      phone: "+92-310-1234567",
      role: "user"
    },
    description: "Reliable Toyota Corolla perfect for families with excellent reliability and fuel economy.",
    createdAt: "2023-12-20",
    updatedAt: "2023-12-20"
  },
  {
    id: 12,
    sellerId: 13,
    title: "Honda City 2019 - Smart Choice",
    brand: "Honda",
    model: "City",
    year: 2019,
    mileage: 48000,
    fuelType: "Gasoline",
    transmission: "Automatic",
    condition: "Very Good",
    askingPrice: 4200000,
    aiPriceRange: {
      lowerBound: 3900000,
      upperBound: 4200000,
      confidence: 0.88
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    priceReason: "Smart features and excellent build quality with Honda reliability",
    aiData: {
      featuresDetected: ["Smart features", "Good build quality", "Reliable"],
      imageAnalysis: "Well-built vehicle in very good condition"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1549399904-5a5e0c4c1e7b?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Multan",
      country: "Pakistan",
      coordinates: { lat: 30.1575, lng: 71.5249 }
    },
    inspectionReports: [],
    seller: {
      id: 13,
      name: "Rashid Khan",
      email: "rashid.khan@email.com",
      phone: "+92-311-2345678",
      role: "user"
    },
    description: "Smart Honda City with advanced features and excellent Honda reliability.",
    createdAt: "2023-12-18",
    updatedAt: "2023-12-18"
  },
  {
    id: 13,
    sellerId: 14,
    title: "Kia Sportage 2020 - SUV Comfort",
    brand: "Kia",
    model: "Sportage",
    year: 2020,
    mileage: 40000,
    fuelType: "Gasoline",
    transmission: "Automatic",
    condition: "Very Good",
    askingPrice: 5500000,
    aiPriceRange: {
      lowerBound: 5100000,
      upperBound: 5500000,
      confidence: 0.85
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    priceReason: "Spacious SUV with modern features and comfortable ride",
    aiData: {
      featuresDetected: ["Spacious interior", "Modern features", "Comfortable ride"],
      imageAnalysis: "SUV in very good condition with modern features"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1494905998402-395d579af36f?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Peshawar",
      country: "Pakistan",
      coordinates: { lat: 34.0151, lng: 71.5249 }
    },
    inspectionReports: [],
    seller: {
      id: 14,
      name: "Farhan Butt",
      email: "farhan.butt@email.com",
      phone: "+92-312-3456789",
      role: "dealer"
    },
    description: "Comfortable Kia Sportage SUV with modern features and spacious interior.",
    createdAt: "2023-12-15",
    updatedAt: "2023-12-15"
  },
  {
    id: 14,
    sellerId: 15,
    title: "Mazda CX-5 2019 - Sporty SUV",
    brand: "Mazda",
    model: "CX-5",
    year: 2019,
    mileage: 52000,
    fuelType: "Gasoline",
    transmission: "Automatic",
    condition: "Good",
    askingPrice: 4800000,
    aiPriceRange: {
      lowerBound: 4400000,
      upperBound: 4800000,
      confidence: 0.82
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    priceReason: "Sporty design with excellent handling and premium feel",
    aiData: {
      featuresDetected: ["Sporty design", "Good handling", "Premium feel"],
      imageAnalysis: "Sporty SUV in good condition"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1553440569-bcc63803a83d?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Quetta",
      country: "Pakistan",
      coordinates: { lat: 30.1798, lng: 66.9750 }
    },
    inspectionReports: [],
    seller: {
      id: 15,
      name: "Saima Ali",
      email: "saima.ali@email.com",
      phone: "+92-313-4567890",
      role: "user"
    },
    description: "Sporty Mazda CX-5 with excellent handling and premium interior features.",
    createdAt: "2023-12-12",
    updatedAt: "2023-12-12"
  },
  {
    id: 15,
    sellerId: 16,
    title: "Nissan Sentra 2018 - Budget Friendly",
    brand: "Nissan",
    model: "Sentra",
    year: 2018,
    mileage: 70000,
    fuelType: "Gasoline",
    transmission: "CVT",
    condition: "Fair",
    askingPrice: 2800000,
    aiPriceRange: {
      lowerBound: 2500000,
      upperBound: 2800000,
      confidence: 0.78
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    priceReason: "Budget-friendly option with decent features for the price",
    aiData: {
      featuresDetected: ["Budget friendly", "Decent features", "Functional condition"],
      imageAnalysis: "Budget vehicle in fair condition"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1549399904-5a5e0c4c1e7b?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Karachi",
      country: "Pakistan",
      coordinates: { lat: 24.8607, lng: 67.0011 }
    },
    inspectionReports: [],
    seller: {
      id: 16,
      name: "Tariq Hussain",
      email: "tariq.hussain@email.com",
      phone: "+92-314-5678901",
      role: "user"
    },
    description: "Budget-friendly Nissan Sentra with decent features and reliable performance.",
    createdAt: "2023-12-10",
    updatedAt: "2023-12-10"
  },
  {
    id: 16,
    sellerId: 17,
    title: "Subaru Outback 2020 - Adventure Ready",
    brand: "Subaru",
    model: "Outback",
    year: 2020,
    mileage: 38000,
    fuelType: "Gasoline",
    transmission: "Automatic",
    condition: "Very Good",
    askingPrice: 6200000,
    aiPriceRange: {
      lowerBound: 5800000,
      upperBound: 6200000,
      confidence: 0.89
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    priceReason: "All-wheel drive capability and adventure-ready features",
    aiData: {
      featuresDetected: ["AWD capability", "Adventure features", "Well maintained"],
      imageAnalysis: "Adventure vehicle in very good condition"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1494905998402-395d579af36f?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Lahore",
      country: "Pakistan",
      coordinates: { lat: 31.5204, lng: 74.3587 }
    },
    inspectionReports: [],
    seller: {
      id: 17,
      name: "Ahmad Raza",
      email: "ahmad.raza@email.com",
      phone: "+92-315-6789012",
      role: "user"
    },
    description: "Adventure-ready Subaru Outback with all-wheel drive and rugged capabilities.",
    createdAt: "2023-12-08",
    updatedAt: "2023-12-08"
  },
  {
    id: 17,
    sellerId: 18,
    title: "Chevrolet Cruze 2019 - American Style",
    brand: "Chevrolet",
    model: "Cruze",
    year: 2019,
    mileage: 45000,
    fuelType: "Gasoline",
    transmission: "Automatic",
    condition: "Good",
    askingPrice: 3200000,
    aiPriceRange: {
      lowerBound: 2900000,
      upperBound: 3200000,
      confidence: 0.81
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    priceReason: "American styling with good performance and features",
    aiData: {
      featuresDetected: ["American styling", "Good performance", "Decent features"],
      imageAnalysis: "American vehicle in good condition"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1553440569-bcc63803a83d?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Islamabad",
      country: "Pakistan",
      coordinates: { lat: 33.6844, lng: 73.0479 }
    },
    inspectionReports: [],
    seller: {
      id: 18,
      name: "Fahad Sheikh",
      email: "fahad.sheikh@email.com",
      phone: "+92-316-7890123",
      role: "user"
    },
    description: "American-styled Chevrolet Cruze with good performance and modern features.",
    createdAt: "2023-12-05",
    updatedAt: "2023-12-05"
  },
  {
    id: 18,
    sellerId: 19,
    title: "Lexus ES 2020 - Luxury Comfort",
    brand: "Lexus",
    model: "ES",
    year: 2020,
    mileage: 30000,
    fuelType: "Gasoline",
    transmission: "Automatic",
    condition: "Excellent",
    askingPrice: 8800000,
    aiPriceRange: {
      lowerBound: 8300000,
      upperBound: 8800000,
      confidence: 0.91
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    priceReason: "Luxury comfort with Lexus reliability and premium features",
    aiData: {
      featuresDetected: ["Luxury comfort", "Premium features", "Excellent condition"],
      imageAnalysis: "Luxury vehicle in excellent condition"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Rawalpindi",
      country: "Pakistan",
      coordinates: { lat: 33.5651, lng: 73.0169 }
    },
    inspectionReports: [],
    seller: {
      id: 19,
      name: "Hina Khan",
      email: "hina.khan@email.com",
      phone: "+92-317-8901234",
      role: "dealer"
    },
    description: "Luxury Lexus ES with premium comfort and advanced technology features.",
    createdAt: "2023-12-03",
    updatedAt: "2023-12-03"
  },
  {
    id: 19,
    sellerId: 20,
    title: "Volvo XC60 2019 - Safety First",
    brand: "Volvo",
    model: "XC60",
    year: 2019,
    mileage: 50000,
    fuelType: "Gasoline",
    transmission: "Automatic",
    condition: "Very Good",
    askingPrice: 7500000,
    aiPriceRange: {
      lowerBound: 7000000,
      upperBound: 7500000,
      confidence: 0.87
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    priceReason: "Top safety ratings and premium Swedish engineering",
    aiData: {
      featuresDetected: ["Top safety", "Premium engineering", "Well maintained"],
      imageAnalysis: "Premium SUV in very good condition"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1494905998402-395d579af36f?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Faisalabad",
      country: "Pakistan",
      coordinates: { lat: 31.4504, lng: 73.1350 }
    },
    inspectionReports: [],
    seller: {
      id: 20,
      name: "Usman Ali",
      email: "usman.ali@email.com",
      phone: "+92-318-9012345",
      role: "user"
    },
    description: "Safety-focused Volvo XC60 with top safety ratings and premium features.",
    createdAt: "2023-12-01",
    updatedAt: "2023-12-01"
  },
  {
    id: 20,
    sellerId: 21,
    title: "Infiniti Q50 2020 - Performance Luxury",
    brand: "Infiniti",
    model: "Q50",
    year: 2020,
    mileage: 35000,
    fuelType: "Gasoline",
    transmission: "Automatic",
    condition: "Excellent",
    askingPrice: 8200000,
    aiPriceRange: {
      lowerBound: 7700000,
      upperBound: 8200000,
      confidence: 0.90
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    priceReason: "Performance luxury with powerful engine and premium features",
    aiData: {
      featuresDetected: ["Performance luxury", "Powerful engine", "Premium features"],
      imageAnalysis: "Performance luxury vehicle in excellent condition"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Multan",
      country: "Pakistan",
      coordinates: { lat: 30.1575, lng: 71.5249 }
    },
    inspectionReports: [],
    seller: {
      id: 21,
      name: "Zara Ahmed",
      email: "zara.ahmed@email.com",
      phone: "+92-319-0123456",
      role: "dealer"
    },
    description: "Performance luxury Infiniti Q50 with powerful engine and advanced features.",
    createdAt: "2023-11-28",
    updatedAt: "2023-11-28"
  },
  {
    id: 21,
    sellerId: 22,
    title: "Acura TLX 2019 - Precision Crafted",
    brand: "Acura",
    model: "TLX",
    year: 2019,
    mileage: 42000,
    fuelType: "Gasoline",
    transmission: "Automatic",
    condition: "Very Good",
    askingPrice: 6800000,
    aiPriceRange: {
      lowerBound: 6300000,
      upperBound: 6800000,
      confidence: 0.86
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    priceReason: "Precision engineering with Acura's signature performance",
    aiData: {
      featuresDetected: ["Precision engineering", "Performance features", "Well crafted"],
      imageAnalysis: "Precision vehicle in very good condition"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1553440569-bcc63803a83d?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Peshawar",
      country: "Pakistan",
      coordinates: { lat: 34.0151, lng: 71.5249 }
    },
    inspectionReports: [],
    seller: {
      id: 22,
      name: "Kamran Butt",
      email: "kamran.butt@email.com",
      phone: "+92-320-1234567",
      role: "user"
    },
    description: "Precision-crafted Acura TLX with signature performance and luxury features.",
    createdAt: "2023-11-25",
    updatedAt: "2023-11-25"
  },
  {
    id: 22,
    sellerId: 23,
    title: "Genesis G80 2021 - Korean Luxury",
    brand: "Genesis",
    model: "G80",
    year: 2021,
    mileage: 20000,
    fuelType: "Gasoline",
    transmission: "Automatic",
    condition: "Excellent",
    askingPrice: 9200000,
    aiPriceRange: {
      lowerBound: 8700000,
      upperBound: 9200000,
      confidence: 0.93
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    priceReason: "Korean luxury with cutting-edge technology and premium materials",
    aiData: {
      featuresDetected: ["Korean luxury", "Cutting-edge tech", "Premium materials"],
      imageAnalysis: "Luxury vehicle in excellent condition"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Quetta",
      country: "Pakistan",
      coordinates: { lat: 30.1798, lng: 66.9750 }
    },
    inspectionReports: [],
    seller: {
      id: 23,
      name: "Naveed Khan",
      email: "naveed.khan@email.com",
      phone: "+92-321-2345678",
      role: "dealer"
    },
    description: "Korean luxury Genesis G80 with cutting-edge technology and premium features.",
    createdAt: "2023-11-22",
    updatedAt: "2023-11-22"
  },
  {
    id: 23,
    sellerId: 24,
    title: "Jaguar XE 2020 - British Elegance",
    brand: "Jaguar",
    model: "XE",
    year: 2020,
    mileage: 38000,
    fuelType: "Gasoline",
    transmission: "Automatic",
    condition: "Very Good",
    askingPrice: 7800000,
    aiPriceRange: {
      lowerBound: 7300000,
      upperBound: 7800000,
      confidence: 0.88
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    priceReason: "British elegance with sporty performance and luxury features",
    aiData: {
      featuresDetected: ["British elegance", "Sporty performance", "Luxury features"],
      imageAnalysis: "Elegant vehicle in very good condition"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Karachi",
      country: "Pakistan",
      coordinates: { lat: 24.8607, lng: 67.0011 }
    },
    inspectionReports: [],
    seller: {
      id: 24,
      name: "Sadia Malik",
      email: "sadia.malik@email.com",
      phone: "+92-322-3456789",
      role: "user"
    },
    description: "British elegance Jaguar XE with sporty performance and luxury features.",
    createdAt: "2023-11-20",
    updatedAt: "2023-11-20"
  },
  {
    id: 24,
    sellerId: 25,
    title: "Land Rover Discovery Sport 2019 - Adventure SUV",
    brand: "Land Rover",
    model: "Discovery Sport",
    year: 2019,
    mileage: 55000,
    fuelType: "Gasoline",
    transmission: "Automatic",
    condition: "Good",
    askingPrice: 8500000,
    aiPriceRange: {
      lowerBound: 8000000,
      upperBound: 8500000,
      confidence: 0.84
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    priceReason: "Adventure-ready SUV with off-road capabilities and premium features",
    aiData: {
      featuresDetected: ["Adventure ready", "Off-road capable", "Premium features"],
      imageAnalysis: "Adventure SUV in good condition"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1494905998402-395d579af36f?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Lahore",
      country: "Pakistan",
      coordinates: { lat: 31.5204, lng: 74.3587 }
    },
    inspectionReports: [],
    seller: {
      id: 25,
      name: "Waseem Ali",
      email: "waseem.ali@email.com",
      phone: "+92-323-4567890",
      role: "dealer"
    },
    description: "Adventure-ready Land Rover Discovery Sport with off-road capabilities.",
    createdAt: "2023-11-18",
    updatedAt: "2023-11-18"
  },
  {
    id: 25,
    sellerId: 26,
    title: "Porsche Macan 2020 - Sports SUV",
    brand: "Porsche",
    model: "Macan",
    year: 2020,
    mileage: 30000,
    fuelType: "Gasoline",
    transmission: "Automatic",
    condition: "Excellent",
    askingPrice: 12000000,
    aiPriceRange: {
      lowerBound: 11500000,
      upperBound: 12000000,
      confidence: 0.94
    },
    videoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    priceReason: "Sports SUV with Porsche performance and luxury features",
    aiData: {
      featuresDetected: ["Sports performance", "Porsche luxury", "Excellent condition"],
      imageAnalysis: "Sports SUV in excellent condition"
    },
    status: "active",
    views: Math.floor(Math.random() * 200) + 20,
    averageRating: Math.round((Math.random() * 2 + 3) * 10) / 10,
    totalReviews: Math.floor(Math.random() * 15) + 1,
    images: [
      "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=400&h=300&fit=crop",
      "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=400&h=300&fit=crop"
    ],
    location: {
      city: "Islamabad",
      country: "Pakistan",
      coordinates: { lat: 33.6844, lng: 73.0479 }
    },
    inspectionReports: [],
    seller: {
      id: 26,
      name: "Aamir Sheikh",
      email: "aamir.sheikh@email.com",
      phone: "+92-324-5678901",
      role: "dealer"
    },
    description: "Sports SUV Porsche Macan with exceptional performance and luxury features.",
    createdAt: "2023-11-15",
    updatedAt: "2023-11-15"
  }*/
];

// Mock user data
export const mockUsers = [
  {
    id: 1,
    fullName: "Demo User",
    email: "demo@example.com",
    password: "password123",
    role: "user",
    phone: "+92-300-0000000",
    address: "Karachi, Pakistan",
    profileImage: null,
    favorites: [],
    createdAt: "2024-01-01",
    updatedAt: "2024-01-01"
  },
  {
    id: 2,
    fullName: "Ahmed Khan",
    email: "ahmed.khan@email.com",
    password: "password123",
    role: "user",
    phone: "+92-300-1234567",
    address: "Karachi, Pakistan",
    profileImage: null,
    favorites: [],
    createdAt: "2024-01-01",
    updatedAt: "2024-01-01"
  }
];

// Mock transactions data
export const mockTransactions = [];

// Mock API functions
export const mockAPI = {
  // Get all car listings
  getListings: () => Promise.resolve(mockCarListings),
  
  // Get single listing by ID
  getListing: (id) => {
    const listing = mockCarListings.find(l => l.id === parseInt(id));
    return Promise.resolve(listing);
  },
  
  // Get single listing by ID (alias for compatibility)
  getListingById: (id) => {
    const listing = mockCarListings.find(l => l.id === parseInt(id));
    return listing;
  },
  
  // Create new listing (mock)
  createListing: (listingData) => {
    const confidence = 0.75 + Math.random() * 0.2; // 75-95% confidence
    const lowerBound = Math.floor(listingData.askingPrice * 0.85);
    const upperBound = Math.floor(listingData.askingPrice * 1.05);
    
    const newListing = {
      id: mockCarListings.length + 1,
      sellerId: 1, // Demo user
      status: "active",
      views: 0,
      averageRating: 0,
      totalReviews: 0,
      aiPriceRange: {
        lowerBound: lowerBound,
        upperBound: upperBound,
        confidence: confidence
      },
      aiData: {
        featuresDetected: ["AI analysis pending"],
        imageAnalysis: "Analysis will be completed after image processing"
      },
      inspectionReports: [],
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      ...listingData
    };
    mockCarListings.unshift(newListing);
    return Promise.resolve(newListing);
  },
  
  // Mock AI price prediction
  predictPrice: (listingData) => {
    const basePrice = listingData.askingPrice;
    const confidence = 0.75 + Math.random() * 0.2;
    const lowerBound = Math.floor(basePrice * 0.85);
    const upperBound = Math.floor(basePrice * 1.05);
    
    return Promise.resolve({
      aiPriceRange: {
        lowerBound: lowerBound,
        upperBound: upperBound,
        confidence: confidence
      },
      aiData: {
        featuresDetected: ["Minor wear visible", "Good overall condition"],
        imageAnalysis: "Vehicle appears in good condition based on images"
      }
    });
  },
  
  // Mock authentication
  login: (email, password) => {
    const user = mockUsers.find(u => u.email === email && u.password === password);
    return user ? Promise.resolve(user) : Promise.reject(new Error('Invalid credentials'));
  },
  
  // Mock registration
  register: (userData) => {
    const newUser = {
      id: mockUsers.length + 1,
      role: "user",
      phone: "",
      address: "",
      profileImage: null,
      favorites: [],
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      ...userData
    };
    mockUsers.push(newUser);
    return Promise.resolve(newUser);
  },

  // Mock booking system
  createBooking: (bookingData) => {
    const newTransaction = {
      id: mockTransactions.length + 1,
      status: "pending",
      paymentStatus: "pending",
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      ...bookingData
    };
    mockTransactions.push(newTransaction);
    return Promise.resolve(newTransaction);
  }
};
