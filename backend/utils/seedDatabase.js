import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import connectDB from '../config/database.js';

// Import models
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Wishlist from '../models/Wishlist.js';

dotenv.config();

// Sample data
const sampleCategories = [
  {
    name: 'Electronics',
    description: 'Latest gadgets and tech accessories',
    icon: '📱',
    image: '/src/assets/category-electronics.jpg',
    isActive: true,
    sortOrder: 1
  },
  {
    name: 'Fashion',
    description: 'Trendy clothing and accessories',
    icon: '👕',
    image: '/src/assets/category-fashion.jpg',
    isActive: true,
    sortOrder: 2
  },
  {
    name: 'Home & Garden',
    description: 'Everything for your home and garden',
    icon: '🏠',
    image: '/src/assets/category-home.jpg',
    isActive: true,
    sortOrder: 3
  },
  {
    name: 'Beauty',
    description: 'Skincare, makeup, and beauty products',
    icon: '💄',
    image: '/src/assets/category-beauty.jpg',
    isActive: true,
    sortOrder: 4
  },
  {
    name: 'Sports & Fitness',
    description: 'Sports equipment and fitness gear',
    icon: '⚽',
    image: '/src/assets/category-sports.jpg',
    isActive: true,
    sortOrder: 5
  },
  {
    name: 'Food & Beverage',
    description: 'Gourmet food and premium beverages',
    icon: '🍕',
    image: '/src/assets/category-food.jpg',
    isActive: true,
    sortOrder: 6
  }
];

