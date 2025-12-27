// Sample product data
export const sampleProducts = [
  {
    id: 1,
    name: "Premium Wireless Headphones",
    price: 299.99,
    salePrice: 249.99,
    image: "/src/assets/headphones.jpg",
    category: "Electronics",
    rating: 4.8,
    reviewCount: 124,
    description: "High-quality wireless headphones with noise cancellation and premium sound quality.",
    inStock: true,
    featured: true
  },
  {
    id: 2,
    name: "Smart Fitness Watch",
    price: 199.99,
    image: "/src/assets/smartwatch.jpg",
    category: "Electronics",
    rating: 4.6,
    reviewCount: 89,
    description: "Advanced fitness tracking with heart rate monitoring and GPS.",
    inStock: true,
    featured: true
  },
  {
    id: 3,
    name: "Designer Leather Jacket",
    price: 449.99,
    salePrice: 359.99,
    image: "/src/assets/leather-jacket.jpg",
    category: "Fashion",
    rating: 4.9,
    reviewCount: 67,
    description: "Premium leather jacket with modern design and superior craftsmanship.",
    inStock: true,
    featured: true
  },
  {
    id: 4,
    name: "Professional Camera Lens",
    price: 899.99,
    image: "/src/assets/camera-lens.jpg",
    category: "Photography",
    rating: 4.7,
    reviewCount: 45,
    description: "High-performance camera lens for professional photography.",
    inStock: true,
    featured: false
  },
  {
    id: 5,
    name: "Luxury Skincare Set",
    price: 129.99,
    salePrice: 99.99,
    image: "/src/assets/skincare-set.jpg",
    category: "Beauty",
    rating: 4.5,
    reviewCount: 156,
    description: "Complete skincare routine with premium natural ingredients.",
    inStock: true,
    featured: true
  },
  {
    id: 6,
    name: "Gaming Mechanical Keyboard",
    price: 179.99,
    image: "/src/assets/gaming-keyboard.jpg",
    category: "Electronics",
    rating: 4.8,
    reviewCount: 203,
    description: "RGB mechanical keyboard designed for gaming enthusiasts.",
    inStock: true,
    featured: false
  },
  {
    id: 7,
    name: "Minimalist Desk Lamp",
    price: 89.99,
    image: "/src/assets/desk-lamp.jpg",
    category: "Home & Garden",
    rating: 4.4,
    reviewCount: 78,
    description: "Modern LED desk lamp with adjustable brightness and color temperature.",
    inStock: true,
    featured: true
  },
  {
    id: 8,
    name: "Organic Coffee Beans",
    price: 24.99,
    image: "/src/assets/coffee-beans.jpg",
    category: "Food & Beverage",
    rating: 4.6,
    reviewCount: 234,
    description: "Premium organic coffee beans sourced from sustainable farms.",
    inStock: true,
    featured: false
  }
];

// Sample categories
export const sampleCategories = [
  {
    id: 1,
    name: "Electronics",
    icon: "📱",
    description: "Latest gadgets and tech accessories",
    productCount: 156,
    image: "/src/assets/category-electronics.jpg"
  },
  {
    id: 2,
    name: "Fashion",
    icon: "👕",
    description: "Trendy clothing and accessories",
    productCount: 289,
    image: "/src/assets/category-fashion.jpg"
  },
  {
    id: 3,
    name: "Home & Garden",
    icon: "🏠",
    description: "Everything for your home and garden",
    productCount: 134,
    image: "/src/assets/category-home.jpg"
  },
  {
    id: 4,
    name: "Beauty",
    icon: "💄",
    description: "Skincare, makeup, and beauty products",
    productCount: 98,
    image: "/src/assets/category-beauty.jpg"
  },
  {
    id: 5,
    name: "Sports & Fitness",
    icon: "⚽",
    description: "Sports equipment and fitness gear",
    productCount: 167,
    image: "/src/assets/category-sports.jpg"
  },
  {
    id: 6,
    name: "Food & Beverage",
    icon: "🍕",
    description: "Gourmet food and premium beverages",
    productCount: 78,
    image: "/src/assets/category-food.jpg"
  }
];

// Sample hero slides
export const heroSlides = [
  {
    id: 1,
    title: "Summer Sale",
    subtitle: "Up to 50% Off",
    description: "Discover amazing deals on your favorite products",
    image: "/src/assets/hero-slide-1.jpg",
    buttonText: "Shop Now",
    buttonLink: "/products?sale=true"
  },
  {
    id: 2,
    title: "New Arrivals",
    subtitle: "Fresh & Trendy",
    description: "Check out the latest additions to our collection",
    image: "/src/assets/hero-slide-2.jpg",
    buttonText: "Explore",
    buttonLink: "/products?new=true"
  },
  {
    id: 3,
    title: "Premium Quality",
    subtitle: "Luxury Collection",
    description: "Experience the finest products with exceptional quality",
    image: "/src/assets/hero-slide-3.jpg",
    buttonText: "View Collection",
    buttonLink: "/products?premium=true"
  }
];

