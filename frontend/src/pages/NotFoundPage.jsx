import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, ArrowLeft, Search, ShoppingBag, Phone, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import illustration404 from '../assets/404-illustration.png';

const NotFoundPage = () => {
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const searchTerm = e.target.search.value;
    if (searchTerm.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchTerm)}`);
    }
  };

  const popularPages = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Products', path: '/products', icon: ShoppingBag },
    { name: 'Electronics', path: '/products?category=electronics', icon: ShoppingBag },
    { name: 'Fashion', path: '/products?category=fashion', icon: ShoppingBag },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Main 404 Section */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-4xl mx-auto text-center">
          {/* 404 Illustration */}
          <div className="mb-8 animate-fade-in">
            <img
              src={illustration404}
              alt="404 Error - Page Not Found"
              className="w-80 h-80 mx-auto object-contain"
            />
          </div>

          {/* Error Message */}
          <div className="mb-8 animate-slide-up">
            <h1 className="text-6xl md:text-8xl font-bold gradient-text mb-4">
              404
            </h1>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Oops! Page Not Found
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              The page you're looking for seems to have wandered off into the digital void. 
              Don't worry though, our friendly robot is on the case! Let's get you back on track.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12 animate-scale-hover">
            <Button
              onClick={() => navigate(-1)}
              variant="outline"
              size="lg"
              className="flex items-center px-8"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Go Back
            </Button>
            
            <Link to="/">
              <Button size="lg" className="gradient-primary flex items-center px-8">
                <Home className="w-5 h-5 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>

          {/* Search Section */}
          <div className="mb-12">
            <h3 className="text-xl font-semibold text-foreground mb-4">
              Looking for something specific?
            </h3>
            <form onSubmit={handleSearch} className="max-w-md mx-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <Input
                  name="search"
                  type="text"
                  placeholder="Search products..."
                  className="pl-10 pr-4 py-3 text-center"
                />
              </div>
              <Button type="submit" className="w-full mt-4 gradient-secondary">
                Search Products
              </Button>
            </form>
          </div>
        </div>
      </div>

      {/* Popular Pages Section */}
      <div className="bg-card border-t border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-4xl mx-auto">
            <h3 className="text-2xl font-bold text-foreground text-center mb-8">
              Popular Pages
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {popularPages.map((page, index) => {
                const Icon = page.icon;
                return (
                  <Link
                    key={`notfound-link-${index}`}
                    to={page.path}
                    className="group bg-background border border-border rounded-xl p-6 text-center hover:shadow-lg transition-all duration-300 animate-scale-hover"
                  >
                    <div className="w-12 h-12 gradient-primary rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors duration-300">
                      {page.name}
                    </h4>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Help Section */}
      <div className="bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-2xl mx-auto text-center">
            <h3 className="text-2xl font-bold text-foreground mb-6">
              Still Need Help?
            </h3>
            <p className="text-muted-foreground mb-8">
              If you believe this is an error or need assistance finding what you're looking for, 
              our support team is here to help.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-card border border-border rounded-xl p-6">
                <div className="w-12 h-12 gradient-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                  <Mail className="w-6 h-6 text-white" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">Email Support</h4>
                <p className="text-muted-foreground text-sm mb-4">
                  Get help via email within 24 hours
                </p>
                <a
                  href="mailto:support@eliteshop.com"
                  className="text-primary hover:underline font-medium"
                >
                  support@eliteshop.com
                </a>
              </div>

              <div className="bg-card border border-border rounded-xl p-6">
                <div className="w-12 h-12 gradient-accent rounded-full flex items-center justify-center mx-auto mb-4">
                  <Phone className="w-6 h-6 text-white" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">Phone Support</h4>
                <p className="text-muted-foreground text-sm mb-4">
                  Speak with our team directly
                </p>
                <a
                  href="tel:+1-555-123-4567"
                  className="text-primary hover:underline font-medium"
                >
                  +1 (555) 123-4567
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fun Facts Section */}
      <div className="bg-card border-t border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h3 className="text-xl font-semibold text-foreground mb-2">
                Did You Know?
              </h3>
              <p className="text-muted-foreground">
                While you're here, here are some interesting facts about 404 errors:
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div className="p-4">
                <div className="text-3xl font-bold gradient-text mb-2">404</div>
                <p className="text-sm text-muted-foreground">
                  The error code 404 was named after room 404 at CERN, where the first web server was located.
                </p>
              </div>
              
              <div className="p-4">
                <div className="text-3xl font-bold gradient-text mb-2">1992</div>
                <p className="text-sm text-muted-foreground">
                  The first 404 error page was created in 1992, making it older than many websites today.
                </p>
              </div>
              
              <div className="p-4">
                <div className="text-3xl font-bold gradient-text mb-2">∞</div>
                <p className="text-sm text-muted-foreground">
                  There are infinite ways to create creative 404 pages, and you've found one of them!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;

