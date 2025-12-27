import React, { useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Pencil, Trash, PlusCircle } from 'lucide-react';

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([
    { id: 1, code: 'SUMMER20', discount: 20, type: 'percentage', expiry: '2025-08-31', active: true },
    { id: 2, code: 'SAVE10', discount: 10, type: 'fixed', expiry: '2025-09-15', active: true },
    { id: 3, code: 'FREESHIP', discount: 0, type: 'shipping', expiry: '2025-10-01', active: false },
  ]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentCoupon, setCurrentCoupon] = useState(null);
  const [formState, setFormState] = useState({
    code: '',
    discount: '',
    type: 'percentage',
    expiry: '',
    active: true,
  });

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormState(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleAddCoupon = () => {
    setCurrentCoupon(null);
    setFormState({
      code: '',
      discount: '',
      type: 'percentage',
      expiry: '',
      active: true,
    });
    setIsModalOpen(true);
  };

  const handleEditCoupon = (coupon) => {
    setCurrentCoupon(coupon);
    setFormState({
      code: coupon.code,
      discount: coupon.discount,
      type: coupon.type,
      expiry: coupon.expiry,
      active: coupon.active,
    });
    setIsModalOpen(true);
  };

  const handleDeleteCoupon = (id) => {
    if (confirm('Are you sure you want to delete this coupon?')) {
      setCoupons(prev => prev.filter(coupon => coupon.id !== id));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (currentCoupon) {
      // Edit existing coupon
      setCoupons(prev => prev.map(coupon => 
        coupon.id === currentCoupon.id ? { ...formState, id: coupon.id } : coupon
      ));
    } else {
      // Add new coupon
      const newCoupon = { ...formState, id: coupons.length > 0 ? Math.max(...coupons.map(c => c.id)) + 1 : 1 };
      setCoupons(prev => [...prev, newCoupon]);
    }
    setIsModalOpen(false);
  };

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-foreground">Coupon Management</h1>
          <Button onClick={handleAddCoupon} className="gradient-primary">
            <PlusCircle className="w-5 h-5 mr-2" /> Add New Coupon
          </Button>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Discount</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Expiry Date</TableHead>
                <TableHead>Active</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {coupons.map((coupon) => (
                <TableRow key={coupon.id}>
                  <TableCell className="font-medium">{coupon.code}</TableCell>
                  <TableCell>{coupon.discount}{coupon.type === 'percentage' ? '%' : '$'}</TableCell>
                  <TableCell>{coupon.type}</TableCell>
                  <TableCell>{coupon.expiry}</TableCell>
                  <TableCell>{coupon.active ? 'Yes' : 'No'}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => handleEditCoupon(coupon)} className="mr-2">
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteCoupon(coupon.id)}>
                      <Trash className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{currentCoupon ? 'Edit Coupon' : 'Add New Coupon'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="code" className="text-right">Code</Label>
                <Input id="code" name="code" value={formState.code} onChange={handleInputChange} className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="discount" className="text-right">Discount</Label>
                <Input id="discount" name="discount" type="number" value={formState.discount} onChange={handleInputChange} className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="type" className="text-right">Type</Label>
                <select id="type" name="type" value={formState.type} onChange={handleInputChange} className="col-span-3 p-2 border rounded-md bg-background">
                  <option value="percentage">Percentage</option>
                  <option value="fixed">Fixed Amount</option>
                  <option value="shipping">Free Shipping</option>
                </select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="expiry" className="text-right">Expiry Date</Label>
                <Input id="expiry" name="expiry" type="date" value={formState.expiry} onChange={handleInputChange} className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="active" className="text-right">Active</Label>
                <input id="active" name="active" type="checkbox" checked={formState.active} onChange={handleInputChange} className="col-span-3 h-4 w-4" />
              </div>
              <DialogFooter>
                <Button type="submit" className="gradient-primary">{currentCoupon ? 'Save Changes' : 'Add Coupon'}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default AdminCoupons;


