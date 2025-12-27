import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, ShoppingBag, Package, DollarSign, TrendingUp, TrendingDown,
  Eye, UserPlus, Star, CreditCard, Activity, Calendar
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { adminStats, salesChartData, recentActivities } from '../../data/sampleData';
import AdminLayout from '../../components/AdminLayout';

const AdminDashboard = () => {
  const navigate = useNavigate();
  
  const stats = [
    {
      title: 'Total Users',
      value: adminStats.totalUsers.toLocaleString(),
      change: `+${adminStats.monthlyGrowth.users}%`,
      changeType: 'positive',
      icon: Users,
      color: 'bg-blue-500'
    },
    {
      title: 'Total Sales',
      value: `$${adminStats.totalSales.toLocaleString()}`,
      change: `+${adminStats.monthlyGrowth.sales}%`,
      changeType: 'positive',
      icon: DollarSign,
      color: 'bg-green-500'
    },
    {
      title: 'Total Orders',
      value: adminStats.totalOrders.toLocaleString(),
      change: `+${adminStats.monthlyGrowth.orders}%`,
      changeType: 'positive',
      icon: ShoppingBag,
      color: 'bg-purple-500'
    },
    {
      title: 'Total Products',
      value: adminStats.totalProducts.toLocaleString(),
      change: `+${adminStats.monthlyGrowth.products}%`,
      changeType: 'positive',
      icon: Package,
      color: 'bg-orange-500'
    }
  ];

  const categoryData = [
    { name: 'Electronics', value: 35, color: '#3B82F6' },
    { name: 'Fashion', value: 25, color: '#8B5CF6' },
    { name: 'Home & Garden', value: 20, color: '#EC4899' },
    { name: 'Beauty', value: 12, color: '#10B981' },
    { name: 'Sports', value: 8, color: '#F59E0B' }
  ];

  const getActivityIcon = (iconName) => {
    const icons = {
      ShoppingBag,
      UserPlus,
      Package,
      CreditCard,
      Star
    };
    return icons[iconName] || Activity;
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes}m ago`;
    } else if (diffInMinutes < 1440) {
      return `${Math.floor(diffInMinutes / 60)}h ago`;
    } else {
      return `${Math.floor(diffInMinutes / 1440)}d ago`;
    }
  };

  // Quick action handlers
  const handleQuickAction = (action) => {
    switch (action) {
      case 'addProduct':
        navigate('/admin/products');
        // We could also trigger the add product modal directly
        break;
      case 'manageUsers':
        navigate('/admin/users');
        break;
      case 'viewOrders':
        navigate('/admin/orders');
        break;
      case 'analytics':
        // For now, scroll to analytics section or navigate to a dedicated analytics page
        const analyticsSection = document.getElementById('analytics-section');
        if (analyticsSection) {
          analyticsSection.scrollIntoView({ behavior: 'smooth' });
        }
        break;
      default:
        break;
    }
  };

  return (
    <AdminLayout>
      <div className="p-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here's what's happening with your store today.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={`admin-stat-${index}`} className="bg-card border border-border rounded-xl p-6 animate-scale-hover">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div className={`flex items-center text-sm ${
                    stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {stat.changeType === 'positive' ? (
                      <TrendingUp className="w-4 h-4 mr-1" />
                    ) : (
                      <TrendingDown className="w-4 h-4 mr-1" />
                    )}
                    {stat.change}
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-foreground mb-1">{stat.value}</h3>
                  <p className="text-muted-foreground text-sm">{stat.title}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Sales Chart */}
          <div className="lg:col-span-2 bg-card border border-border rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-foreground">Sales Overview</h2>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-primary rounded-full"></div>
                  <span className="text-sm text-muted-foreground">Sales</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-secondary rounded-full"></div>
                  <span className="text-sm text-muted-foreground">Orders</span>
                </div>
              </div>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesChartData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis 
                    dataKey="month" 
                    className="text-muted-foreground"
                    fontSize={12}
                  />
                  <YAxis 
                    className="text-muted-foreground"
                    fontSize={12}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="sales" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={3}
                    dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="orders" 
                    stroke="hsl(var(--secondary))" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--secondary))', strokeWidth: 2, r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Category Distribution */}
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="text-xl font-semibold text-foreground mb-6">Category Distribution</h2>
            <div className="h-64 mb-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`chart-cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              {categoryData.map((category, index) => (
                <div key={`admin-recent-${index}`} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: category.color }}
                    ></div>
                    <span className="text-sm text-foreground">{category.name}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{category.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Activities */}
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-foreground">Recent Activities</h2>
              <button className="text-primary hover:underline text-sm">View All</button>
            </div>
            <div className="space-y-4">
              {recentActivities.map((activity) => {
                const Icon = getActivityIcon(activity.icon);
                return (
                  <div key={activity.id} className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground">{activity.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatTime(activity.timestamp)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="text-xl font-semibold text-foreground mb-6">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => handleQuickAction('addProduct')}
                className="p-4 bg-background border border-border rounded-lg hover:bg-primary/5 transition-colors text-left"
              >
                <Package className="w-6 h-6 text-primary mb-2" />
                <p className="font-medium text-foreground">Add Product</p>
                <p className="text-xs text-muted-foreground">Create new product</p>
              </button>
              
              <button 
                onClick={() => handleQuickAction('manageUsers')}
                className="p-4 bg-background border border-border rounded-lg hover:bg-primary/5 transition-colors text-left"
              >
                <Users className="w-6 h-6 text-primary mb-2" />
                <p className="font-medium text-foreground">Manage Users</p>
                <p className="text-xs text-muted-foreground">View all users</p>
              </button>
              
              <button 
                onClick={() => handleQuickAction('viewOrders')}
                className="p-4 bg-background border border-border rounded-lg hover:bg-primary/5 transition-colors text-left"
              >
                <ShoppingBag className="w-6 h-6 text-primary mb-2" />
                <p className="font-medium text-foreground">View Orders</p>
                <p className="text-xs text-muted-foreground">Manage orders</p>
              </button>
              
              <button 
                onClick={() => handleQuickAction('analytics')}
                className="p-4 bg-background border border-border rounded-lg hover:bg-primary/5 transition-colors text-left"
              >
                <Eye className="w-6 h-6 text-primary mb-2" />
                <p className="font-medium text-foreground">Analytics</p>
                <p className="text-xs text-muted-foreground">View reports</p>
              </button>
            </div>
          </div>
        </div>

        {/* Monthly Performance */}
        <div id="analytics-section" className="mt-8 bg-card border border-border rounded-xl p-6">
          <h2 className="text-xl font-semibold text-foreground mb-6">Monthly Performance</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesChartData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis 
                  dataKey="month" 
                  className="text-muted-foreground"
                  fontSize={12}
                />
                <YAxis 
                  className="text-muted-foreground"
                  fontSize={12}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Bar 
                  dataKey="sales" 
                  fill="#8884d8" 
                  radius={[4, 4, 0, 0]}
                />
                <Bar 
                  dataKey="orders" 
                  fill="#82ca9d" 
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;

