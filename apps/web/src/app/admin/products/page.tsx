'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Search, Trash2, Edit3, Loader2, X, Upload } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import Image from 'next/image';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  rating?: number;
  reviews?: number;
  tag?: string;
}

export default function AdminProducts() {
  const { token } = useAuthStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('celebration-cakes');
  const [description, setDescription] = useState('');
  const [imageBase64, setImageBase64] = useState('');
  const [imagePreview, setImagePreview] = useState('');

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  const fetchProducts = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${apiUrl}/api/admin/catalog/products`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setProducts(data.products || []);
      } else {
        setError(data.message || 'Failed to fetch catalog products');
      }
    } catch (err) {
      setError('Connection to backend failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [token]);

  const openAddModal = () => {
    setEditingProduct(null);
    setName('');
    setPrice('');
    setCategory('celebration-cakes');
    setDescription('');
    setImageBase64('');
    setImagePreview('');
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setName(product.name);
    setPrice(product.price.toString());
    setCategory(product.category);
    setDescription(product.description || '');
    setImageBase64('');
    setImagePreview(product.image || '');
    setIsModalOpen(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImageBase64(result);
        setImagePreview(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    setIsSaving(true);
    setError('');

    const payload = {
      name,
      price: Number(price),
      category,
      description,
      image: imageBase64 || imagePreview, // Use base64 if newly uploaded, otherwise existing URL
      rating: editingProduct?.rating || 5,
      reviews: editingProduct?.reviews || 1
    };

    try {
      let res;
      if (editingProduct) {
        // Edit flow
        res = await fetch(`${apiUrl}/api/admin/catalog/products/${editingProduct.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      } else {
        // Create flow
        res = await fetch(`${apiUrl}/api/admin/catalog/products`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      }

      const resJson = await res.json();
      if (res.ok && resJson.success) {
        setIsModalOpen(false);
        fetchProducts();
      } else {
        setError(resJson.message || 'Failed to save product details');
      }
    } catch (err) {
      setError('Connection to backend API failed');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this product from the inventory?')) return;
    if (!token) return;

    try {
      const res = await fetch(`${apiUrl}/api/admin/catalog/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        fetchProducts();
      } else {
        alert(data.message || 'Failed to delete product');
      }
    } catch (err) {
      alert('Connection to backend failed');
    }
  };

  const filteredProducts = products.filter((prod) => {
    const matchesSearch = prod.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          prod.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || prod.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
        <div>
          <h1 className="text-2xl font-serif font-black text-primary-navy">Product Inventory</h1>
          <p className="text-text-secondary text-sm">Manage bakery items, stock, and pricing.</p>
        </div>
        
        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search catalog..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#170f7a] focus:ring-1 focus:ring-[#170f7a] bg-white font-ui w-full sm:w-64"
            />
          </div>
          
          <select 
            value={selectedCategory} 
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-xl text-sm bg-white text-gray-700 focus:outline-none focus:border-[#170f7a] font-ui"
          >
            <option value="all">All Categories</option>
            <option value="celebration-cakes">Cakes</option>
            <option value="cookies">Cookies</option>
            <option value="savories">Savories</option>
            <option value="gift-hampers">Gifts</option>
          </select>

          <button 
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2 bg-[#170f7a] hover:bg-[#2f2d8f] text-white rounded-[24px] text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>
      </div>

      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-[#170f7a] animate-spin" />
          <p className="text-sm text-text-secondary font-ui">Loading product list...</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-black/5 shadow-sm p-16 text-center">
          <h3 className="font-bold text-gray-900 mb-1">No products found</h3>
          <p className="text-sm text-gray-500 mb-6 max-w-sm mx-auto">Try adjusting your filters or click the add product button above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <div key={product.id} className="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden flex flex-col group hover:shadow-md transition-shadow">
              <div className="relative h-48 w-full bg-gray-100 overflow-hidden">
                {product.image ? (
                  <Image 
                    src={product.image} 
                    alt={product.name} 
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    unoptimized
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 font-ui text-xs">No image</div>
                )}
                <span className="absolute top-3 right-3 bg-[#fdcc15] text-[#6e5700] text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full">
                  {product.category.replace('-', ' ')}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif font-bold text-primary-navy text-base line-clamp-1 mb-1">{product.name}</h3>
                  <p className="text-xs text-text-secondary line-clamp-2 mb-4 font-ui h-8 leading-normal">{product.description}</p>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-black/[0.03]">
                  <span className="font-ui font-black text-primary-navy">₹{product.price}</span>
                  <div className="flex gap-1.5">
                    <button 
                      onClick={() => openEditModal(product)}
                      className="p-2 text-gray-500 hover:text-[#170f7a] bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                      title="Edit Item"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteProduct(product.id)}
                      className="p-2 text-gray-400 hover:text-red-600 bg-gray-50 rounded-xl hover:bg-red-50 transition-colors"
                      title="Delete Item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-[#e5e2dd] w-full max-w-lg rounded-2xl shadow-xl overflow-hidden animate-scale-up">
            <div className="px-6 py-4 border-b border-black/5 flex justify-between items-center bg-gray-50/50">
              <h3 className="font-serif font-black text-primary-navy text-lg">
                {editingProduct ? 'Edit Catalog Product' : 'Add New Product'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSaveProduct} className="p-6 space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl">
                  {error}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Product Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-2xl py-2.5 px-4 text-black text-sm focus:outline-none focus:border-[#170f7a]"
                  placeholder="e.g. Belgian Truffle Cake"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Price (INR)</label>
                  <input 
                    type="number" 
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-2xl py-2.5 px-4 text-black text-sm focus:outline-none focus:border-[#170f7a]"
                    placeholder="999"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Category</label>
                  <select 
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-2xl py-2.5 px-4 text-black text-sm focus:outline-none focus:border-[#170f7a] font-ui"
                  >
                    <option value="celebration-cakes">Cakes</option>
                    <option value="cookies">Cookies</option>
                    <option value="savories">Savories</option>
                    <option value="gift-hampers">Gifts</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Description</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-2xl py-2.5 px-4 text-black text-sm focus:outline-none focus:border-[#170f7a] h-20 resize-none font-ui"
                  placeholder="Describe ingredients, tastes, allergens..."
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Product Image</label>
                <div className="flex items-center gap-4">
                  {imagePreview && (
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-gray-200">
                      <Image src={imagePreview} alt="Preview" fill className="object-cover" unoptimized />
                    </div>
                  )}
                  <label className="flex-1 border-2 border-dashed border-[#e5e2dd] hover:border-[#170f7a] rounded-2xl p-4 flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors bg-[#FAF7F2]">
                    <Upload className="w-5 h-5 text-gray-400" />
                    <span className="text-xs font-bold text-gray-600 font-ui">Upload Image file</span>
                    <span className="text-[9px] text-gray-400 font-ui">JPG, PNG, WEBP</span>
                    <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-black/5">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 bg-white border border-[#e5e2dd] hover:bg-gray-50 text-gray-700 font-ui font-semibold py-3 rounded-[24px]"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSaving}
                  className="flex-1 bg-[#170f7a] hover:bg-[#2f2d8f] text-white font-ui font-semibold py-3 rounded-[24px] flex items-center justify-center gap-2"
                >
                  {isSaving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

