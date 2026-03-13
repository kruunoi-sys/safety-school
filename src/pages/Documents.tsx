import React, { useEffect, useState } from 'react';
import { FileText, Download, Search, Calendar } from 'lucide-react';
import { Document } from '../types';
import { motion } from 'motion/react';

export default function Documents() {
  const [docs, setDocs] = useState<Document[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetch('/api/documents').then(res => res.json()).then(setDocs);
  }, []);

  const filteredDocs = docs.filter(d => d.title.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-4">คลังเอกสาร</h1>
          <p className="text-slate-500">ดาวน์โหลดเอกสาร คู่มือ และแบบฟอร์มต่างๆ ที่เกี่ยวข้อง</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          <input
            type="text"
            placeholder="ค้นหาชื่อเอกสาร..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-slate-100">
          {filteredDocs.map((doc, idx) => (
            <motion.div 
              key={doc.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="p-6 flex flex-col md:flex-row md:items-center justify-between hover:bg-slate-50 transition-colors group"
            >
              <div className="flex items-start space-x-4 mb-4 md:mb-0">
                <div className="bg-emerald-50 p-3 rounded-xl group-hover:bg-emerald-100 transition-colors">
                  <FileText className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 group-hover:text-emerald-700 transition-colors">{doc.title}</h3>
                  <div className="flex items-center space-x-3 mt-1">
                    <div className="flex items-center space-x-1 text-xs text-slate-400">
                      <Calendar className="h-3 w-3" />
                      <span>{doc.date}</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full font-bold uppercase">PDF</span>
                  </div>
                </div>
              </div>
              <button className="flex items-center justify-center space-x-2 bg-slate-100 text-slate-700 px-6 py-3 rounded-xl text-sm font-bold hover:bg-emerald-600 hover:text-white transition-all">
                <Download className="h-4 w-4" />
                <span>ดาวน์โหลด</span>
              </button>
            </motion.div>
          ))}
        </div>
        {filteredDocs.length === 0 && (
          <div className="py-20 text-center">
            <p className="text-slate-400">ไม่พบเอกสารที่ค้นหา</p>
          </div>
        )}
      </div>
    </div>
  );
}
