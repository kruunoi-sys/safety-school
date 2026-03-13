import React, { useEffect, useState } from 'react';
import MapWidget from '../components/MapWidget';
import { School, Incident } from '../types';
import { SCHOOL_TYPES, PROVINCES } from '../lib/utils';
import { Search, Filter, Layers, Info } from 'lucide-react';

export default function MapPage() {
  const [schools, setSchools] = useState<School[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [filteredSchools, setFilteredSchools] = useState<School[]>([]);
  const [selectedType, setSelectedType] = useState('');

  useEffect(() => {
    fetch('/api/schools').then(res => res.json()).then(data => {
      setSchools(data);
      setFilteredSchools(data);
    });
    fetch('/api/incidents').then(res => res.json()).then(setIncidents);
  }, []);

  useEffect(() => {
    if (selectedType) {
      setFilteredSchools(schools.filter(s => s.type === selectedType));
    } else {
      setFilteredSchools(schools);
    }
  }, [selectedType, schools]);

  const schoolsWithIncidents = filteredSchools.filter(s => incidents.some(i => i.school_id === s.id));
  const pendingSchoolsCount = schoolsWithIncidents.filter(s => incidents.some(i => i.school_id === s.id && i.status === 'pending')).length;
  const resolvedSchoolsCount = schoolsWithIncidents.length - pendingSchoolsCount;

  return (
    <div className="h-[calc(100vh-80px)] bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
        <div className="flex flex-col md:flex-row h-full bg-white shadow-sm border-x border-slate-200">
          {/* Sidebar */}
          <aside className="w-full md:w-80 bg-white border-b md:border-b-0 md:border-r border-slate-200 overflow-y-auto p-4 md:p-6 space-y-6 md:space-y-8 shrink-0">
            <div>
              <h1 className="text-xl font-bold text-slate-900 mb-2">แผนที่ความปลอดภัย</h1>
              <p className="text-xs text-slate-500">แสดงตำแหน่งสถานศึกษาและจุดเกิดเหตุทั่วประเทศ</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">ตัวกรองประเภท</label>
                <select 
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                >
                  <option value="">ทุกประเภท</option>
                  {SCHOOL_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div className="space-y-2 hidden md:block">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">เลเยอร์แผนที่</label>
                <div className="space-y-2">
                  <label className="flex items-center space-x-3 p-3 rounded-xl border border-slate-100 bg-slate-50 cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4 h-4 text-emerald-600 rounded" />
                    <span className="text-sm font-medium text-slate-700">ตำแหน่งสถานศึกษา</span>
                  </label>
                  <label className="flex items-center space-x-3 p-3 rounded-xl border border-slate-100 bg-slate-50 cursor-pointer">
                    <input type="checkbox" className="w-4 h-4 text-emerald-600 rounded" />
                    <span className="text-sm font-medium text-slate-700">แผนที่ความร้อน (Heatmap)</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 hidden md:block">
              <div className="flex items-start space-x-3">
                <Info className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <p className="text-xs text-emerald-800 leading-relaxed">
                  คลิกที่หมุดบนแผนที่เพื่อดูรายละเอียดของสถานศึกษาและประวัติการเกิดเหตุ
                </p>
              </div>
            </div>

            <div className="pt-4 hidden md:block">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">สรุปข้อมูลในพื้นที่</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-white border border-slate-100 rounded-xl">
                  <span className="text-sm text-slate-600">โรงเรียนที่แจ้งเหตุ</span>
                  <span className="text-sm font-bold text-slate-900">{schoolsWithIncidents.length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white border border-slate-100 rounded-xl">
                  <span className="text-sm text-slate-600">รอดำเนินการ</span>
                  <span className="text-sm font-bold text-red-600">{pendingSchoolsCount}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white border border-slate-100 rounded-xl">
                  <span className="text-sm text-slate-600">แก้ไขแล้ว</span>
                  <span className="text-sm font-bold text-emerald-600">{resolvedSchoolsCount}</span>
                </div>
              </div>
            </div>
          </aside>

          {/* Map Area */}
          <div className="flex-1 relative min-h-[400px] md:min-h-0">
            <MapWidget 
              schools={filteredSchools} 
              incidents={incidents} 
              className="h-full w-full" 
            />
          </div>
        </div>
      </div>
    </div>
  );
}
