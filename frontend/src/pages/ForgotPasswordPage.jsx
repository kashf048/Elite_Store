import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle, AlertCircle, Loader2, Shield, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [error, setError] = useState('');

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email) {
      setError('Email address is required');
      setStatus('error');
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      setStatus('error');
      return;
    }

    setStatus('loading');
    setError('');

    // Simulate API call
    setTimeout(() => {
      // Simulate success for demo purposes
      // In real app, this would be an actual API call
      if (email.includes('invalid')) {
        setError('No account found with this email address');
        setStatus('error');
      } else {
        setStatus('success');
      }
    }, 2000);
  };

  const handleResend = () => {
    setStatus('loading');
    setTimeout(() => {
      setStatus('success');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        {/* Back to Login */}
        <Link
          to="/login"
          className="inline-flex items-center text-primary hover:underline mb-8"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Login
        </Link>

        <div className="bg-card border border-border rounded-xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 gradient-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">
              {status === 'success' ? 'Check Your Email' : 'Forgot Password?'}
            </h1>
            <p className="text-muted-foreground">
              {status === 'success'
                ? "We've sent a password reset link to your email address"
                : "No worries! Enter your email address and we'll send you a reset link"}
            </p>
          </div>

          {/* Success State */}
          {status === 'success' && (
            <div className="space-y-6">
              <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <div>
                    <p className="text-green-800 dark:text-green-200 font-medium">
                      Reset link sent successfully!
                    </p>
                    <p className="text-green-700 dark:text-green-300 text-sm mt-1">
                      Check your inbox and click the link to reset your password.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-background border border-border rounded-lg p-4">
                <div className="flex items-center space-x-3 mb-3">
                  <Mail className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium text-foreground">Email sent to:</p>
                    <p className="text-muted-foreground text-sm">{email}</p>
                  </div>
                </div>
                
                <div className="text-sm text-muted-foreground space-y-2">
                  <p className="flex items-center">
                    <Clock className="w-4 h-4 mr-2" />
                    The link will expire in 15 minutes
                  </p>
                  <p>• Check your spam folder if you don't see the email</p>
                  <p>• Make sure to check all your email folders</p>
                </div>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={handleResend}
                  variant="outline"
                  className="w-full"
                  disabled={status === 'loading'}
                >
                  {status === 'loading' ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    'Resend Email'
                  )}
                </Button>

                <Link to="/login">
                  <Button variant="ghost" className="w-full">
                    Back to Login
                  </Button>
                </Link>
              </div>
            </div>
          )}

          {/* Form State */}
          {status !== 'success' && (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Error Message */}
              {status === 'error' && error && (
                <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                  <div className="flex items-center space-x-3">
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                    <p className="text-red-800 dark:text-red-200 text-sm">{error}</p>
                  </div>
                </div>
              )}

              {/* Email Input */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  <Mail className="w-4 h-4 inline mr-1" />
                  Email Address
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === 'error') {
                      setStatus('idle');
                      setError('');
                    }
                  }}
                  placeholder="Enter your email address"
                  className={status === 'error' && error ? 'border-red-500' : ''}
                  disabled={status === 'loading'}
                />
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full gradient-primary"
                disabled={status === 'loading'}
              >
                {status === 'loading' ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sending Reset Link...
                  </>
                ) : (
                  'Send Reset Link'
                )}
              </Button>

              {/* Additional Links */}
              <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground">
                  Remember your password?{' '}
                  <Link to="/login" className="text-primary hover:underline font-medium">
                    Sign in
                  </Link>
                </p>
                <p className="text-sm text-muted-foreground">
                  Don't have an account?{' '}
                  <Link to="/signup" className="text-primary hover:underline font-medium">
                    Create account
                  </Link>
                </p>
              </div>
            </form>
          )}

          {/* Help Section */}
          <div className="mt-8 pt-6 border-t border-border">
            <h3 className="font-medium text-foreground mb-3">Need Help?</h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>• Make sure you're using the email address associated with your account</p>
              <p>• Check your spam or junk folder for the reset email</p>
              <p>• The reset link will expire after 15 minutes for security</p>
              <p>• If you continue having issues, contact our support team</p>
            </div>
            
            <div className="mt-4 p-3 bg-background border border-border rounded-lg">
              <p className="text-sm text-muted-foreground">
                <strong>Still need help?</strong> Contact our support team at{' '}
                <a href="mailto:support@eliteshop.com" className="text-primary hover:underline">
                  support@eliteshop.com
                </a>{' '}
                or call{' '}
                <a href="tel:+1-555-123-4567" className="text-primary hover:underline">
                  +1 (555) 123-4567
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="mt-6 text-center">
          <p className="text-xs text-muted-foreground">
            For your security, password reset links expire after 15 minutes and can only be used once.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;

