// Real business data, live menu prices (from shivalaybeohari.in), and verified assets
export const BUSINESS_INFO = {
  name: 'Shivalaya Hotel & Restaurant',
  shortName: 'Shivalaya',
  address: 'Sukha Road, Infront Of Civil Hospital, Beohari, Madhya Pradesh 484774',
  phoneDisplay: '+91 90096 01726',
  phoneHref: 'tel:+919009601726',
  hours: 'Hotel: 24x7 · Restaurant: 8:00 AM – 11:00 PM',
  hotelHours: 'Open 24×7 · Round-the-clock Reception & Room Service',
  restaurantHours: '8:00 AM – 11:00 PM Daily',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Shivalaya+Hotel+Restaurant+Beohari',
  mapsEmbedUrl: 'https://maps.google.com/maps?q=24.029077,81.372199&z=16&output=embed',
  freeDeliveryThreshold: 499,
  deliveryFee: 40
};

export const MENU_CATEGORIES = ['All', 'Starters', 'Mains', 'Breads', 'Thalis'];

export const MENU_ITEMS = [
  // Starters (exact live prices from shivalaybeohari.in)
  {
    id: 1,
    name: 'Hara Bhara Kabab',
    category: 'Starters',
    price: 180,
    unit: '1 plate',
    description: 'Crisp spinach, green peas, and roasted chana patties finished on the tawa with mint chutney.',
    image: './assets/food/hara-bhara-kabab.jpg',
    popular: true
  },
  {
    id: 2,
    name: 'Chilli Paneer',
    category: 'Starters',
    price: 180,
    unit: '1 plate',
    description: 'Fresh cottage cheese cubes tossed with crisp bell peppers, spring onion, and a smoky soy-garlic glaze.',
    image: './assets/food/chilli-paneer.jpg',
    popular: true
  },
  {
    id: 8,
    name: 'Veg Cutlet',
    category: 'Starters',
    price: 140,
    unit: '1 plate',
    description: 'Golden-crusted spiced vegetable and potato medallions served hot with tamarind and coriander chutneys.',
    image: './assets/food/veg-cutlet.jpg'
  },
  {
    id: 11,
    name: 'Chana Roast',
    category: 'Starters',
    price: 120,
    unit: '1 plate',
    description: 'Slow-roasted chickpeas tossed in black pepper, dry mango, ginger juliennes, and fresh lime.',
    image: './assets/food/chana-roast.jpg'
  },

  // Mains (exact live prices from shivalaybeohari.in)
  {
    id: 92,
    name: 'Paneer Butter Masala',
    category: 'Mains',
    price: 240,
    unit: '1 plate',
    description: 'Velvety tomato-cashew makhani gravy simmered with butter, kasuri methi, and soft paneer cubes.',
    image: './assets/food/paneer-butter.jpg',
    popular: true
  },
  {
    id: 88,
    name: 'Kadhai Paneer',
    category: 'Mains',
    price: 250,
    unit: '1 plate',
    description: 'Paneer and crunchy capsicum cooked in freshly pounded coriander-red chilli masala in a heavy kadhai.',
    image: './assets/food/kadhai-paneer.jpg',
    popular: true
  },
  {
    id: 95,
    name: 'Paneer Lababdar',
    category: 'Mains',
    price: 230,
    unit: '1 plate',
    description: 'Rich slow-cooked onion-tomato masala enriched with grated paneer, cream, and warm cardamom.',
    image: './assets/food/paneer-lababdar.jpg'
  },
  {
    id: 96,
    name: 'Matar Paneer',
    category: 'Mains',
    price: 220,
    unit: '1 plate',
    description: 'Home-style cottage cheese and sweet green peas in a fragrant spiced tomato gravy.',
    image: './assets/food/matar-paneer.jpg'
  },
  {
    id: 91,
    name: 'Palak Paneer',
    category: 'Mains',
    price: 250,
    unit: '1 plate',
    description: 'Blanched farm spinach tempered with roasted garlic, cumin, and tender cottage cheese.',
    image: './assets/food/palak-paneer.jpg'
  },
  {
    id: 34,
    name: 'Daal Tadka',
    category: 'Mains',
    price: 150,
    unit: '1 bowl',
    description: 'Slow-simmered yellow lentils finished with a sizzling ghee tadka of cumin, garlic, and whole red chillies.',
    image: './assets/food/dal-tadka.jpg',
    popular: true
  },
  {
    id: 27,
    name: 'Aloo Dum Punjabi',
    category: 'Mains',
    price: 140,
    unit: '1 plate',
    description: 'Baby potatoes simmered gently in a spiced yogurt-tomato curry and finished with fresh coriander.',
    image: './assets/food/dum-aloo.jpg'
  },
  {
    id: 40,
    name: 'Veg Biryani',
    category: 'Mains',
    price: 170,
    unit: '1 plate',
    description: 'Long-grain basmati rice layered with spiced seasonal vegetables, mint, saffron aroma, and cool raita.',
    image: './assets/food/veg-biryani.jpg'
  },

  // Breads (exact live prices from shivalaybeohari.in)
  {
    id: 53,
    name: 'Butter Tawa Roti',
    category: 'Breads',
    price: 20,
    unit: '1 piece',
    description: 'Soft whole-wheat phulka puffed directly over the flame and brushed with pure butter.',
    image: './assets/food/tawa-roti.jpg'
  },
  {
    id: 52,
    name: 'Plain Tawa Roti',
    category: 'Breads',
    price: 20,
    unit: '1 piece',
    description: 'Light, everyday whole-wheat tawa roti rolled fresh to order for simple home-style dining.',
    image: './assets/food/tawa-roti.jpg'
  },
  {
    id: 50,
    name: 'Aloo Paratha',
    category: 'Breads',
    price: 50,
    unit: '1 piece',
    description: 'Flaky whole-wheat paratha stuffed with spiced mashed potato, green chilli, and coriander, served with curd.',
    image: './assets/food/aloo-paratha.jpg',
    popular: true
  },
  {
    id: 49,
    name: 'Paneer Paratha',
    category: 'Breads',
    price: 80,
    unit: '1 piece',
    description: 'Hearty tawa-griddled flatbread filled with crumbled fresh paneer, ajwain, and mild spices.',
    image: './assets/food/naan-roti.jpg'
  },

  // Thalis (exact live prices from shivalaybeohari.in)
  {
    id: 64,
    name: 'Special Thali',
    category: 'Thalis',
    price: 220,
    unit: '1 complete plate',
    description: 'Signature paneer sabzi, seasonal veg, daal tadka, jeera rice, 4 butter rotis, raita, papad, salad & sweet.',
    image: './assets/food/special-thali.jpg',
    popular: true
  },
  {
    id: 63,
    name: 'Veg Thali',
    category: 'Thalis',
    price: 150,
    unit: '1 complete plate',
    description: 'Wholesome daily platter with seasonal sabzi, daal fry, steamed rice, 4 tawa rotis, salad, and pickle.',
    image: './assets/food/veg-thali.jpg'
  }
];

