import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { AlertTriangle, Camera, Send, ChevronLeft } from 'lucide-react';
import { School } from '../types';
import { INCIDENT_CATEGORIES, PROVINCES } from '../lib/utils';
import Swal from 'sweetalert2';
import { motion } from 'motion/react';
import { useSettings } from '../contexts/SettingsContext';

export default function IncidentReport() {
  const { settings } = useSettings();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    school_id: searchParams.get('school_id') || '',
    category: '',
    subcategory: '',
    description: '',
    incident_date: new Date().toISOString().split('T')[0],
    reporter_name: '',
    reporter_phone: '',
    image_url: ''
  });

  useEffect(() => {
    fetch('/api/schools')
      .then(res => res.json())
      .then(data => setSchools(data));
  }, []);

  const sendNotifications = async (incident: any) => {
    const school = schools.find(s => s.id === incident.school_id);
    const message = `🚨 รายงานเหตุการณ์ใหม่!\nโรงเรียน: ${school?.school_name || 'ไม่ระบุ'}\nประเภท: ${incident.category}\nผู้แจ้ง: ${incident.reporter_name}\nเบอร์ติดต่อ: ${incident.reporter_phone}\nรายละเอียด: ${incident.description}`;

    // LINE Notify
    if (settings.enableLineNotify && settings.lineNotifyToken) {
      console.log('Sending LINE Notification...', message);
      // In a real app, this would be a call to your backend which then calls LINE Notify API
      // fetch('/api/notify/line', { method: 'POST', body: JSON.stringify({ token: settings.lineNotifyToken, message }) });
    }

    // Email Notification
    if (settings.enableEmailNotify && settings.emailRecipient) {
      console.log('Sending Email Notification to:', settings.emailRecipient, message);
      // In a real app, this would be a call to your backend which then sends an email
      // fetch('/api/notify/email', { method: 'POST', body: JSON.stringify({ to: settings.emailRecipient, subject: 'รายงานเหตุการณ์ใหม่', message }) });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        // Send notifications
        await sendNotifications(formData);

        Swal.fire({
          title: 'ส่งรายงานสำเร็จ',
          text: 'ระบบได้รับข้อมูลเหตุการณ์ของท่านแล้ว เจ้าหน้าที่จะเร่งดำเนินการตรวจสอบ',
          icon: 'success',
          confirmButtonText: 'ตกลง',
          confirmButtonColor: '#10b981'
        }).then(() => {
          navigate('/');
        });
      }
    } catch (error) {
      Swal.fire('เกิดข้อผิดพลาด', 'ไม่สามารถส่งรายงานได้ในขณะนี้', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center space-x-2 text-slate-500 hover:text-slate-800 mb-8 transition-colors"
      >
        <ChevronLeft className="h-5 w-5" />
        <span>ย้อนกลับ</span>
      </button>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden"
      >
        <div className="bg-red-600 p-8 text-white">
          <div className="flex items-center space-x-4 mb-2">
            <AlertTriangle className="h-8 w-8" />
            <h1 className="text-2xl font-bold">รายงานเหตุการณ์ไม่ปลอดภัย</h1>
          </div>
          <p className="text-red-100 font-light">กรุณากรอกข้อมูลตามความเป็นจริงเพื่อให้เจ้าหน้าที่เข้าช่วยเหลือได้อย่างรวดเร็ว</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">สถานศึกษา *</label>
              <select
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all"
                value={formData.school_id}
                onChange={(e) => setFormData({ ...formData, school_id: e.target.value })}
              >
                <option value="">เลือกโรงเรียน</option>
                {schools.map(s => <option key={s.id} value={s.id}>{s.school_name} ({s.province})</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">ประเภทภัย *</label>
              <select
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <option value="">เลือกประเภท</option>
                {INCIDENT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">ชื่อผู้แจ้ง *</label>
              <input
                required
                type="text"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all"
                value={formData.reporter_name}
                onChange={(e) => setFormData({ ...formData, reporter_name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">เบอร์โทรศัพท์ติดต่อ *</label>
              <input
                required
                type="tel"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all"
                value={formData.reporter_phone}
                onChange={(e) => setFormData({ ...formData, reporter_phone: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">รายละเอียดเหตุการณ์ *</label>
            <textarea
              required
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">รูปภาพประกอบ (ถ้ามี)</label>
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-200 border-dashed rounded-xl cursor-pointer bg-slate-50 hover:bg-slate-100 transition-all">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Camera className="w-8 h-8 mb-3 text-slate-400" />
                  <p className="text-sm text-slate-500">คลิกเพื่อแนบรูปภาพ</p>
                </div>
                <input type="file" className="hidden" accept="image/*" />
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2 bg-red-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-red-700 transition-all shadow-lg shadow-red-100 disabled:opacity-50"
          >
            <Send className="h-5 w-5" />
            <span>{loading ? 'กำลังส่งข้อมูล...' : 'ส่งรายงานเหตุการณ์'}</span>
          </button>
        </form>
      </motion.div>
    </div>
  );
}