const sampleProducts = [
  {
    name: 'Premium Wireless Headphones',
    description: 'High-quality wireless headphones with noise cancellation and premium sound quality.',
    price: 299.99,
    salePrice: 249.99,
    images: [
      { url: '/src/assets/headphones.jpg', alt: 'Premium Wireless Headphones', isPrimary: true }
    ],
    brand: 'AudioTech',
    sku: 'ATH-WH001',
    stock: 50,
    lowStockThreshold: 10,
    weight: 0.5,
    dimensions: { length: 20, width: 18, height: 8, unit: 'cm' },
    colors: [{ name: 'Black', hex: '#000000' }, { name: 'White', hex: '#FFFFFF' }],
    sizes: [{ name: 'One Size', stock: 50 }],
    features: ['Noise Cancellation', 'Wireless', 'Premium Sound', 'Long Battery Life'],
    specifications: {
      'Battery Life': '30 hours',
      'Connectivity': 'Bluetooth 5.0',
      'Driver Size': '40mm',
      'Frequency Response': '20Hz - 20kHz'
    },
    tags: ['headphones', 'wireless', 'premium', 'audio'],
    status: 'active',
    featured: true,
    isNew: true
  },
  {
    name: 'Smart Fitness Watch',
    description: 'Advanced fitness tracking with heart rate monitoring and GPS.',
    price: 199.99,
    images: [
      { url: '/src/assets/smartwatch.jpg', alt: 'Smart Fitness Watch', isPrimary: true }
    ],
    brand: 'FitTech',
    sku: 'FT-SW002',
    stock: 75,
    lowStockThreshold: 15,
    weight: 0.3,
    dimensions: { length: 4, width: 4, height: 1, unit: 'cm' },
    colors: [{ name: 'Black', hex: '#000000' }, { name: 'Silver', hex: '#C0C0C0' }],
    sizes: [{ name: 'One Size', stock: 75 }],
    features: ['Heart Rate Monitor', 'GPS', 'Water Resistant', 'Sleep Tracking'],
    specifications: {
      'Battery Life': '7 days',
      'Water Resistance': '5ATM',
      'Display': '1.4" AMOLED',
      'Sensors': 'Heart Rate, GPS, Accelerometer'
    },
    tags: ['smartwatch', 'fitness', 'health', 'tracking'],
    status: 'active',
    featured: true,
    isNew: true
  },
  {
    name: 'Designer Leather Jacket',
    description: 'Premium leather jacket with modern design and superior craftsmanship.',
    price: 449.99,
    salePrice: 359.99,
    images: [
      { url: '/src/assets/leather-jacket.jpg', alt: 'Designer Leather Jacket', isPrimary: true }
    ],
    brand: 'StyleCo',
    sku: 'SC-LJ003',
    stock: 25,
    lowStockThreshold: 5,
    weight: 1.2,
    dimensions: { length: 70, width: 50, height: 2, unit: 'cm' },
    colors: [{ name: 'Black', hex: '#000000' }, { name: 'Brown', hex: '#8B4513' }],
    sizes: [
      { name: 'S', stock: 5 },
      { name: 'M', stock: 8 },
      { name: 'L', stock: 7 },
      { name: 'XL', stock: 5 }
    ],
    features: ['Premium Leather', 'Modern Design', 'Comfortable Fit', 'Durable'],
    specifications: {
      'Material': '100% Genuine Leather',
      'Lining': 'Polyester',
      'Closure': 'Zipper',
      'Care': 'Professional Cleaning Only'
    },
    tags: ['jacket', 'leather', 'fashion', 'premium'],
    status: 'active',
    featured: true,
    isNew: false
  },
  {
    name: 'Luxury Skincare Set',
    description: 'Complete skincare routine with premium natural ingredients.',
    price: 129.99,
    salePrice: 99.99,
    images: [
      { url: '/src/assets/skincare-set.jpg', alt: 'Luxury Skincare Set', isPrimary: true }
    ],
    brand: 'BeautyLux',
    sku: 'BL-SS004',
    stock: 100,
    lowStockThreshold: 20,
    weight: 0.8,
    dimensions: { length: 25, width: 15, height: 10, unit: 'cm' },
    colors: [{ name: 'Natural', hex: '#F5F5DC' }],
    sizes: [{ name: 'Set', stock: 100 }],
    features: ['Natural Ingredients', 'Anti-Aging', 'Hydrating', 'Complete Set'],
    specifications: {
      'Volume': '150ml each',
      'Ingredients': 'Natural & Organic',
      'Skin Type': 'All Types',
      'Cruelty Free': 'Yes'
    },
    tags: ['skincare', 'beauty', 'natural', 'luxury'],
    status: 'active',
    featured: true,
    isNew: false
  },
  {
    name: 'Minimalist Desk Lamp',
    description: 'Modern LED desk lamp with adjustable brightness and color temperature.',
    price: 89.99,
    images: [
      { url: '/src/assets/desk-lamp.jpg', alt: 'Minimalist Desk Lamp', isPrimary: true }
    ],
    brand: 'HomeTech',
    sku: 'HT-DL005',
    stock: 60,
    lowStockThreshold: 12,
    weight: 1.5,
    dimensions: { length: 40, width: 20, height: 50, unit: 'cm' },
    colors: [{ name: 'White', hex: '#FFFFFF' }, { name: 'Black', hex: '#000000' }],
    sizes: [{ name: 'One Size', stock: 60 }],
    features: ['LED Technology', 'Adjustable Brightness', 'Color Temperature Control', 'Touch Control'],
    specifications: {
      'Power': '12W LED',
      'Brightness': '500-2000 lumens',
      'Color Temperature': '2700K-6500K',
      'Control': 'Touch & App'
    },
    tags: ['lamp', 'desk', 'LED', 'modern'],
    status: 'active',
    featured: true,
    isNew: true
  },
  {
    name: 'Organic Coffee Beans',
    description: 'Premium organic coffee beans sourced from sustainable farms.',
    price: 24.99,
    images: [
      { url: '/src/assets/coffee-beans.jpg', alt: 'Organic Coffee Beans', isPrimary: true }
    ],
    brand: 'CoffeeLux',
    sku: 'CL-CB006',
    stock: 200,
    lowStockThreshold: 40,
    weight: 0.5,
    dimensions: { length: 15, width: 10, height: 20, unit: 'cm' },
    colors: [{ name: 'Dark Roast', hex: '#8B4513' }],
    sizes: [{ name: '500g', stock: 200 }],
    features: ['Organic', 'Fair Trade', 'Premium Quality', 'Sustainable'],
    specifications: {
      'Origin': 'Ethiopia',
      'Roast': 'Dark',
      'Weight': '500g',
      'Certification': 'Organic & Fair Trade'
    },
    tags: ['coffee', 'organic', 'premium', 'sustainable'],
    status: 'active',
    featured: false,
    isNew: false
  }
];

