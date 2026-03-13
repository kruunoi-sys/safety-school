import React, { useState, useEffect } from 'react';
import { Search, Filter, Download, AlertCircle, Users, Activity, HeartHandshake, School as SchoolIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { School } from '../types';
import { SCHOOL_TYPES, PROVINCES, cn } from '../lib/utils';
import { motion } from 'motion/react';
import { Link, useSearchParams } from 'react-router-dom';

export default function Schools() {
  const [searchParams] = useSearchParams();
  const [schools, setSchools] = useState<School[]>([]);
  const [filteredSchools, setFilteredSchools] = useState<School[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState(searchParams.get('type') || '');
  const [selectedProvince, setSelectedProvince] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<number | 'all'>(10);

  useEffect(() => {
    fetch('/api/schools')
      .then(res => res.json())
      .then(data => {
        setSchools(data);
        setFilteredSchools(data);
      });
  }, []);

  useEffect(() => {
    let result = schools;
    if (searchTerm) {
      result = result.filter(s => s.school_name.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    if (selectedType) {
      result = result.filter(s => s.type === selectedType);
    }
    if (selectedProvince) {
      result = result.filter(s => s.province === selectedProvince);
    }
    setFilteredSchools(result);
    setCurrentPage(1); // Reset to first page on filter change
  }, [searchTerm, selectedType, selectedProvince, schools]);

  const totalPages = pageSize === 'all' ? 1 : Math.ceil(filteredSchools.length / pageSize);
  const paginatedSchools = pageSize === 'all' 
    ? filteredSchools 
    : filteredSchools.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12">
        <h1 className="text-3xl font-bold text-slate-900 mb-4">รายชื่อสถานศึกษา</h1>
        <p className="text-slate-500">ข้อมูลสถานศึกษาในสังกัดสำนักบริหารการศึกษาพิเศษทั่วประเทศ</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div 
          onClick={() => setSelectedType('')}
          className={cn(
            "p-6 rounded-3xl border shadow-sm relative overflow-hidden cursor-pointer transition-all",
            selectedType === '' ? "bg-blue-50 border-blue-200 ring-2 ring-blue-500" : "bg-white border-slate-100 hover:bg-slate-50"
          )}
        >
          <div className="flex justify-between items-start mb-4">
            <div className="bg-blue-100 p-3 rounded-2xl shadow-sm">
              <SchoolIcon className="h-6 w-6 text-blue-600" />
            </div>
            <span className="text-xs font-bold text-blue-400">ทั้งหมด</span>
          </div>
          <h3 className="text-4xl font-black text-blue-700 mb-1">
            {schools.length}
          </h3>
          <p className="text-sm font-bold text-blue-600">โรงเรียนรวม</p>
        </div>

        <div 
          onClick={() => setSelectedType('โรงเรียนเฉพาะความพิการ')}
          className={cn(
            "p-6 rounded-3xl border shadow-sm relative overflow-hidden cursor-pointer transition-all",
            selectedType === 'โรงเรียนเฉพาะความพิการ' ? "bg-purple-50 border-purple-200 ring-2 ring-purple-500" : "bg-white border-slate-100 hover:bg-slate-50"
          )}
        >
          <div className="flex justify-between items-start mb-4">
            <div className="bg-purple-100 p-3 rounded-2xl shadow-sm">
              <Users className="h-6 w-6 text-purple-600" />
            </div>
            <span className="text-xs font-bold text-purple-400">สังกัด</span>
          </div>
          <h3 className="text-4xl font-black text-purple-700 mb-1">
            {schools.filter(s => s.type === 'โรงเรียนเฉพาะความพิการ').length}
          </h3>
          <p className="text-sm font-bold text-purple-600">โรงเรียนเฉพาะความพิการ</p>
        </div>
        
        <div 
          onClick={() => setSelectedType('ศูนย์การศึกษาพิเศษ')}
          className={cn(
            "p-6 rounded-3xl border shadow-sm relative overflow-hidden cursor-pointer transition-all",
            selectedType === 'ศูนย์การศึกษาพิเศษ' ? "bg-pink-50 border-pink-200 ring-2 ring-pink-500" : "bg-white border-slate-100 hover:bg-slate-50"
          )}
        >
          <div className="flex justify-between items-start mb-4">
            <div className="bg-pink-100 p-3 rounded-2xl shadow-sm">
              <Activity className="h-6 w-6 text-pink-600" />
            </div>
            <span className="text-xs font-bold text-pink-400">สังกัด</span>
          </div>
          <h3 className="text-4xl font-black text-pink-700 mb-1">
            {schools.filter(s => s.type === 'ศูนย์การศึกษาพิเศษ').length}
          </h3>
          <p className="text-sm font-bold text-pink-600">ศูนย์การศึกษาพิเศษ</p>
        </div>

        <div 
          onClick={() => setSelectedType('โรงเรียนการศึกษาสงเคราะห์')}
          className={cn(
            "p-6 rounded-3xl border shadow-sm relative overflow-hidden cursor-pointer transition-all",
            selectedType === 'โรงเรียนการศึกษาสงเคราะห์' ? "bg-rose-50 border-rose-200 ring-2 ring-rose-500" : "bg-white border-slate-100 hover:bg-slate-50"
          )}
        >
          <div className="flex justify-between items-start mb-4">
            <div className="bg-rose-100 p-3 rounded-2xl shadow-sm">
              <HeartHandshake className="h-6 w-6 text-rose-600" />
            </div>
            <span className="text-xs font-bold text-rose-400">สังกัด</span>
          </div>
          <h3 className="text-4xl font-black text-rose-700 mb-1">
            {schools.filter(s => s.type === 'โรงเรียนการศึกษาสงเคราะห์').length}
          </h3>
          <p className="text-sm font-bold text-rose-600">โรงเรียนการศึกษาสงเคราะห์</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="ค้นหาชื่อโรงเรียน..."
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all appearance-none bg-white"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
          >
            <option value="">ทุกประเภท</option>
            {SCHOOL_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all appearance-none bg-white"
            value={selectedProvince}
            onChange={(e) => setSelectedProvince(e.target.value)}
          >
            <option value="">ทุกจังหวัด</option>
            {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <button className="flex items-center justify-center space-x-2 bg-slate-800 text-white px-6 py-3 rounded-xl font-bold hover:bg-slate-700 transition-all">
            <Download className="h-5 w-5" />
            <span>ส่งออก Excel</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-sm font-bold text-slate-600">ลำดับ</th>
                <th className="px-6 py-4 text-sm font-bold text-slate-600">ชื่อโรงเรียน</th>
                <th className="px-6 py-4 text-sm font-bold text-slate-600">จังหวัด</th>
                <th className="px-6 py-4 text-sm font-bold text-slate-600">ประเภท</th>
                <th className="px-6 py-4 text-sm font-bold text-slate-600">ติดต่อ</th>
                <th className="px-6 py-4 text-sm font-bold text-slate-600 text-center">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedSchools.map((school, index) => (
                <motion.tr 
                  key={school.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="hover:bg-slate-50 transition-colors"
                >
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {pageSize === 'all' ? index + 1 : (currentPage - 1) * pageSize + index + 1}
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-800">{school.school_name}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{school.province}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold">
                      {school.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    <div>{school.phone}</div>
                    <div className="text-xs">{school.email}</div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <Link 
                      to={`/report-incident?school_id=${school.id}`}
                      className="inline-flex items-center space-x-1 text-red-600 hover:text-red-700 font-bold text-sm"
                    >
                      <AlertCircle className="h-4 w-4" />
                      <span>แจ้งเหตุ</span>
                    </Link>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredSchools.length === 0 && (
          <div className="py-20 text-center">
            <p className="text-slate-400">ไม่พบข้อมูลสถานศึกษาที่ค้นหา</p>
          </div>
        )}

        {filteredSchools.length > 0 && (
          <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-50/50">
            <div className="flex items-center space-x-2 text-sm text-slate-600">
              <span>แสดง</span>
              <select 
                value={pageSize}
                onChange={(e) => {
                  setPageSize(e.target.value === 'all' ? 'all' : Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="border border-slate-200 rounded-lg px-2 py-1 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
                <option value="all">ทั้งหมด</option>
              </select>
              <span>รายการ จากทั้งหมด {filteredSchools.length} รายการ</span>
            </div>
            
            {pageSize !== 'all' && totalPages > 0 && (
              <div className="flex items-center space-x-1">
                <button 
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  ก่อนหน้า
                </button>
                <div className="flex items-center px-2 space-x-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => {
                    if (
                      page === 1 || 
                      page === totalPages || 
                      (page >= currentPage - 1 && page <= currentPage + 1)
                    ) {
                      return (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={cn(
                            "w-8 h-8 rounded-lg flex items-center justify-center text-sm font-medium transition-colors",
                            currentPage === page 
                              ? "bg-blue-600 text-white" 
                              : "text-slate-600 hover:bg-slate-100"
                          )}
                        >
                          {page}
                        </button>
                      );
                    } else if (
                      page === currentPage - 2 || 
                      page === currentPage + 2
                    ) {
                      return <span key={page} className="text-slate-400">...</span>;
                    }
                    return null;
                  })}
                </div>
                <button 
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  ถัดไป
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
