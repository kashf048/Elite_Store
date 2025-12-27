import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  User, Mail, Phone, MapPin, Calendar, Edit3, Save, X, 
  Package, Truck, CheckCircle, XCircle, Clock, Heart,
  Camera, Settings, Bell, Shield, CreditCard
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { sampleUser, sampleOrders, sampleWishlist } from '../data/sampleData';

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(true); // ✅ default editable
  const [userInfo, setUserInfo] = useState(sampleUser);
  const [orders] = useState(sampleOrders);
  const [wishlist] = useState(sampleWishlist);

  const handleSave = () => {
    setIsEditing(false);
    console.log('✅ Saving user info:', userInfo);
    alert('Profile info saved successfully!');
  };

  const handleCancel = () => {
    setIsEditing(false);
    setUserInfo(sampleUser);
    alert('Changes canceled.');
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'delivered': return 'text-green-600 bg-green-100';
      case 'shipped': return 'text-blue-600 bg-blue-100';
      case 'processing': return 'text-yellow-600 bg-yellow-100';
      case 'cancelled': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status.toLowerCase()) {
      case 'delivered': return CheckCircle;
      case 'shipped': return Truck;
      case 'processing': return Clock;
      case 'cancelled': return XCircle;
      default: return Package;
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile Info', icon: User },
    { id: 'orders', label: 'Order History', icon: Package },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">My Account</h1>
          <p className="text-muted-foreground">Manage your account settings and view your order history</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-card border border-border rounded-xl p-6 sticky top-4">
              {/* Profile Summary */}
              <div className="text-center mb-6">
                <div className="relative inline-block">
                  <img
                    src={userInfo.avatar}
                    alt="Profile"
                    className="w-20 h-20 rounded-full object-cover border-4 border-primary/20"
                  />
                  <button className="absolute bottom-0 right-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white hover:bg-primary/80 transition-colors">
                    <Camera className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="font-semibold text-foreground mt-3">
                  {userInfo.firstName} {userInfo.lastName}
                </h3>
                <p className="text-muted-foreground text-sm">{userInfo.email}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Member since {new Date(userInfo.memberSince).toLocaleDateString()}
                </p>
              </div>

              {/* Navigation Tabs */}
              <nav className="space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${
                        activeTab === tab.id
                          ? 'bg-primary text-white'
                          : 'text-muted-foreground hover:bg-background hover:text-foreground'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-card border border-border rounded-xl p-6">
              
              {/* Profile Info Tab */}
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-semibold text-foreground">Profile Information</h2>
                    {!isEditing ? (
                      <Button
                        onClick={() => setIsEditing(true)}
                        variant="outline"
                        className="flex items-center"
                      >
                        <Edit3 className="w-4 h-4 mr-2" />
                        Edit Profile
                      </Button>
                    ) : (
                      <div className="flex space-x-2">
                        <Button onClick={handleSave} className="gradient-primary flex items-center">
                          <Save className="w-4 h-4 mr-2" /> Save
                        </Button>
                        <Button onClick={handleCancel} variant="outline" className="flex items-center">
                          <X className="w-4 h-4 mr-2" /> Cancel
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Profile Inputs */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[
                      { label: 'First Name', key: 'firstName', icon: User },
                      { label: 'Last Name', key: 'lastName' },
                      { label: 'Email Address', key: 'email', icon: Mail },
                      { label: 'Phone Number', key: 'phone', icon: Phone },
                      { label: 'Date of Birth', key: 'dateOfBirth', icon: Calendar, type: 'date' },
                    ].map(({ label, key, icon: Icon, type }) => (
                      <div key={key}>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          {Icon && <Icon className="w-4 h-4 inline mr-1" />} {label}
                        </label>
                        <Input
                          type={type || 'text'}
                          value={userInfo[key]}
                          onChange={(e) => setUserInfo({ ...userInfo, [key]: e.target.value })}
                        />
                      </div>
                    ))}

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Gender</label>
                      <select
                        value={userInfo.gender}
                        onChange={(e) => setUserInfo({ ...userInfo, gender: e.target.value })}
                        className="w-full px-3 py-2 border border-border rounded-lg bg-card"
                      >
                        <option>Male</option>
                        <option>Female</option>
                        <option>Other</option>
                        <option>Prefer not to say</option>
                      </select>
                    </div>
                  </div>

                  {/* Address Section */}
                  <div className="border-t border-border pt-6">
                    <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
                      <MapPin className="w-5 h-5 mr-2" />
                      Address Information
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {['street', 'city', 'state', 'zipCode', 'country'].map((field) => (
                        <div key={field} className={field === 'street' ? 'md:col-span-2' : ''}>
                          <label className="block text-sm font-medium text-foreground mb-2 capitalize">
                            {field.replace(/([A-Z])/g, ' $1')}
                          </label>
                          <Input
                            value={userInfo.address[field]}
                            onChange={(e) =>
                              setUserInfo({
                                ...userInfo,
                                address: { ...userInfo.address, [field]: e.target.value },
                              })
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Order History Tab */}
              {activeTab === 'orders' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-semibold text-foreground">Order History</h2>
                  {orders.length === 0 ? (
                    <p className="text-muted-foreground">No orders yet.</p>
                  ) : (
                    orders.map((order) => {
                      const StatusIcon = getStatusIcon(order.status);
                      return (
                        <div key={order.id} className="bg-background border border-border rounded-lg p-6">
                          <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                            <div className="flex items-center space-x-4">
                              <StatusIcon className="w-5 h-5 text-muted-foreground" />
                              <div>
                                <h3 className="font-semibold text-foreground">Order {order.id}</h3>
                                <p className="text-sm text-muted-foreground">{new Date(order.date).toLocaleDateString()}</p>
                              </div>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                              {order.status}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="font-semibold">${order.total.toFixed(2)}</span>
                            <Button variant="outline" size="sm">View Details</Button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* Wishlist Tab */}
              {activeTab === 'wishlist' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-semibold text-foreground">My Wishlist</h2>
                    <Link to="/wishlist">
                      <Button variant="outline">View All</Button>
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {wishlist.slice(0, 3).map((item) => (
                      <div key={item.id} className="bg-background border border-border rounded-lg p-4">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-full h-48 object-cover rounded-lg mb-4"
                        />
                        <h3 className="font-semibold text-foreground mb-2">{item.product.name}</h3>
                        <p className="text-muted-foreground text-sm mb-2">{item.product.category}</p>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-foreground">
                            ${item.product.salePrice || item.product.price}
                          </span>
                          <Button size="sm" className="gradient-primary">
                            Add to Cart
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Settings Tab */}
              {activeTab === 'settings' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-semibold text-foreground">Account Settings</h2>
                  
                  <div className="space-y-6">
                    {/* Notifications */}
                    <div className="bg-background border border-border rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
                        <Bell className="w-5 h-5 mr-2" />
                        Notification Preferences
                      </h3>
                      
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-foreground">Email Notifications</p>
                            <p className="text-sm text-muted-foreground">Receive order updates and promotions</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={userInfo.preferences.emailNotifications}
                            onChange={(e) => setUserInfo({
                              ...userInfo,
                              preferences: {...userInfo.preferences, emailNotifications: e.target.checked}
                            })}
                            className="rounded"
                          />
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-foreground">SMS Notifications</p>
                            <p className="text-sm text-muted-foreground">Get text updates for your orders</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={userInfo.preferences.smsNotifications}
                            onChange={(e) => setUserInfo({
                              ...userInfo,
                              preferences: {...userInfo.preferences, smsNotifications: e.target.checked}
                            })}
                            className="rounded"
                          />
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-foreground">Newsletter</p>
                            <p className="text-sm text-muted-foreground">Weekly deals and new arrivals</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={userInfo.preferences.newsletter}
                            onChange={(e) => setUserInfo({
                              ...userInfo,
                              preferences: {...userInfo.preferences, newsletter: e.target.checked}
                            })}
                            className="rounded"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Security */}
                    <div className="bg-background border border-border rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
                        <Shield className="w-5 h-5 mr-2" />
                        Security
                      </h3>
                      
                      <div className="space-y-4">
                        <Button variant="outline" className="w-full justify-start">
                          Change Password
                        </Button>
                        <Button variant="outline" className="w-full justify-start">
                          Enable Two-Factor Authentication
                        </Button>
                        <Button variant="outline" className="w-full justify-start">
                          Download Account Data
                        </Button>
                      </div>
                    </div>

                    {/* Payment Methods */}
                    <div className="bg-background border border-border rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
                        <CreditCard className="w-5 h-5 mr-2" />
                        Payment Methods
                      </h3>
                      
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                          <div className="flex items-center space-x-3">
                            <CreditCard className="w-6 h-6 text-muted-foreground" />
                            <div>
                              <p className="font-medium text-foreground">**** **** **** 1234</p>
                              <p className="text-sm text-muted-foreground">Expires 12/25</p>
                            </div>
                          </div>
                          <Button variant="outline" size="sm">Edit</Button>
                        </div>
                        
                        <Button variant="outline" className="w-full">
                          Add New Payment Method
                        </Button>
                      </div>
                    </div>

                    {/* Danger Zone */}
                    <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-red-600 mb-4">Danger Zone</h3>
                      <p className="text-sm text-red-600 mb-4">
                        Once you delete your account, there is no going back. Please be certain.
                      </p>
                      <Button variant="destructive">Delete Account</Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;