const sampleUsers = [
  {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    password: 'password123',
    phone: '+1 (555) 123-4567',
    dateOfBirth: new Date('1990-05-15'),
    gender: 'Male',
    address: {
      street: '123 Main Street',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'United States'
    },
    preferences: {
      newsletter: true,
      smsNotifications: false,
      emailNotifications: true
    },
    role: 'customer',
    status: 'active',
    isEmailVerified: true
  },
  {
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane.smith@example.com',
    password: 'password123',
    phone: '+1 (555) 987-6543',
    dateOfBirth: new Date('1985-08-22'),
    gender: 'Female',
    address: {
      street: '456 Oak Avenue',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90210',
      country: 'United States'
    },
    preferences: {
      newsletter: true,
      smsNotifications: true,
      emailNotifications: true
    },
    role: 'customer',
    status: 'active',
    isEmailVerified: true
  },
  {
    firstName: 'Mike',
    lastName: 'Johnson',
    email: 'mike.johnson@example.com',
    password: 'admin123456',
    phone: '+1 (555) 456-7890',
    dateOfBirth: new Date('1980-12-10'),
    gender: 'Male',
    address: {
      street: '789 Pine Street',
      city: 'Chicago',
      state: 'IL',
      zipCode: '60601',
      country: 'United States'
    },
    preferences: {
      newsletter: false,
      smsNotifications: false,
      emailNotifications: true
    },
    role: 'admin',
    status: 'active',
    isEmailVerified: true
  },
  {
    firstName: 'Sarah',
    lastName: 'Wilson',
    email: 'sarah.wilson@example.com',
    password: 'password123',
    phone: '+1 (555) 321-0987',
    dateOfBirth: new Date('1992-03-18'),
    gender: 'Female',
    address: {
      street: '321 Elm Drive',
      city: 'Miami',
      state: 'FL',
      zipCode: '33101',
      country: 'United States'
    },
    preferences: {
      newsletter: true,
      smsNotifications: false,
      emailNotifications: false
    },
    role: 'customer',
    status: 'blocked',
    isEmailVerified: true
  },
  {
    firstName: 'David',
    lastName: 'Brown',
    email: 'david.brown@example.com',
    password: 'password123',
    phone: '+1 (555) 654-3210',
    dateOfBirth: new Date('1988-11-05'),
    gender: 'Male',
    address: {
      street: '654 Maple Lane',
      city: 'Seattle',
      state: 'WA',
      zipCode: '98101',
      country: 'United States'
    },
    preferences: {
      newsletter: false,
      smsNotifications: true,
      emailNotifications: true
    },
    role: 'moderator',
    status: 'active',
    isEmailVerified: true
  }
];

