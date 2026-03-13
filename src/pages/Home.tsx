import React, { useEffect, useState } from 'react';
import { Shield, School as SchoolIcon, AlertTriangle, CheckCircle, Clock, Map as MapIcon, ChevronRight, Users, Activity, HandHelping, Calendar, FileText, Download, Newspaper } from 'lucide-react';
import DashboardCard from '../components/DashboardCard';
import PremiumDashboardCard from '../components/PremiumDashboardCard';
import ChartWidget from '../components/ChartWidget';
import MapWidget from '../components/MapWidget';
import { School, Incident, News as NewsType, Document as DocumentType } from '../types';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';
import { useSettings } from '../contexts/SettingsContext';

export default function Home() {
  const { settings } = useSettings();
  const [schools, setSchools] = useState<School[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [news, setNews] = useState<NewsType[]>([]);
  const [docs, setDocs] = useState<DocumentType[]>([]);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [schoolsRes, incidentsRes, statsRes, newsRes, docsRes] = await Promise.all([
          fetch('/api/schools'),
          fetch('/api/incidents'),
          fetch('/api/stats'),
          fetch('/api/news'),
          fetch('/api/documents')
        ]);
        
        setSchools(await schoolsRes.json());
        setIncidents(await incidentsRes.json());
        setStats(await statsRes.json());
        setNews(await newsRes.json());
        setDocs(await docsRes.json());
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      }
    };

    fetchData();
  }, []);

  const categoryChartData = {
    labels: [
      'ภัยที่เกิดจากการใช้ความรุนแรงของมนุษย์',
      'ภัยที่เกิดจากอุบัติเหตุ',
      'ภัยที่เกิดจากการถูกละเมิดสิทธิ์',
      'ภัยที่เกิดจากผลกระทบทางสุขภาวะทางกายและจิตใจ'
    ],
    datasets: [{
      label: 'จำนวนเหตุการณ์',
      data: [
        'ภัยที่เกิดจากการใช้ความรุนแรงของมนุษย์',
        'ภัยที่เกิดจากอุบัติเหตุ',
        'ภัยที่เกิดจากการถูกละเมิดสิทธิ์',
        'ภัยที่เกิดจากผลกระทบทางสุขภาวะทางกายและจิตใจ'
      ].map(cat => {
        const stat = stats?.categoryStats.find((s: any) => s.category === cat);
        return stat ? stat.count : 0;
      }),
      borderColor: '#10b981',
      borderWidth: 3,
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#10b981',
      pointBorderColor: '#fff',
      pointBorderWidth: 2,
      pointRadius: 6,
      pointHoverRadius: 8
    }]
  };

  const getSchoolTypeCount = (type: string) => {
    const stat = stats?.typeStats?.find((s: any) => s.type === type);
    return stat ? stat.count : 0;
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Section */}
      <section className="relative bg-slate-900 text-white py-20 overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={settings.bannerUrl || "https://picsum.photos/seed/school-bg/1920/1080?blur=5"} 
            alt="Background" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div 
            className="absolute inset-0" 
            style={{ backgroundColor: settings.bannerOverlayColor }}
          />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl"
          >
            <h1 
              className="text-4xl md:text-5xl font-extrabold mb-6 leading-tight"
              style={{ color: settings.bannerTextColor }}
            >
              {settings.bannerTitle}
            </h1>
            <p 
              className="text-xl mb-8 font-light opacity-90"
              style={{ color: settings.bannerTextColor }}
            >
              {settings.bannerSubtitle}
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/report-incident" className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-xl font-bold transition-all shadow-lg shadow-emerald-900/20">
                แจ้งเหตุฉุกเฉิน
              </Link>
              <Link to="/map" className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/20 px-8 py-4 rounded-xl font-bold transition-all">
                ดูแผนที่ความร้อน
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-20">
        {/* School Type Stats */}
        <div className="mb-12 bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-slate-800 text-xl font-black flex items-center gap-3">
              <div className="p-2 bg-emerald-50 rounded-lg backdrop-blur-sm">
                <SchoolIcon className="h-6 w-6 text-emerald-600" />
              </div>
              ข้อมูลสถานศึกษาจำแนกตามสังกัด
            </h2>
            <div className="h-px flex-1 bg-gradient-to-r from-slate-200 to-transparent ml-6 hidden md:block" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <PremiumDashboardCard 
              title="จำนวนโรงเรียน" 
              value={schools.length} 
              icon={SchoolIcon} 
              color="bg-indigo-50 border-indigo-100 text-indigo-700" 
            />
            <PremiumDashboardCard 
              title="โรงเรียนเฉพาะความพิการ" 
              value={getSchoolTypeCount('โรงเรียนเฉพาะความพิการ')} 
              icon={Users} 
              color="bg-purple-50 border-purple-100 text-purple-700" 
            />
            <PremiumDashboardCard 
              title="ศูนย์การศึกษาพิเศษ" 
              value={getSchoolTypeCount('ศูนย์การศึกษาพิเศษ')} 
              icon={Activity} 
              color="bg-pink-50 border-pink-100 text-pink-700" 
            />
            <PremiumDashboardCard 
              title="โรงเรียนการศึกษาสงเคราะห์" 
              value={getSchoolTypeCount('โรงเรียนการศึกษาสงเคราะห์')} 
              icon={HandHelping} 
              color="bg-rose-50 border-rose-100 text-rose-700" 
            />
          </div>
        </div>

        {/* News Section */}
        <div className="mb-12 bg-white p-6 md:p-8 rounded-3xl border-2 border-slate-300 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="w-1.5 h-12 bg-emerald-600 rounded-full hidden sm:block" />
              <div>
                <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                  <div className="p-2 bg-emerald-50 rounded-xl">
                    <Newspaper className="h-6 w-6 text-emerald-600" />
                  </div>
                  ข่าวประชาสัมพันธ์
                </h2>
                <p className="text-slate-500 text-sm mt-1">ติดตามข่าวสารและกิจกรรมต่างๆ ของสำนักบริหารการศึกษาพิเศษ</p>
              </div>
            </div>
            <Link to="/news" className="hidden sm:flex items-center gap-1 text-emerald-600 font-bold hover:gap-2 transition-all">
              ดูข่าวทั้งหมด <ChevronRight className="h-5 w-5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {news.slice(0, 3).map((item, idx) => (
              <motion.div 
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-slate-50 rounded-2xl border border-slate-100 shadow-sm overflow-hidden group hover:shadow-md transition-all"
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
                  <Link to={`/news/${item.id}`} className="flex items-center space-x-1 text-sm font-bold text-slate-900 group-hover:translate-x-1 transition-transform">
                    <span>อ่านเพิ่มเติม</span>
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mb-12 bg-white p-6 md:p-8 rounded-3xl border-2 border-slate-300 shadow-sm">
          <h2 className="text-slate-800 text-xl font-black mb-6 flex items-center gap-3">
            <div className="p-2 bg-emerald-50 rounded-xl">
              <Activity className="h-6 w-6 text-emerald-600" />
            </div>
            สรุปสถานะเหตุการณ์ความปลอดภัย
          </h2>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link 
              to="/admin?tab=incidents"
              className="bg-slate-50 p-6 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center hover:border-emerald-500 hover:ring-1 hover:ring-emerald-500 transition-all group"
            >
              <div>
                <p className="text-sm text-slate-500 font-medium mb-1 group-hover:text-emerald-600 transition-colors">สถานศึกษาที่แจ้งเหตุ</p>
                <h3 className="text-3xl font-black text-slate-800">{new Set(incidents.map(i => i.school_id)).size}</h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-sm">
                <SchoolIcon className="h-6 w-6" />
              </div>
            </Link>

            <Link 
              to="/admin?tab=incidents&status=pending"
              className="bg-slate-50 p-6 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center hover:border-amber-500 hover:ring-1 hover:ring-amber-500 transition-all group"
            >
              <div>
                <p className="text-sm text-slate-500 font-medium mb-1 group-hover:text-amber-600 transition-colors">เหตุการณ์รอดำเนินการ</p>
                <h3 className="text-3xl font-black text-slate-800">{incidents.filter(i => i.status === 'pending').length}</h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-500 flex items-center justify-center text-white shadow-sm">
                <Clock className="h-6 w-6" />
              </div>
            </Link>
            
            <Link 
              to="/admin?tab=incidents&status=resolved"
              className="bg-slate-50 p-6 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center hover:border-blue-600 hover:ring-1 hover:ring-blue-600 transition-all group"
            >
              <div>
                <p className="text-sm text-slate-500 font-medium mb-1 group-hover:text-blue-600 transition-colors">เหตุการณ์ที่แก้ไขแล้ว</p>
                <h3 className="text-3xl font-black text-slate-800">{incidents.filter(i => i.status === 'resolved').length}</h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm">
                <CheckCircle className="h-6 w-6" />
              </div>
            </Link>

            <Link 
              to="/admin?tab=incidents"
              className="bg-slate-50 p-6 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center hover:border-red-600 hover:ring-1 hover:ring-red-600 transition-all group"
            >
              <div>
                <p className="text-sm text-slate-500 font-medium mb-1 group-hover:text-red-600 transition-colors">เหตุการณ์ทั้งหมด</p>
                <h3 className="text-3xl font-black text-slate-800">{incidents.length}</h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-red-600 flex items-center justify-center text-white shadow-sm">
                <AlertTriangle className="h-6 w-6" />
              </div>
            </Link>
          </div>
        </div>

        {/* Charts Section */}
        <div className="mb-12">
          <ChartWidget 
            title="สถิติภัยรายประเภท" 
            type="line" 
            data={categoryChartData} 
          />
        </div>

        {/* Map Section */}
        <div className="mb-8">
          <div className="bg-white p-6 md:p-8 rounded-3xl border-2 border-slate-300 shadow-sm h-full">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-slate-800">แผนที่สถานศึกษาและเหตุการณ์</h3>
              <Link to="/map" className="text-emerald-600 text-sm font-bold flex items-center hover:underline">
                ดูเต็มจอ <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
            <MapWidget 
              schools={schools} 
              incidents={incidents} 
              className="h-[400px] rounded-2xl overflow-hidden" 
            />
          </div>
        </div>

        {/* Timeline & Documents Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <div className="bg-white p-6 md:p-8 rounded-3xl border-2 border-slate-300 shadow-sm h-full">
            <h3 className="text-xl font-black text-slate-800 mb-6">เหตุการณ์ล่าสุด</h3>
              <div className="space-y-6">
                {incidents.slice(0, 5).map((incident) => (
                  <div key={incident.id} className="flex space-x-4">
                    <div className={cn(
                      "w-2 rounded-full",
                      incident.status === 'pending' ? "bg-amber-500" : "bg-emerald-500"
                    )} />
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <h4 className="text-sm font-bold text-slate-800">{incident.category}</h4>
                        <span className="text-[10px] text-slate-400">{incident.incident_date}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{incident.school_name}</p>
                      <div className="mt-2">
                        <span className={cn(
                          "text-[10px] px-2 py-0.5 rounded-full font-bold uppercase",
                          incident.status === 'pending' ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
                        )}>
                          {incident.status === 'pending' ? 'รอดำเนินการ' : 'แก้ไขแล้ว'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            <Link to="/reports" className="mt-8 block text-center py-3 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors">
              ดูรายงานทั้งหมด
            </Link>
          </div>

          {/* Documents Section */}
          <div className="bg-white p-6 md:p-8 rounded-3xl border-2 border-slate-300 shadow-sm h-full">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="w-1.5 h-12 bg-blue-600 rounded-full hidden sm:block" />
                <div>
                  <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                    <div className="p-2 bg-blue-50 rounded-xl">
                      <FileText className="h-6 w-6 text-blue-600" />
                    </div>
                    คลังเอกสาร
                  </h2>
                  <p className="text-slate-500 text-sm mt-1">ดาวน์โหลดเอกสาร คู่มือ และแบบฟอร์มต่างๆ ที่เกี่ยวข้อง</p>
                </div>
              </div>
              <Link to="/documents" className="hidden sm:flex items-center gap-1 text-blue-600 font-bold hover:gap-2 transition-all">
                ดูทั้งหมด <ChevronRight className="h-5 w-5" />
              </Link>
            </div>
            <div className="bg-slate-50 rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="grid grid-cols-1 divide-y divide-slate-100">
                {docs.slice(0, 5).map((doc, idx) => (
                  <motion.div 
                    key={doc.id}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.05 }}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-slate-50 transition-colors group"
                  >
                    <div className="flex items-start space-x-3 mb-3 sm:mb-0">
                      <div className="bg-emerald-50 p-2 rounded-xl group-hover:bg-emerald-100 transition-colors">
                        <FileText className="h-5 w-5 text-emerald-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-slate-800 group-hover:text-emerald-700 transition-colors line-clamp-1">{doc.title}</h3>
                        <div className="flex items-center space-x-2 mt-1">
                          <div className="flex items-center space-x-1 text-[10px] text-slate-400">
                            <Calendar className="h-3 w-3" />
                            <span>{doc.date}</span>
                          </div>
                          <span className="text-[9px] px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full font-bold uppercase">PDF</span>
                        </div>
                      </div>
                    </div>
                    <button className="flex items-center justify-center space-x-1 bg-slate-100 text-slate-700 px-4 py-2 rounded-xl text-xs font-bold hover:bg-emerald-600 hover:text-white transition-all">
                      <Download className="h-3 w-3" />
                      <span>ดาวน์โหลด</span>
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
