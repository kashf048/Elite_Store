// Environment configuration for the frontend (Vite compatible)

const config = {
  development: {
    API_BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
    APP_NAME: 'Elite Store',
    APP_VERSION: '1.0.0',
    STRIPE_PUBLISHABLE_KEY:
      import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_yourRealKeyHere',
    DEBUG: true,
  },

  production: {
    API_BASE_URL:
      import.meta.env.VITE_API_URL || 'https://your-production-domain.com/api',
    APP_NAME: 'Elite Store',
    APP_VERSION: '1.0.0',
    STRIPE_PUBLISHABLE_KEY:
      import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY ||
      'pk_live_yourRealKeyHere',
    DEBUG: false,
  },
};

// Detect environment safely
const environment =
  import.meta.env.MODE === 'production' ? 'production' : 'development';

// Export active config
export default config[environment];
