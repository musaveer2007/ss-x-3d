import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Edit2, Trash2, Image as ImageIcon, CheckCircle, XCircle } from 'lucide-react';

export function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadStep, setUploadStep] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
      
      if (error) {
        console.error("Supabase Error:", error);
      } else if (data) {
        setProducts(data);
      }
    } catch (err) {
      console.error("Unexpected Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this product?')) {
      await supabase.from('products').delete().eq('id', id);
      fetchProducts();
    }
  };

  const handleToggleStatus = async (product) => {
    const newStatus = product.status === 'published' ? 'draft' : 'published';
    await supabase.from('products').update({ status: newStatus }).eq('id', product.id);
    fetchProducts();
  };

  const compressImage = async (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 1000;
          const MAX_HEIGHT = 1000;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          
          canvas.toBlob((blob) => {
            const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, "") + ".jpg", {
              type: 'image/jpeg',
              lastModified: Date.now(),
            });
            resolve(compressedFile);
          }, 'image/jpeg', 0.8);
        };
        img.onerror = (error) => reject(error);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const uploadImage = async (file) => {
    if (!file) throw new Error('No file selected.');
    
    setUploadStep('Compressing image...');
    const compressedFile = await compressImage(file);
    
    const fileName = `${Math.random()}.jpg`;
    const filePath = `${fileName}`;

    setUploadStep('Uploading image to storage...');
    
    let supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
    supabaseUrl = supabaseUrl.trim();
    if (supabaseUrl.includes('/rest/v1')) {
      supabaseUrl = supabaseUrl.split('/rest/v1')[0];
    }
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
    
    // Get the current user's session token to pass RLS policies
    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token || anonKey;
    
    const url = `${supabaseUrl}/storage/v1/object/products/${filePath}`;
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'image/jpeg',
          'x-upsert': 'false'
        },
        body: compressedFile,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || `Upload failed with status ${response.status}`);
      }
    } catch (err) {
      clearTimeout(timeoutId);
      if (err.name === 'AbortError') {
        throw new Error('Upload timed out. Please check your internet connection and try again.');
      }
      throw new Error(`Upload error: ${err.message}`);
    }

    setUploadStep('Getting image URL...');
    const { data } = supabase.storage.from('products').getPublicUrl(filePath);
    return data.publicUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setUploading(true);
      setUploadStep('Preparing data...');
      
      const formData = new FormData(e.target);
      const newProduct = {
        title: formData.get('title'),
        category: formData.get('category'),
        price: parseFloat(formData.get('price')),
        description: formData.get('description'),
        status: formData.get('status'),
      };

      const imageFile = e.target.thumbnail.files[0];
      if (imageFile && imageFile.size > 0) {
        newProduct.thumbnail_url = await uploadImage(imageFile);
      }

      if (editingProduct) {
        setUploadStep('Updating database record...');
        const { error } = await supabase.from('products').update(newProduct).eq('id', editingProduct.id);
        if (error) throw error;
      } else {
        setUploadStep('Inserting to database...');
        const { error } = await supabase.from('products').insert([newProduct]);
        if (error) throw error;
      }

      setUploadStep('Success!');
      setIsModalOpen(false);
      setEditingProduct(null);
      fetchProducts();
    } catch (error) {
      console.error("Form Submit Error:", error);
      alert(`Error saving product: ${error.message}`);
    } finally {
      setUploading(false);
      setUploadStep('');
    }
  };

  const openModal = (product = null) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  return (
    <div style={{ padding: '100px 44px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--play)', fontSize: '40px', color: 'var(--ink)' }}>Admin Dashboard</h1>
          <p style={{ color: 'var(--mid)', marginTop: '8px' }}>Manage your inventory and stock</p>
        </div>
        <button onClick={() => openModal()} className="btn-dk">
          <Plus size={18} /> Add New Product
        </button>
      </div>

      <div className="wc" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: 'var(--cream2)', borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '16px 24px', fontWeight: '600' }}>Product</th>
              <th style={{ padding: '16px 24px', fontWeight: '600' }}>Category</th>
              <th style={{ padding: '16px 24px', fontWeight: '600' }}>Price</th>
              <th style={{ padding: '16px 24px', fontWeight: '600' }}>Status</th>
              <th style={{ padding: '16px 24px', fontWeight: '600', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5" style={{ padding: '32px', textAlign: 'center' }}>Loading products...</td></tr>
            ) : products.map(product => (
              <tr key={product.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {product.thumbnail_url ? (
                    <img src={product.thumbnail_url} alt="" style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '6px' }} />
                  ) : (
                    <div style={{ width: '48px', height: '48px', background: 'var(--cream3)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <ImageIcon size={20} color="var(--dim)" />
                    </div>
                  )}
                  <span style={{ fontWeight: '500', color: 'var(--ink)' }}>{product.title}</span>
                </td>
                <td style={{ padding: '16px 24px', color: 'var(--mid)' }}>{product.category}</td>
                <td style={{ padding: '16px 24px', fontWeight: '500' }}>₹{product.price}</td>
                <td style={{ padding: '16px 24px' }}>
                  <button 
                    onClick={() => handleToggleStatus(product)}
                    style={{ 
                      display: 'inline-flex', alignItems: 'center', gap: '6px', 
                      padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', border: 'none', cursor: 'pointer',
                      background: product.status === 'published' ? '#dcfce7' : '#f3f4f6',
                      color: product.status === 'published' ? '#166534' : '#4b5563'
                    }}
                  >
                    {product.status === 'published' ? <CheckCircle size={14} /> : <XCircle size={14} />}
                    {product.status}
                  </button>
                </td>
                <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                  <button onClick={() => openModal(product)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--mid)', marginRight: '12px' }}><Edit2 size={18} /></button>
                  <button onClick={() => handleDelete(product.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--red)' }}><Trash2 size={18} /></button>
                </td>
              </tr>
            ))}
            {products.length === 0 && !loading && (
              <tr><td colSpan="5" style={{ padding: '32px', textAlign: 'center', color: 'var(--dim)' }}>No products found. Add your first product!</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="wc" style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', position: 'relative' }}>
            <button onClick={() => setIsModalOpen(false)} style={{ position: 'absolute', top: '24px', right: '24px', background: 'none', border: 'none', cursor: 'pointer' }}><XCircle size={24} color="var(--dim)" /></button>
            <h2 style={{ fontFamily: 'var(--play)', fontSize: '28px', marginBottom: '24px' }}>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
            
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '20px' }}>
              <div className="g2" style={{ gap: '20px' }}>
                <div>
                  <label className="fl">Product Title</label>
                  <input type="text" name="title" className="fi" defaultValue={editingProduct?.title} required />
                </div>
                <div>
                  <label className="fl">Category</label>
                  <select name="category" className="fi" defaultValue={editingProduct?.category || 'Jersey'}>
                    <option value="Jersey">Jersey</option>
                    <option value="Shoes">Shoes</option>
                    <option value="Ball">Ball</option>
                    <option value="Equipment">Equipment</option>
                  </select>
                </div>
              </div>
              
              <div className="g2" style={{ gap: '20px' }}>
                <div>
                  <label className="fl">Price (₹)</label>
                  <input type="number" name="price" className="fi" defaultValue={editingProduct?.price} required min="0" step="0.01" />
                </div>
                <div>
                  <label className="fl">Status</label>
                  <select name="status" className="fi" defaultValue={editingProduct?.status || 'published'}>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="fl">Description</label>
                <textarea name="description" className="fi" rows="3" defaultValue={editingProduct?.description}></textarea>
              </div>

              <div>
                <label className="fl">Thumbnail Image (Optional)</label>
                <input type="file" name="thumbnail" className="fi" accept="image/*" />
                {editingProduct?.thumbnail_url && (
                  <img src={editingProduct.thumbnail_url} alt="Current" style={{ width: '80px', height: '80px', objectFit: 'cover', marginTop: '12px', borderRadius: '6px' }} />
                )}
              </div>

              <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-ol">Cancel</button>
                <button type="submit" className="btn-dk" disabled={uploading}>
                  {uploading ? uploadStep : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
