import React, { useEffect, useState } from 'react';
import { Calendar, ChevronRight } from 'lucide-react';
import { News as NewsType } from '../types';
import { motion } from 'motion/react';

export default function News() {
  const [news, setNews] = useState<NewsType[]>([]);

  useEffect(() => {
    fetch('/api/news').then(res => res.json()).then(setNews);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12">
        <h1 className="text-3xl font-bold text-slate-900 mb-4">ข่าวประชาสัมพันธ์</h1>
        <p className="text-slate-500">ติดตามข่าวสารและกิจกรรมต่างๆ ของสำนักบริหารการศึกษาพิเศษ</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {news.map((item, idx) => (
          <motion.div 
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden group hover:shadow-xl transition-all"
          >
            <div className="h-48 overflow-hidden">
              <img 
                src={item.image} 
                alt={item.title} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="p-6">
              <div className="flex items-center space-x-2 text-emerald-600 text-xs font-bold mb-3">
                <Calendar className="h-4 w-4" />
                <span>{item.date}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-3 line-clamp-2 group-hover:text-emerald-600 transition-colors">
                {item.title}
              </h3>
              <p className="text-sm text-slate-500 line-clamp-3 mb-6">
                {item.content}
              </p>
              <button className="flex items-center space-x-1 text-sm font-bold text-slate-900 group-hover:translate-x-1 transition-transform">
                <span>อ่านเพิ่มเติม</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