// Sample user data
export const sampleUser = {
  id: 1,
  firstName: "John",
  lastName: "Doe",
  email: "john.doe@example.com",
  avatar: "/src/assets/default-avatar.png",
  phone: "+1 (555) 123-4567",
  dateOfBirth: "1990-05-15",
  gender: "Male",
  address: {
    street: "123 Main Street",
    city: "New York",
    state: "NY",
    zipCode: "10001",
    country: "United States"
  },
  preferences: {
    newsletter: true,
    smsNotifications: false,
    emailNotifications: true
  },
  memberSince: "2023-03-15"
};

// Sample order history
export const sampleOrders = [
  {
    id: "ORD-2024-001",
    date: "2024-01-20",
    status: "Delivered",
    total: 549.98,
    items: [
      { product: sampleProducts[0], quantity: 1, price: 249.99 },
      { product: sampleProducts[4], quantity: 3, price: 99.99 }
    ],
    shippingAddress: "123 Main Street, New York, NY 10001",
    trackingNumber: "TRK123456789"
  },
  {
    id: "ORD-2024-002",
    date: "2024-01-15",
    status: "Shipped",
    total: 359.99,
    items: [
      { product: sampleProducts[2], quantity: 1, price: 359.99 }
    ],
    shippingAddress: "123 Main Street, New York, NY 10001",
    trackingNumber: "TRK987654321"
  },
  {
    id: "ORD-2024-003",
    date: "2024-01-10",
    status: "Processing",
    total: 289.98,
    items: [
      { product: sampleProducts[1], quantity: 1, price: 199.99 },
      { product: sampleProducts[6], quantity: 1, price: 89.99 }
    ],
    shippingAddress: "123 Main Street, New York, NY 10001",
    trackingNumber: null
  },
  {
    id: "ORD-2023-045",
    date: "2023-12-28",
    status: "Delivered",
    total: 179.99,
    items: [
      { product: sampleProducts[5], quantity: 1, price: 179.99 }
    ],
    shippingAddress: "123 Main Street, New York, NY 10001",
    trackingNumber: "TRK456789123"
  },
  {
    id: "ORD-2023-044",
    date: "2023-12-15",
    status: "Cancelled",
    total: 24.99,
    items: [
      { product: sampleProducts[7], quantity: 1, price: 24.99 }
    ],
    shippingAddress: "123 Main Street, New York, NY 10001",
    trackingNumber: null
  }
];

// Sample wishlist
export const sampleWishlist = [
  {
    id: 1,
    product: sampleProducts[3],
    dateAdded: "2024-01-18"
  },
  {
    id: 2,
    product: sampleProducts[5],
    dateAdded: "2024-01-12"
  },
  {
    id: 3,
    product: sampleProducts[7],
    dateAdded: "2024-01-08"
  }
];

// Sample cart data
export const sampleCart = [
  {
    id: 1,
    product: sampleProducts[0],
    quantity: 1,
    selectedSize: "M",
    selectedColor: "Black"
  },
  {
    id: 2,
    product: sampleProducts[2],
    quantity: 2,
    selectedSize: "L",
    selectedColor: "Brown"
  }
];

// Sample admin stats
export const adminStats = {
  totalUsers: 1247,
  totalProducts: 856,
  totalOrders: 2341,
  totalSales: 125847.50,
  monthlyGrowth: {
    users: 12.5,
    products: 8.3,
    orders: 15.7,
    sales: 23.4
  }
};


// Sample sales chart data
export const salesChartData = [
  { month: 'Jan', sales: 12500, orders: 145, users: 89 },
  { month: 'Feb', sales: 15200, orders: 178, users: 112 },
  { month: 'Mar', sales: 18900, orders: 203, users: 134 },
  { month: 'Apr', sales: 16700, orders: 189, users: 98 },
  { month: 'May', sales: 21300, orders: 234, users: 156 },
  { month: 'Jun', sales: 19800, orders: 221, users: 143 },
  { month: 'Jul', sales: 23400, orders: 267, users: 178 },
  { month: 'Aug', sales: 25100, orders: 289, users: 192 },
  { month: 'Sep', sales: 22800, orders: 256, users: 167 },
  { month: 'Oct', sales: 26900, orders: 301, users: 203 },
  { month: 'Nov', sales: 29500, orders: 334, users: 234 },
  { month: 'Dec', sales: 32100, orders: 367, users: 267 }
];

