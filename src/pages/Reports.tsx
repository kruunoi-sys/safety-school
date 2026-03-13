import React, { useEffect, useState } from 'react';
import { FileText, Download, Calendar, Filter } from 'lucide-react';
import { motion } from 'motion/react';
import ChartWidget from '../components/ChartWidget';

export default function Reports() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetch('/api/stats').then(res => res.json()).then(setStats);
  }, []);

  const monthlyChartData = {
    labels: ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'],
    datasets: [{
      label: 'จำนวนเหตุการณ์',
      data: [2, 5, 8, 3, 4, 6, 2, 5, 7, 4, 3, 5],
      borderColor: '#10b981',
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      fill: true,
      tension: 0.4
    }]
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-4">รายงานสถิติ</h1>
          <p className="text-slate-500">สรุปข้อมูลความปลอดภัยและสถิติเหตุการณ์รายเดือน/รายปี</p>
        </div>
        <div className="flex space-x-3">
          <button className="flex items-center space-x-2 bg-white border border-slate-200 px-6 py-3 rounded-xl font-bold text-slate-700 hover:bg-slate-50 transition-all">
            <Calendar className="h-5 w-5" />
            <span>ปีงบประมาณ 2567</span>
          </button>
          <button className="flex items-center space-x-2 bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100">
            <Download className="h-5 w-5" />
            <span>ดาวน์โหลดรายงาน (PDF)</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <ChartWidget 
            title="แนวโน้มการเกิดเหตุรายเดือน" 
            type="line" 
            data={monthlyChartData} 
          />
          
          <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 mb-6">สรุปข้อมูลรายจังหวัด (Top 5)</h3>
            <div className="space-y-6">
              {[
                { province: 'กรุงเทพมหานคร', count: 45, percent: 85 },
                { province: 'เชียงใหม่', count: 32, percent: 65 },
                { province: 'นครราชสีมา', count: 28, percent: 55 },
                { province: 'ขอนแก่น', count: 24, percent: 45 },
                { province: 'สงขลา', count: 18, percent: 35 },
              ].map((item, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-bold text-slate-700">{item.province}</span>
                    <span className="text-slate-500">{item.count} ครั้ง</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${item.percent}%` }}
                      transition={{ duration: 1, delay: idx * 0.1 }}
                      className="h-full bg-emerald-500 rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-8">
          <div className="bg-slate-900 text-white p-8 rounded-2xl shadow-xl">
            <h3 className="text-lg font-bold mb-6">รายงานประจำเดือน</h3>
            <div className="space-y-4">
              {['กุมภาพันธ์ 2567', 'มกราคม 2567', 'ธันวาคม 2566', 'พฤศจิกายน 2566'].map((month, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors cursor-pointer group">
                  <div className="flex items-center space-x-3">
                    <FileText className="h-5 w-5 text-emerald-400" />
                    <span className="text-sm font-medium">{month}</span>
                  </div>
                  <Download className="h-4 w-4 text-slate-500 group-hover:text-white transition-colors" />
                </div>
              ))}
            </div>
            <button className="w-full mt-8 py-3 bg-white/10 border border-white/20 rounded-xl text-sm font-bold hover:bg-white/20 transition-all">
              ดูรายงานย้อนหลังทั้งหมด
            </button>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 mb-6">สถิติการแก้ไขปัญหา</h3>
            <div className="text-center space-y-4">
              <div className="inline-flex items-center justify-center w-32 h-32 rounded-full border-8 border-emerald-500 border-t-slate-100">
                <span className="text-2xl font-bold text-slate-800">92%</span>
              </div>
              <p className="text-sm text-slate-500">อัตราการแก้ไขปัญหาสำเร็จภายใน 24 ชั่วโมง</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
