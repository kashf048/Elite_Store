import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const CategoriesPage = () => {
  const categories = [
    {
      id: 1,
      name: 'Electronics',
      description: 'Latest gadgets, smartphones, laptops, and tech accessories',
      image: '/src/assets/category-electronics.jpg',
      productCount: 156,
      featured: true
    },
    {
      id: 2,
      name: 'Fashion',
      description: 'Trendy clothing, shoes, and accessories for all occasions',
      image: '/src/assets/category-fashion.jpg',
      productCount: 234,
      featured: true
    },
    {
      id: 3,
      name: 'Home & Garden',
      description: 'Furniture, decor, and garden essentials for your home',
      image: '/src/assets/category-home.jpg',
      productCount: 89,
      featured: false
    },
    {
      id: 4,
      name: 'Beauty & Personal Care',
      description: 'Skincare, makeup, and personal care products',
      image: '/src/assets/category-beauty.jpg',
      productCount: 67,
      featured: false
    },
    {
      id: 5,
      name: 'Sports & Outdoors',
      description: 'Sports equipment, outdoor gear, and fitness accessories',
      image: '/src/assets/category-sports.jpg',
      productCount: 123,
      featured: true
    },
    {
      id: 6,
      name: 'Food & Beverages',
      description: 'Gourmet foods, snacks, and specialty beverages',
      image: '/src/assets/category-food.jpg',
      productCount: 45,
      featured: false
    }
  ];

  const featuredCategories = categories.filter(cat => cat.featured);
  const allCategories = categories;

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">Shop by Category</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Discover our wide range of products across different categories. Find exactly what you're looking for.
          </p>
        </div>

        {/* Featured Categories */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-foreground mb-8">Featured Categories</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredCategories.map((category) => (
              <Link
                key={category.id}
                to={`/products?category=${category.name.toLowerCase()}`}
                className="group relative overflow-hidden rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                      {category.name}
                    </h3>
                    <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </div>
                  <p className="text-muted-foreground mb-3">{category.description}</p>
                  <p className="text-sm text-primary font-medium">
                    {category.productCount} products
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* All Categories */}
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-8">All Categories</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {allCategories.map((category) => (
              <Link
                key={category.id}
                to={`/products?category=${category.name.toLowerCase()}`}
                className="group bg-card border border-border rounded-lg p-6 hover:shadow-md transition-all duration-300 hover:border-primary/50"
              >
                <div className="aspect-square w-16 h-16 mx-auto mb-4 overflow-hidden rounded-lg">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <h3 className="text-lg font-semibold text-foreground text-center mb-2 group-hover:text-primary transition-colors">
                  {category.name}
                </h3>
                <p className="text-sm text-muted-foreground text-center mb-3">
                  {category.description}
                </p>
                <p className="text-xs text-primary font-medium text-center">
                  {category.productCount} products
                </p>
              </Link>
            ))}
          </div>
        </div>

        {/* Call to Action */}
        <div className="mt-16 text-center bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl p-8">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            Can't find what you're looking for?
          </h2>
          <p className="text-muted-foreground mb-6">
            Browse all our products or use our search feature to find exactly what you need.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/products"
              className="inline-flex items-center justify-center px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
            >
              Browse All Products
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center px-6 py-3 border border-border rounded-lg hover:bg-accent transition-colors font-medium"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoriesPage;