// Sample admin users data
export const adminUsers = [
  {
    id: 1,
    name: 'John Doe',
    email: 'john.doe@example.com',
    role: 'Customer',
    status: 'Active',
    joinDate: '2023-03-15',
    lastLogin: '2024-01-20',
    orders: 12,
    totalSpent: 1299.99,
    avatar: '/src/assets/default-avatar.png'
  },
  {
    id: 2,
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    role: 'Customer',
    status: 'Active',
    joinDate: '2023-05-22',
    lastLogin: '2024-01-19',
    orders: 8,
    totalSpent: 899.50,
    avatar: '/src/assets/default-avatar.png'
  },
  {
    id: 3,
    name: 'Mike Johnson',
    email: 'mike.johnson@example.com',
    role: 'Admin',
    status: 'Active',
    joinDate: '2022-01-10',
    lastLogin: '2024-01-20',
    orders: 0,
    totalSpent: 0,
    avatar: '/src/assets/default-avatar.png'
  },
  {
    id: 4,
    name: 'Sarah Wilson',
    email: 'sarah.wilson@example.com',
    role: 'Customer',
    status: 'Blocked',
    joinDate: '2023-08-14',
    lastLogin: '2024-01-10',
    orders: 3,
    totalSpent: 299.99,
    avatar: '/src/assets/default-avatar.png'
  },
  {
    id: 5,
    name: 'David Brown',
    email: 'david.brown@example.com',
    role: 'Moderator',
    status: 'Active',
    joinDate: '2022-11-05',
    lastLogin: '2024-01-18',
    orders: 5,
    totalSpent: 649.75,
    avatar: '/src/assets/default-avatar.png'
  }
];

// Sample admin orders data
export const adminOrders = [
  {
    id: 'ORD-2024-001',
    customer: 'John Doe',
    customerEmail: 'john.doe@example.com',
    date: '2024-01-20',
    status: 'Delivered',
    total: 549.98,
    items: 4,
    paymentMethod: 'Credit Card',
    shippingAddress: '123 Main Street, New York, NY 10001'
  },
  {
    id: 'ORD-2024-002',
    customer: 'Jane Smith',
    customerEmail: 'jane.smith@example.com',
    date: '2024-01-19',
    status: 'Shipped',
    total: 359.99,
    items: 2,
    paymentMethod: 'PayPal',
    shippingAddress: '456 Oak Avenue, Los Angeles, CA 90210'
  },
  {
    id: 'ORD-2024-003',
    customer: 'Mike Johnson',
    customerEmail: 'mike.johnson@example.com',
    date: '2024-01-18',
    status: 'Processing',
    total: 289.98,
    items: 3,
    paymentMethod: 'Credit Card',
    shippingAddress: '789 Pine Street, Chicago, IL 60601'
  },
  {
    id: 'ORD-2024-004',
    customer: 'Sarah Wilson',
    customerEmail: 'sarah.wilson@example.com',
    date: '2024-01-17',
    status: 'Pending',
    total: 179.99,
    items: 1,
    paymentMethod: 'Bank Transfer',
    shippingAddress: '321 Elm Drive, Miami, FL 33101'
  },
  {
    id: 'ORD-2024-005',
    customer: 'David Brown',
    customerEmail: 'david.brown@example.com',
    date: '2024-01-16',
    status: 'Cancelled',
    total: 24.99,
    items: 1,
    paymentMethod: 'Credit Card',
    shippingAddress: '654 Maple Lane, Seattle, WA 98101'
  }
];

// Sample recent activities for admin dashboard
export const recentActivities = [
  {
    id: 1,
    type: 'order',
    message: 'New order #ORD-2024-001 placed by John Doe',
    timestamp: '2024-01-20T10:30:00Z',
    icon: 'ShoppingBag'
  },
  {
    id: 2,
    type: 'user',
    message: 'New user Jane Smith registered',
    timestamp: '2024-01-20T09:15:00Z',
    icon: 'UserPlus'
  },
  {
    id: 3,
    type: 'product',
    message: 'Product "Premium Headphones" updated',
    timestamp: '2024-01-20T08:45:00Z',
    icon: 'Package'
  },
  {
    id: 4,
    type: 'payment',
    message: 'Payment of $549.98 received',
    timestamp: '2024-01-20T08:20:00Z',
    icon: 'CreditCard'
  },
  {
    id: 5,
    type: 'review',
    message: 'New 5-star review for "Smart Fitness Watch"',
    timestamp: '2024-01-20T07:55:00Z',
    icon: 'Star'
  }
];

