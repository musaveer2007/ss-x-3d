'use client';

import React from 'react';
import { ShoppingCart, Eye, Heart } from 'lucide-react';

interface Product {
  name: string;
  price: string;
  imageColor: string; // Placeholder for product image color/style
}

interface ShopSectionProps {
  title: string;
  subtitle: string;
  products: Product[];
  align?: 'left' | 'right' | 'center';
}

export default function ShopSection({ title, subtitle, products, align = 'left' }: ShopSectionProps) {
  const getAlignmentClass = () => {
    if (align === 'right') return 'items-end text-right ml-auto';
    if (align === 'center') return 'items-center text-center mx-auto';
    return 'items-start text-left mr-auto';
  };

  return (
    <div className={`w-full max-w-6xl flex flex-col justify-center h-screen px-8 md:px-24 ${getAlignmentClass()}`}>
      <h2 className="shop-animate-item text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 tracking-tighter uppercase mb-2">
        {title}
      </h2>
      <p className="shop-animate-item text-xl md:text-2xl text-gray-300 font-light tracking-wide mb-10">
        {subtitle}
      </p>

      <div className={`w-full flex flex-wrap gap-6 mt-4 ${align === 'center' ? 'justify-center' : align === 'right' ? 'justify-end' : 'justify-start'}`}>
        {products.map((product, i) => (
          <div key={i} className="shop-animate-item group relative w-64 h-80 rounded-2xl glass-panel overflow-hidden border border-white/10 hover:border-white/30 transition-all duration-500 cursor-pointer flex flex-col">
            {/* Product Image Placeholder (3D Floating Effect CSS) */}
            <div className={`w-full h-3/5 ${product.imageColor} opacity-70 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center relative overflow-hidden`}>
               {/* Shine effect */}
               <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
            </div>
            
            {/* Action Buttons (Quick View, Wishlist) */}
            <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-x-4 group-hover:translate-x-0">
              <button className="p-2 rounded-full bg-white/10 hover:bg-white/30 backdrop-blur-md text-white transition-colors">
                <Heart size={18} />
              </button>
              <button className="p-2 rounded-full bg-white/10 hover:bg-white/30 backdrop-blur-md text-white transition-colors">
                <Eye size={18} />
              </button>
            </div>

            {/* Product Details */}
            <div className="p-4 flex flex-col justify-between h-2/5 bg-black/40 backdrop-blur-md">
              <div>
                <h3 className="text-lg font-semibold text-white group-hover:text-gray-200 transition-colors">{product.name}</h3>
                <p className="text-gray-400 font-medium">{product.price}</p>
              </div>
              
              <button className="w-full py-2 mt-2 rounded-lg bg-white/10 hover:bg-white text-white hover:text-black font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-300 transform translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100">
                <ShoppingCart size={16} /> Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
