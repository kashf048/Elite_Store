// API Testing Utility for Frontend
// This utility helps test all API endpoints and CRUD operations

import { 
  authAPI, 
  productsAPI, 
  categoriesAPI, 
  cartAPI, 
  wishlistAPI, 
  ordersAPI, 
  couponsAPI 
} from '../services/api';

class APITester {
  constructor() {
    this.results = [];
    this.errors = [];
  }

  async testEndpoint(name, apiCall, expectedSuccess = true) {
    try {
      console.log(`Testing ${name}...`);
      const response = await apiCall();
      
      if (response.success === expectedSuccess) {
        this.results.push({ name, status: 'PASS', response });
        console.log(`✅ ${name} - PASS`);
        return response;
      } else {
        this.results.push({ name, status: 'FAIL', response, error: 'Unexpected response format' });
        console.log(`❌ ${name} - FAIL: Unexpected response format`);
        return null;
      }
    } catch (error) {
      this.results.push({ name, status: 'ERROR', error: error.message });
      this.errors.push({ name, error: error.message });
      console.log(`❌ ${name} - ERROR: ${error.message}`);
      return null;
    }
  }

  async testAuthEndpoints() {
    console.log('\n🔐 Testing Authentication Endpoints...');
    
    // Test registration
    await this.testEndpoint(
      'User Registration',
      () => authAPI.register({
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        password: 'TestPassword123'
      }),
      false // Expected to fail due to validation or user already exists
    );

    // Test login
    await this.testEndpoint(
      'User Login',
      () => authAPI.login({
        email: 'test@example.com',
        password: 'TestPassword123'
      }),
      false // Expected to fail if user doesn't exist
    );
  }

  async testProductEndpoints() {
    console.log('\n📦 Testing Product Endpoints...');
    
    // Test get all products
    await this.testEndpoint(
      'Get All Products',
      () => productsAPI.getAll()
    );

    // Test get featured products
    await this.testEndpoint(
      'Get Featured Products',
      () => productsAPI.getFeatured(5)
    );

    // Test get products on sale
    await this.testEndpoint(
      'Get Products On Sale',
      () => productsAPI.getOnSale(5)
    );

    // Test get new products
    await this.testEndpoint(
      'Get New Products',
      () => productsAPI.getNew(5)
    );

    // Test search products
    await this.testEndpoint(
      'Search Products',
      () => productsAPI.search('test')
    );
  }

  async testCategoryEndpoints() {
    console.log('\n📂 Testing Category Endpoints...');
    
    // Test get all categories
    await this.testEndpoint(
      'Get All Categories',
      () => categoriesAPI.getAll()
    );

    // Test get category tree
    await this.testEndpoint(
      'Get Category Tree',
      () => categoriesAPI.getTree()
    );
  }

  async testCartEndpoints() {
    console.log('\n🛒 Testing Cart Endpoints...');
    
    // Note: Cart endpoints require authentication
    // These will fail without proper auth token
    await this.testEndpoint(
      'Get Cart (Unauthenticated)',
      () => cartAPI.getCart(),
      false // Expected to fail without auth
    );

    await this.testEndpoint(
      'Add to Cart (Unauthenticated)',
      () => cartAPI.addToCart({
        productId: '507f1f77bcf86cd799439011',
        quantity: 1
      }),
      false // Expected to fail without auth
    );
  }

  async testWishlistEndpoints() {
    console.log('\n❤️ Testing Wishlist Endpoints...');
    
    // Note: Wishlist endpoints require authentication
    await this.testEndpoint(
      'Get Wishlist (Unauthenticated)',
      () => wishlistAPI.getWishlist(),
      false // Expected to fail without auth
    );
  }

  async testOrderEndpoints() {
    console.log('\n📋 Testing Order Endpoints...');
    
    // Note: Order endpoints require authentication
    await this.testEndpoint(
      'Get My Orders (Unauthenticated)',
      () => ordersAPI.getMyOrders(),
      false // Expected to fail without auth
    );
  }

  async testCouponEndpoints() {
    console.log('\n🎫 Testing Coupon Endpoints...');
    
    // Test get valid coupons
    await this.testEndpoint(
      'Get Valid Coupons',
      () => couponsAPI.getValid()
    );

    // Test get coupon by code
    await this.testEndpoint(
      'Get Coupon by Code',
      () => couponsAPI.getByCode('TEST10'),
      false // Expected to fail if coupon doesn't exist
    );
  }

  async runAllTests() {
    console.log('🚀 Starting API Tests...\n');
    
    await this.testAuthEndpoints();
    await this.testProductEndpoints();
    await this.testCategoryEndpoints();
    await this.testCartEndpoints();
    await this.testWishlistEndpoints();
    await this.testOrderEndpoints();
    await this.testCouponEndpoints();
    
    this.generateReport();
  }

  generateReport() {
    console.log('\n📊 Test Results Summary:');
    console.log('========================');
    
    const passed = this.results.filter(r => r.status === 'PASS').length;
    const failed = this.results.filter(r => r.status === 'FAIL').length;
    const errors = this.results.filter(r => r.status === 'ERROR').length;
    const total = this.results.length;
    
    console.log(`Total Tests: ${total}`);
    console.log(`✅ Passed: ${passed}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`💥 Errors: ${errors}`);
    
    if (this.errors.length > 0) {
      console.log('\n🚨 Errors Found:');
      this.errors.forEach(error => {
        console.log(`- ${error.name}: ${error.error}`);
      });
    }
    
    console.log('\n📋 Detailed Results:');
    this.results.forEach(result => {
      const status = result.status === 'PASS' ? '✅' : '❌';
      console.log(`${status} ${result.name}: ${result.status}`);
    });
  }
}

// Export for use in components or testing
export default APITester;

// Auto-run tests if this file is imported directly
if (import.meta.hot) {
  const tester = new APITester();
  tester.runAllTests();
}
