import React, { useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

const AdminSettings = () => {
  const [generalSettings, setGeneralSettings] = useState({
    siteName: 'EliteShop',
    contactEmail: 'support@eliteshop.com',
    contactPhone: '+1 (555) 123-4567',
    address: '123 Commerce St, City, State 12345',
  });

  const [productSettings, setProductSettings] = useState({
    defaultCurrency: 'USD',
    itemsPerPage: 12,
    enableReviews: true,
  });

  const handleGeneralChange = (e) => {
    const { name, value } = e.target;
    setGeneralSettings({ ...generalSettings, [name]: value });
  };

  const handleProductChange = (e) => {
    const { name, value, type, checked } = e.target;
    setProductSettings({ ...productSettings, [name]: type === 'checkbox' ? checked : value });
  };

  const saveGeneralSettings = () => {
    // In a real application, you would send this data to your backend API
    console.log('Saving general settings:', generalSettings);
    toast.success('General settings saved successfully!');
  };

  const saveProductSettings = () => {
    // In a real application, you would send this data to your backend API
    console.log('Saving product settings:', productSettings);
    toast.success('Product settings saved successfully!');
  };

  return (
    <AdminLayout>
      <div className="p-8">
        <h1 className="text-3xl font-bold text-foreground mb-8">Settings</h1>

        {/* General Settings */}
        <div className="bg-card border border-border rounded-xl p-6 mb-8">
          <h2 className="text-2xl font-semibold text-foreground mb-6">General Store Settings</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="siteName" className="mb-2 block">Site Name</Label>
              <Input
                id="siteName"
                name="siteName"
                value={generalSettings.siteName}
                onChange={handleGeneralChange}
                className="w-full"
              />
            </div>
            <div>
              <Label htmlFor="contactEmail" className="mb-2 block">Contact Email</Label>
              <Input
                id="contactEmail"
                name="contactEmail"
                type="email"
                value={generalSettings.contactEmail}
                onChange={handleGeneralChange}
                className="w-full"
              />
            </div>
            <div>
              <Label htmlFor="contactPhone" className="mb-2 block">Contact Phone</Label>
              <Input
                id="contactPhone"
                name="contactPhone"
                type="tel"
                value={generalSettings.contactPhone}
                onChange={handleGeneralChange}
                className="w-full"
              />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="address" className="mb-2 block">Address</Label>
              <Textarea
                id="address"
                name="address"
                value={generalSettings.address}
                onChange={handleGeneralChange}
                className="w-full"
                rows={3}
              />
            </div>
          </div>
          <div className="mt-8 flex justify-end">
            <Button onClick={saveGeneralSettings}>Save General Settings</Button>
          </div>
        </div>

        {/* Product Settings */}
        <div className="bg-card border border-border rounded-xl p-6 mb-8">
          <h2 className="text-2xl font-semibold text-foreground mb-6">Product & Catalog Settings</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="defaultCurrency" className="mb-2 block">Default Currency</Label>
              <Input
                id="defaultCurrency"
                name="defaultCurrency"
                value={productSettings.defaultCurrency}
                onChange={handleProductChange}
                className="w-full"
              />
            </div>
            <div>
              <Label htmlFor="itemsPerPage" className="mb-2 block">Items Per Page (Catalog)</Label>
              <Input
                id="itemsPerPage"
                name="itemsPerPage"
                type="number"
                value={productSettings.itemsPerPage}
                onChange={handleProductChange}
                className="w-full"
              />
            </div>
            <div className="flex items-center space-x-2">
              <input
                id="enableReviews"
                name="enableReviews"
                type="checkbox"
                checked={productSettings.enableReviews}
                onChange={handleProductChange}
                className="h-4 w-4 text-primary focus:ring-primary border-border rounded"
              />
              <Label htmlFor="enableReviews">Enable Product Reviews</Label>
            </div>
          </div>
          <div className="mt-8 flex justify-end">
            <Button onClick={saveProductSettings}>Save Product Settings</Button>
          </div>
        </div>

        {/* Other settings sections can be added here */}

      </div>
    </AdminLayout>
  );
};

export default AdminSettings;