// Seeder function
const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Connect to database
    if (mongoose.connection.readyState !== 1) {
      await connectDB();
    }

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});
    await Cart.deleteMany({});
    await Wishlist.deleteMany({});
    console.log('📁 Creating categories...');
    const createdCategories = [];
    for (const category of sampleCategories) {
      const createdCategory = await Category.create(category);
      createdCategories.push(createdCategory);
    }
    console.log(`✅ Created ${createdCategories.length} categories`);

    // Create users
    console.log('👥 Creating users...');
    const createdUsers = await User.insertMany(sampleUsers);
    console.log(`✅ Created ${createdUsers.length} users`);

    // Create products
    console.log('📦 Creating products...');
    const productsWithCategories = sampleProducts.map((product, index) => ({
      ...product,
      category: createdCategories[index % createdCategories.length]._id
    }));
    const createdProducts = [];
    for (const product of productsWithCategories) {
      const createdProduct = await Product.create(product);
      createdProducts.push(createdProduct);
    }
    console.log(`✅ Created ${createdProducts.length} products`);

    // Update category product counts
    console.log('📊 Updating category product counts...');
    for (const category of createdCategories) {
      const productCount = await Product.countDocuments({ category: category._id });
      await Category.findByIdAndUpdate(category._id, { productCount });
    }

    // Create sample orders
    console.log('📋 Creating sample orders...');
    const sampleOrders = [
      {
        user: createdUsers[0]._id,
        items: [
          {
            product: createdProducts[0]._id,
            name: createdProducts[0].name,
            price: createdProducts[0].salePrice || createdProducts[0].price,
            quantity: 1,
            selectedSize: 'One Size',
            selectedColor: 'Black',
            image: createdProducts[0].images[0].url,
            sku: createdProducts[0].sku
          },
          {
            product: createdProducts[3]._id,
            name: createdProducts[3].name,
            price: createdProducts[3].salePrice || createdProducts[3].price,
            quantity: 2,
            selectedSize: 'Set',
            selectedColor: 'Natural',
            image: createdProducts[3].images[0].url,
            sku: createdProducts[3].sku
          }
        ],
        shippingAddress: {
          firstName: 'John',
          lastName: 'Doe',
          street: '123 Main Street',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'United States',
          phone: '+1 (555) 123-4567'
        },
        paymentMethod: {
          type: 'credit_card',
          details: {
            last4: '1234',
            brand: 'Visa'
          }
        },
        pricing: {
          subtotal: 349.97,
          tax: 35.00,
          shipping: 0,
          discount: 0,
          total: 384.97
        },
        status: 'delivered',
        tracking: {
          number: 'TRK123456789',
          carrier: 'FedEx',
          url: 'https://fedex.com/track/TRK123456789'
        },
        timeline: [
          {
            status: 'pending',
            timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
            note: 'Order placed'
          },
          {
            status: 'processing',
            timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
            note: 'Order confirmed and processing'
          },
          {
            status: 'shipped',
            timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
            note: 'Order shipped'
          },
          {
            status: 'delivered',
            timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
            note: 'Order delivered'
          }
        ],
        deliveredAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        user: createdUsers[1]._id,
        items: [
          {
            product: createdProducts[1]._id,
            name: createdProducts[1].name,
            price: createdProducts[1].price,
            quantity: 1,
            selectedSize: 'One Size',
            selectedColor: 'Black',
            image: createdProducts[1].images[0].url,
            sku: createdProducts[1].sku
          }
        ],
        shippingAddress: {
          firstName: 'Jane',
          lastName: 'Smith',
          street: '456 Oak Avenue',
          city: 'Los Angeles',
          state: 'CA',
          zipCode: '90210',
          country: 'United States',
          phone: '+1 (555) 987-6543'
        },
        paymentMethod: {
          type: 'paypal'
        },
        pricing: {
          subtotal: 199.99,
          tax: 20.00,
          shipping: 10.00,
          discount: 0,
          total: 229.99
        },
        status: 'shipped',
        tracking: {
          number: 'TRK987654321',
          carrier: 'UPS',
          url: 'https://ups.com/track/TRK987654321'
        },
        timeline: [
          {
            status: 'pending',
            timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
            note: 'Order placed'
          },
          {
            status: 'processing',
            timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
            note: 'Order confirmed and processing'
          },
          {
            status: 'shipped',
            timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
            note: 'Order shipped'
          }
        ]
      }
    ];

    const createdOrders = [];
    for (const order of sampleOrders) {
      const createdOrder = await Order.create(order);
      createdOrders.push(createdOrder);
    }
    console.log(`✅ Created ${createdOrders.length} orders`);

    // Create sample carts
    console.log('🛒 Creating sample carts...');
    const sampleCarts = [
      {
        user: createdUsers[0]._id,
        items: [
          {
            product: createdProducts[2]._id,
            quantity: 1,
            selectedSize: 'L',
            selectedColor: 'Black',
            price: createdProducts[2].salePrice || createdProducts[2].price,
            addedAt: new Date()
          }
        ]
      },
      {
        user: createdUsers[1]._id,
        items: [
          {
            product: createdProducts[4]._id,
            quantity: 2,
            selectedSize: 'One Size',
            selectedColor: 'White',
            price: createdProducts[4].price,
            addedAt: new Date()
          }
        ]
      }
    ];

    const createdCarts = await Cart.insertMany(sampleCarts);
    console.log(`✅ Created ${createdCarts.length} carts`);

    // Create sample wishlists
    console.log('❤️  Creating sample wishlists...');
    const sampleWishlists = [
      {
        user: createdUsers[0]._id,
        items: [
          {
            product: createdProducts[5]._id,
            addedAt: new Date(),
            notes: 'Want to try this coffee'
          }
        ]
      },
      {
        user: createdUsers[1]._id,
        items: [
          {
            product: createdProducts[2]._id,
            addedAt: new Date(),
            notes: 'Love this jacket design'
          },
          {
            product: createdProducts[3]._id,
            addedAt: new Date(),
            notes: 'Need new skincare routine'
          }
        ]
      }
    ];

    const createdWishlists = await Wishlist.insertMany(sampleWishlists);
    console.log(`✅ Created ${createdWishlists.length} wishlists`);

    console.log('🎉 Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`- Categories: ${createdCategories.length}`);
    console.log(`- Users: ${createdUsers.length}`);
    console.log(`- Products: ${createdProducts.length}`);
    console.log(`- Orders: ${createdOrders.length}`);
    console.log(`- Carts: ${createdCarts.length}`);
    console.log(`- Wishlists: ${createdWishlists.length}`);

    console.log('\n👤 Admin Login Credentials:');
    console.log('Email: mike.johnson@example.com');
    console.log('Password: admin123456');

    console.log('\n👥 Customer Login Credentials:');
    console.log('Email: john.doe@example.com');
    console.log('Password: password123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run seeder
seedDatabase();