export const ROOMS = [
  {
    id: 'deluxe-ac',
    name: 'Deluxe AC Room',
    category: 'Solo & Couple Stay',
    size: '220 sq.ft',
    price: 1499,
    maxGuests: 2,
    availableCount: 4,
    image: './assets/rooms/deluxe-room.jpg',
    description: 'Quiet, sunlit room with crisp cotton linen, split AC, work desk, and direct room-service dining from our kitchen.',
    amenities: ['Split AC', '24×7 Room Service', 'Attached Bath', 'Free Wi-Fi']
  },
  {
    id: 'executive-double',
    name: 'Executive Double Room',
    category: 'Business & Transit',
    size: '275 sq.ft',
    price: 1899,
    maxGuests: 3,
    availableCount: 3,
    image: './assets/rooms/executive-room.jpg',
    description: 'Spacious double-bed accommodation crafted for highway travellers and visiting professionals seeking restful quiet.',
    amenities: ['King Bed', 'Split AC', 'Tea & Kettle', '24×7 Front Desk', 'Free Parking']
  },
  {
    id: 'family-suite',
    name: 'Shivalaya Family Suite',
    category: 'Family & Group Stay',
    size: '380 sq.ft',
    price: 2599,
    maxGuests: 4,
    availableCount: 2,
    image: './assets/rooms/family-suite.jpg',
    description: 'Generous family suite with warm seating alcove, extra bedding option, and priority in-room thali service.',
    amenities: ['Up to 4 Guests', 'Sitting Lounge', 'Split AC', 'Hot Water 24×7', 'In-Room Dining']
  }
];
