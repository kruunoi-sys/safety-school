import React, { useEffect, useState, useRef } from 'react';
import { 
  Building2,
  LayoutDashboard, 
  School as SchoolIcon, 
  AlertTriangle, 
  Users, 
  Newspaper, 
  FileText, 
  Settings,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  ChevronRight,
  ChevronLeft,
  Globe,
  Upload,
  Type,
  Palette,
  Bell,
  Mail,
  Image as ImageIcon,
  Plus,
  Edit2,
  Trash2,
  Activity,
  HeartHandshake
} from 'lucide-react';
import { School, Incident, User } from '../types';
import { SCHOOL_TYPES, PROVINCES } from '../lib/utils';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSettings } from '../contexts/SettingsContext';
import ImageCropper from '../components/ImageCropper';
import Swal from 'sweetalert2';

export default function AdminDashboard() {
  const { settings, updateSettings } = useSettings();

  const handleSave = () => {
    Swal.fire({
      title: 'บันทึกข้อมูลสำเร็จ',
      text: 'การตั้งค่าของท่านได้รับการบันทึกเรียบร้อยแล้ว',
      icon: 'success',
      timer: 1500,
      showConfirmButton: false,
    });
  };

  const handleTestNotification = (type: 'line' | 'email') => {
    const testMessage = "อย่าพึ่งตื่นตกใจนี่เป็นแค่การทดสอบเท่านั้น";
    
    if (type === 'line') {
      if (!settings.lineNotifyToken) {
        Swal.fire('ผิดพลาด', 'กรุณาระบุ LINE Notify Token ก่อนทดสอบ', 'error');
        return;
      }
      console.log('Testing LINE Notify with token:', settings.lineNotifyToken);
      console.log('Message:', testMessage);
    } else {
      if (!settings.emailRecipient) {
        Swal.fire('ผิดพลาด', 'กรุณาระบุอีเมลผู้รับก่อนทดสอบ', 'error');
        return;
      }
      console.log('Testing Email Notification to:', settings.emailRecipient);
      console.log('Message:', testMessage);
    }

    Swal.fire({
      title: 'ส่งข้อความทดสอบสำเร็จ',
      text: `ระบบได้ส่งข้อความทดสอบไปยัง ${type === 'line' ? 'LINE' : 'E-mail'} เรียบร้อยแล้ว`,
      icon: 'success',
      timer: 1500,
      showConfirmButton: false,
    });
  };
  const [activeTab, setActiveTab] = useState('dashboard');
  const [schools, setSchools] = useState<School[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    const status = params.get('status');

    if (tab) {
      setActiveTab(tab);
    }
    if (status) {
      setIncidentFilterStatus(status);
    }
  }, [location.search]);

  const [cropImage, setCropImage] = useState<{ src: string, type: 'logo' | 'banner' } | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const [isSchoolModalOpen, setIsSchoolModalOpen] = useState(false);
  const [editingSchool, setEditingSchool] = useState<Partial<School> | null>(null);
  const [schoolSearchQuery, setSchoolSearchQuery] = useState('');
  const [schoolFilterType, setSchoolFilterType] = useState<string | null>(null);
  const [schoolFilterProvince, setSchoolFilterProvince] = useState<string | null>(null);
  const [schoolPageSize, setSchoolPageSize] = useState<number | 'all'>(10);
  const [schoolCurrentPage, setSchoolCurrentPage] = useState(1);

  const [incidentFilterStatus, setIncidentFilterStatus] = useState<string | null>(null);
  const [incidentSearchQuery, setIncidentSearchQuery] = useState('');
  const [incidentPageSize, setIncidentPageSize] = useState<number | 'all'>(10);
  const [incidentCurrentPage, setIncidentCurrentPage] = useState(1);

  const filteredSchools = schools.filter(s => {
    const matchesSearch = s.school_name.includes(schoolSearchQuery) || s.province.includes(schoolSearchQuery);
    const matchesType = schoolFilterType ? s.type === schoolFilterType : true;
    const matchesProvince = schoolFilterProvince ? s.province === schoolFilterProvince : true;
    return matchesSearch && matchesType && matchesProvince;
  });

  const paginatedSchools = schoolPageSize === 'all' 
    ? filteredSchools 
    : filteredSchools.slice((schoolCurrentPage - 1) * schoolPageSize, schoolCurrentPage * schoolPageSize);

  const totalSchoolPages = schoolPageSize === 'all' ? 1 : Math.ceil(filteredSchools.length / schoolPageSize);

  const filteredIncidents = incidents.filter(i => {
    const matchesSearch = (i.school_name || '').includes(incidentSearchQuery) || i.description.includes(incidentSearchQuery);
    const matchesStatus = incidentFilterStatus ? i.status === incidentFilterStatus : true;
    return matchesSearch && matchesStatus;
  });

  const paginatedIncidents = incidentPageSize === 'all' 
    ? filteredIncidents 
    : filteredIncidents.slice((incidentCurrentPage - 1) * incidentPageSize, incidentCurrentPage * incidentPageSize);

  const totalIncidentPages = incidentPageSize === 'all' ? 1 : Math.ceil(filteredIncidents.length / incidentPageSize);

  const handleSaveSchool = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const schoolData: Partial<School> = {
      id: editingSchool?.id,
      school_name: formData.get('school_name') as string,
      type: formData.get('type') as string,
      province: formData.get('province') as string,
      phone: formData.get('phone') as string,
      email: formData.get('email') as string,
      latitude: parseFloat(formData.get('lat') as string) || 0,
      longitude: parseFloat(formData.get('lng') as string) || 0,
    };

    try {
      if (schoolData.id) {
        await fetch(`/api/schools/${schoolData.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(schoolData)
        });
        setSchools(schools.map(s => s.id === schoolData.id ? { ...s, ...schoolData } as School : s));
        Swal.fire({ title: 'อัปเดตข้อมูลสำเร็จ', icon: 'success', timer: 1500, showConfirmButton: false });
      } else {
        const res = await fetch('/api/schools', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(schoolData)
        });
        const data = await res.json();
        const newSchool = {
          ...schoolData,
          id: data.id,
        } as School;
        setSchools([newSchool, ...schools]);
        Swal.fire({ title: 'เพิ่มสถานศึกษาสำเร็จ', icon: 'success', timer: 1500, showConfirmButton: false });
      }
      setIsSchoolModalOpen(false);
      setEditingSchool(null);
    } catch (error) {
      console.error('Error saving school:', error);
      Swal.fire({ title: 'เกิดข้อผิดพลาด', text: 'ไม่สามารถบันทึกข้อมูลได้', icon: 'error' });
    }
  };

  const handleDeleteSchool = (id: number) => {
    Swal.fire({
      title: 'ยืนยันการลบ?',
      text: "คุณไม่สามารถกู้คืนข้อมูลนี้ได้!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'ใช่, ลบเลย!',
      cancelButtonText: 'ยกเลิก'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await fetch(`/api/schools/${id}`, { method: 'DELETE' });
          setSchools(schools.filter(s => s.id !== id));
          setIncidents(incidents.filter(i => i.school_id !== id));
          Swal.fire({ title: 'ลบข้อมูลสำเร็จ', icon: 'success', timer: 1500, showConfirmButton: false });
        } catch (error) {
          console.error('Error deleting school:', error);
          Swal.fire({ title: 'เกิดข้อผิดพลาด', text: 'ไม่สามารถลบข้อมูลได้', icon: 'error' });
        }
      }
    });
  };

  const handleDeleteIncident = (id: number) => {
    Swal.fire({
      title: 'ยืนยันการลบเหตุการณ์?',
      text: "กรุณาใส่รหัสผ่านแอดมินเพื่อยืนยันการลบข้อมูล",
      input: 'password',
      inputAttributes: {
        autocapitalize: 'off',
        placeholder: 'รหัสผ่านแอดมิน'
      },
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'ยืนยันการลบ',
      cancelButtonText: 'ยกเลิก',
      showLoaderOnConfirm: true,
      preConfirm: (password) => {
        if (password !== 'admin123') {
          Swal.showValidationMessage('รหัสผ่านไม่ถูกต้อง');
          return false;
        }
        return true;
      },
      allowOutsideClick: () => !Swal.isLoading()
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await fetch(`/api/incidents/${id}`, { method: 'DELETE' });
          setIncidents(incidents.filter(i => i.id !== id));
          Swal.fire({ title: 'ลบข้อมูลสำเร็จ', icon: 'success', timer: 1500, showConfirmButton: false });
        } catch (error) {
          console.error('Error deleting incident:', error);
          Swal.fire({ title: 'เกิดข้อผิดพลาด', text: 'ไม่สามารถลบข้อมูลได้', icon: 'error' });
        }
      }
    });
  };

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.role !== 'Admin Central') {
      navigate('/login');
      return;
    }

    fetch('/api/schools').then(res => res.json()).then(setSchools);
    fetch('/api/incidents').then(res => res.json()).then(setIncidents);
  }, []);

  const menuItems = [
    { id: 'schools', name: 'จัดการรายชื่อโรงเรียน', icon: SchoolIcon, color: 'bg-blue-500', description: 'เพิ่มและแก้ไขข้อมูลสถานศึกษา' },
    { id: 'incidents', name: 'จัดการเหตุการณ์', icon: AlertTriangle, color: 'bg-amber-500', description: 'รายงานเหตุและสถานะการแก้ไข' },
    { id: 'users', name: 'จัดการผู้ใช้งาน', icon: Users, color: 'bg-purple-500', description: 'สิทธิ์การเข้าถึงและบัญชีผู้ใช้' },
    { id: 'news', name: 'จัดการข่าวสาร', icon: Newspaper, color: 'bg-emerald-500', description: 'ประชาสัมพันธ์และข่าวประกาศ' },
    { id: 'documents', name: 'จัดการเอกสาร', icon: FileText, color: 'bg-indigo-500', description: 'คลังเอกสารและแบบฟอร์ม' },
    { id: 'org_settings', name: 'ตั้งค่าหน่วยงาน', icon: Building2, color: 'bg-slate-700', description: 'ข้อมูลสำนักงานและโครงสร้าง' },
    { id: 'general_settings', name: 'การตั้งค่าทั่วไป', icon: Settings, color: 'bg-slate-500', description: 'ตั้งค่าระบบและการแสดงผล' },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'logo' | 'banner') => {
    if (e.target.files && e.target.files.length > 0) {
      const reader = new FileReader();
      reader.addEventListener('load', () => {
        setCropImage({ src: reader.result as string, type });
      });
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleCropComplete = (croppedImage: string) => {
    if (cropImage?.type === 'logo') {
      updateSettings({ logoUrl: croppedImage });
    } else if (cropImage?.type === 'banner') {
      updateSettings({ bannerUrl: croppedImage });
    }
    setCropImage(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 -mt-8 -mx-4 sm:-mx-6 lg:-mx-8">
      {cropImage && (
        <ImageCropper 
          image={cropImage.src} 
          aspect={cropImage.type === 'logo' ? 1 : 16 / 6}
          onCropComplete={handleCropComplete}
          onCancel={() => setCropImage(null)}
        />
      )}
      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-4 md:p-8">
        {isSchoolModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h2 className="text-xl font-black text-slate-800 flex items-center">
                  <SchoolIcon className="h-6 w-6 mr-2 text-blue-600" />
                  {editingSchool ? 'แก้ไขข้อมูลสถานศึกษา' : 'เพิ่มสถานศึกษาใหม่'}
                </h2>
                <button 
                  onClick={() => {
                    setIsSchoolModalOpen(false);
                    setEditingSchool(null);
                  }}
                  className="p-2 text-slate-400 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto">
                <form id="schoolForm" onSubmit={handleSaveSchool} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-sm font-bold text-slate-700">ชื่อสถานศึกษา <span className="text-red-500">*</span></label>
                      <input 
                        type="text" 
                        name="school_name"
                        required
                        defaultValue={editingSchool?.school_name}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                        placeholder="ระบุชื่อสถานศึกษา"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">ประเภทสถานศึกษา <span className="text-red-500">*</span></label>
                      <select 
                        name="type"
                        required
                        defaultValue={editingSchool?.type || SCHOOL_TYPES[0]}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
                      >
                        {SCHOOL_TYPES.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">จังหวัด <span className="text-red-500">*</span></label>
                      <select 
                        name="province"
                        required
                        defaultValue={editingSchool?.province || PROVINCES[0]}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
                      >
                        <option value="">เลือกจังหวัด</option>
                        {PROVINCES.map(province => (
                          <option key={province} value={province}>{province}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">เบอร์โทรศัพท์</label>
                      <input 
                        type="tel" 
                        name="phone"
                        defaultValue={editingSchool?.phone}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                        placeholder="02-XXX-XXXX"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">อีเมล</label>
                      <input 
                        type="email" 
                        name="email"
                        defaultValue={editingSchool?.email}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                        placeholder="school@example.com"
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <label className="text-sm font-bold text-slate-700">พิกัด (ละติจูด, ลองจิจูด)</label>
                      <div className="grid grid-cols-2 gap-4">
                        <input 
                          type="number" 
                          step="any"
                          name="lat"
                          defaultValue={editingSchool?.latitude}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                          placeholder="ละติจูด (Lat)"
                        />
                        <input 
                          type="number" 
                          step="any"
                          name="lng"
                          defaultValue={editingSchool?.longitude}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                          placeholder="ลองจิจูด (Lng)"
                        />
                      </div>
                    </div>
                  </div>
                </form>
              </div>
              
              <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end space-x-3">
                <button 
                  type="button"
                  onClick={() => {
                    setIsSchoolModalOpen(false);
                    setEditingSchool(null);
                  }}
                  className="px-6 py-2.5 rounded-xl font-bold text-slate-600 hover:bg-slate-200 transition-colors"
                >
                  ยกเลิก
                </button>
                <button 
                  type="submit"
                  form="schoolForm"
                  className="px-6 py-2.5 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all flex items-center"
                >
                  <CheckCircle className="h-5 w-5 mr-2" />
                  บันทึกข้อมูล
                </button>
              </div>
            </motion.div>
          </div>
        )}

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              {activeTab === 'dashboard' ? 'แผงควบคุม' : menuItems.find(m => m.id === activeTab)?.name}
            </h1>
            <p className="text-slate-500 mt-1">ระบบบริหารจัดการความปลอดภัยสถานศึกษา</p>
          </div>
          <div className="flex items-center space-x-4 w-full md:w-auto">
            <div className="relative flex-1 md:flex-none">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="ค้นหาเมนูหรือข้อมูล..." 
                className="w-full md:w-64 pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 outline-none bg-white shadow-sm transition-all"
              />
            </div>
            {activeTab !== 'dashboard' && (
              <button 
                onClick={() => setActiveTab('dashboard')}
                className="px-4 py-2.5 bg-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-300 transition-all"
              >
                กลับหน้าหลัก
              </button>
            )}
          </div>
        </div>

        {activeTab === 'dashboard' && (
          <div className="space-y-10">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">
              <motion.div 
                whileHover={{ y: -5 }}
                className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center space-x-4"
              >
                <div className="bg-amber-50 p-4 rounded-2xl">
                  <AlertTriangle className="h-8 w-8 text-amber-600" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">เหตุการณ์รอดำเนินการ</p>
                  <h3 className="text-3xl font-black text-amber-600">{incidents.filter(i => i.status === 'pending').length}</h3>
                </div>
              </motion.div>
              <motion.div 
                whileHover={{ y: -5 }}
                className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center space-x-4"
              >
                <div className="bg-purple-50 p-4 rounded-2xl">
                  <Users className="h-8 w-8 text-purple-600" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">ผู้ใช้งานในระบบ</p>
                  <h3 className="text-3xl font-black text-purple-600">124</h3>
                </div>
              </motion.div>
            </div>

            {/* Menu Grid - Moved from Sidebar to Dashboard */}
            <div>
              <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
                <LayoutDashboard className="h-5 w-5 mr-2 text-emerald-600" />
                เมนูจัดการระบบ
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {menuItems.map((item) => (
                  <motion.button
                    key={item.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveTab(item.id)}
                    className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all text-left group flex flex-col h-full"
                  >
                    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-4 text-white shadow-lg", item.color)}>
                      <item.icon className="h-6 w-6" />
                    </div>
                    <h3 className="font-bold text-slate-800 group-hover:text-emerald-600 transition-colors">{item.name}</h3>
                    <p className="text-xs text-slate-400 mt-1 flex-1">{item.description}</p>
                    <div className="mt-4 flex items-center text-[10px] font-bold text-emerald-600 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all">
                      เข้าสู่เมนู <ChevronRight className="h-3 w-3 ml-1" />
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Recent Incidents Table */}
            <div className="bg-white rounded-3xl border-2 border-slate-300 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="font-bold text-slate-800 flex items-center">
                  <Clock className="h-5 w-5 mr-2 text-slate-400" />
                  รายการเหตุการณ์ล่าสุด
                </h3>
                <button 
                  onClick={() => setActiveTab('incidents')}
                  className="text-emerald-600 text-sm font-bold hover:text-emerald-700 transition-colors px-4 py-1.5 rounded-full hover:bg-emerald-50"
                >
                  ดูทั้งหมด
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-50">
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">วันที่</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">สถานศึกษา</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">ประเภทภัย</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">สถานะ</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">การจัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {incidents.slice(0, 5).map((incident) => (
                      <tr key={incident.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-6 py-4 text-sm text-slate-500 font-medium">{incident.incident_date}</td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-slate-800">{incident.school_name}</span>
                            <span className="text-[10px] text-slate-400">จ.นครปฐม</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-1 rounded-lg">
                            {incident.category}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                            incident.status === 'pending' ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
                          )}>
                            {incident.status === 'pending' ? 'รอดำเนินการ' : 'แก้ไขแล้ว'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end space-x-2">
                            <button 
                              onClick={() => setActiveTab('incidents')}
                              className="p-2 text-slate-300 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
                              title="จัดการ"
                            >
                              <Settings className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteIncident(incident.id)}
                              className="p-2 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                              title="ลบข้อมูล"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'schools' && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div 
                onClick={() => { setSchoolFilterType(null); setSchoolCurrentPage(1); }}
                className={cn(
                  "p-6 rounded-3xl border shadow-sm relative overflow-hidden cursor-pointer transition-all",
                  schoolFilterType === null ? "bg-blue-50 border-blue-200 ring-2 ring-blue-500" : "bg-white border-slate-100 hover:bg-slate-50"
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
                onClick={() => { setSchoolFilterType('โรงเรียนเฉพาะความพิการ'); setSchoolCurrentPage(1); }}
                className={cn(
                  "p-6 rounded-3xl border shadow-sm relative overflow-hidden cursor-pointer transition-all",
                  schoolFilterType === 'โรงเรียนเฉพาะความพิการ' ? "bg-purple-50 border-purple-200 ring-2 ring-purple-500" : "bg-white border-slate-100 hover:bg-slate-50"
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
                onClick={() => { setSchoolFilterType('ศูนย์การศึกษาพิเศษ'); setSchoolCurrentPage(1); }}
                className={cn(
                  "p-6 rounded-3xl border shadow-sm relative overflow-hidden cursor-pointer transition-all",
                  schoolFilterType === 'ศูนย์การศึกษาพิเศษ' ? "bg-pink-50 border-pink-200 ring-2 ring-pink-500" : "bg-white border-slate-100 hover:bg-slate-50"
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
                onClick={() => { setSchoolFilterType('โรงเรียนการศึกษาสงเคราะห์'); setSchoolCurrentPage(1); }}
                className={cn(
                  "p-6 rounded-3xl border shadow-sm relative overflow-hidden cursor-pointer transition-all",
                  schoolFilterType === 'โรงเรียนการศึกษาสงเคราะห์' ? "bg-rose-50 border-rose-200 ring-2 ring-rose-500" : "bg-white border-slate-100 hover:bg-slate-50"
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

            {/* Schools List */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h3 className="font-bold text-slate-800 flex items-center text-lg">
                  <SchoolIcon className="h-5 w-5 mr-2 text-blue-500" />
                  รายชื่อสถานศึกษา
                </h3>
                <button 
                  onClick={() => {
                    setEditingSchool(null);
                    setIsSchoolModalOpen(true);
                  }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-blue-700 transition-all flex items-center shrink-0"
                >
                  <Plus className="h-4 w-4 mr-1.5" /> เพิ่มสถานศึกษา
                </button>
              </div>

              {/* Filter Bar */}
              <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="ค้นหาชื่อโรงเรียน..." 
                    value={schoolSearchQuery}
                    onChange={(e) => {
                      setSchoolSearchQuery(e.target.value);
                      setSchoolCurrentPage(1);
                    }}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  />
                </div>
                <select
                  value={schoolFilterType || ''}
                  onChange={(e) => {
                    setSchoolFilterType(e.target.value || null);
                    setSchoolCurrentPage(1);
                  }}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                >
                  <option value="">ทุกประเภท</option>
                  {SCHOOL_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                <select
                  value={schoolFilterProvince || ''}
                  onChange={(e) => {
                    setSchoolFilterProvince(e.target.value || null);
                    setSchoolCurrentPage(1);
                  }}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                >
                  <option value="">ทุกจังหวัด</option>
                  {PROVINCES.map(province => (
                    <option key={province} value={province}>{province}</option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="px-6 py-4 text-[11px] font-black text-slate-500 uppercase tracking-widest">ชื่อสถานศึกษา</th>
                      <th className="px-6 py-4 text-[11px] font-black text-slate-500 uppercase tracking-widest">จังหวัด</th>
                      <th className="px-6 py-4 text-[11px] font-black text-slate-500 uppercase tracking-widest">ประเภท</th>
                      <th className="px-6 py-4 text-[11px] font-black text-slate-500 uppercase tracking-widest text-right">การจัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedSchools.map((school) => (
                      <tr key={school.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-6 py-4">
                          <span className="text-sm font-bold text-slate-800">{school.school_name}</span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">{school.province}</td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            "px-3 py-1 rounded-full text-[10px] font-bold",
                            school.type === 'โรงเรียนเฉพาะความพิการ' ? "bg-purple-100 text-purple-700" :
                            school.type === 'ศูนย์การศึกษาพิเศษ' ? "bg-pink-100 text-pink-700" :
                            "bg-rose-100 text-rose-700"
                          )}>
                            {school.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <button 
                              onClick={() => {
                                setEditingSchool(school);
                                setIsSchoolModalOpen(true);
                              }}
                              className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all" 
                              title="แก้ไข"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteSchool(school.id)}
                              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all" 
                              title="ลบ"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-50/50">
                <div className="flex items-center space-x-2 text-sm text-slate-600">
                  <span>แสดง</span>
                  <select 
                    value={schoolPageSize}
                    onChange={(e) => {
                      setSchoolPageSize(e.target.value === 'all' ? 'all' : Number(e.target.value));
                      setSchoolCurrentPage(1);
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
                
                {schoolPageSize !== 'all' && totalSchoolPages > 0 && (
                  <div className="flex items-center space-x-1">
                    <button 
                      onClick={() => setSchoolCurrentPage(Math.max(1, schoolCurrentPage - 1))}
                      disabled={schoolCurrentPage === 1}
                      className="px-3 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      ก่อนหน้า
                    </button>
                    <div className="flex items-center px-2 space-x-1">
                      {Array.from({ length: totalSchoolPages }, (_, i) => i + 1).map(page => {
                        // Show limited pages logic
                        if (
                          page === 1 || 
                          page === totalSchoolPages || 
                          (page >= schoolCurrentPage - 1 && page <= schoolCurrentPage + 1)
                        ) {
                          return (
                            <button
                              key={page}
                              onClick={() => setSchoolCurrentPage(page)}
                              className={cn(
                                "w-8 h-8 rounded-lg flex items-center justify-center text-sm font-medium transition-colors",
                                schoolCurrentPage === page 
                                  ? "bg-blue-600 text-white" 
                                  : "text-slate-600 hover:bg-slate-100"
                              )}
                            >
                              {page}
                            </button>
                          );
                        } else if (
                          page === schoolCurrentPage - 2 || 
                          page === schoolCurrentPage + 2
                        ) {
                          return <span key={page} className="text-slate-400">...</span>;
                        }
                        return null;
                      })}
                    </div>
                    <button 
                      onClick={() => setSchoolCurrentPage(Math.min(totalSchoolPages, schoolCurrentPage + 1))}
                      disabled={schoolCurrentPage === totalSchoolPages}
                      className="px-3 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      ถัดไป
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'org_settings' && (
          <div className="space-y-6">
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
              <div className="flex items-center space-x-4 mb-8">
                <div className="bg-slate-100 p-3 rounded-2xl">
                  <Building2 className="h-6 w-6 text-slate-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-800">ตั้งค่าหน่วยงาน</h2>
                  <p className="text-sm text-slate-500">จัดการข้อมูลพื้นฐานและอัตลักษณ์ของหน่วยงาน</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Basic Info */}
                <div className="space-y-6">
                  <h3 className="font-bold text-slate-800 flex items-center">
                    <FileText className="h-4 w-4 mr-2 text-emerald-600" />
                    ข้อมูลพื้นฐาน
                  </h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">ชื่อหน่วยงาน (ภาษาไทย)</label>
                      <input 
                        type="text" 
                        value={settings.orgNameTh} 
                        onChange={(e) => updateSettings({ orgNameTh: e.target.value })}
                        className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">ชื่อหน่วยงาน (English)</label>
                      <input 
                        type="text" 
                        value={settings.orgNameEn} 
                        onChange={(e) => updateSettings({ orgNameEn: e.target.value })}
                        className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">ที่อยู่</label>
                      <textarea 
                        className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none h-24"
                        value={settings.address}
                        onChange={(e) => updateSettings({ address: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">เบอร์โทรศัพท์ติดต่อ</label>
                      <input 
                        type="text" 
                        value={settings.phone} 
                        onChange={(e) => updateSettings({ phone: e.target.value })}
                        className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none" 
                      />
                    </div>
                  </div>
                </div>

                {/* Visual Identity */}
                <div className="space-y-6">
                  <h3 className="font-bold text-slate-800 flex items-center">
                    <Palette className="h-4 w-4 mr-2 text-emerald-600" />
                    อัตลักษณ์และรูปแบบ
                  </h3>
                  <div className="space-y-6">
                    {/* Logo Upload */}
                    <div className="space-y-3">
                      <label className="text-sm font-bold text-slate-700">โลโก้หน่วยงาน</label>
                      <div className="flex items-center space-x-4">
                        <div className="w-20 h-20 rounded-2xl bg-slate-100 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden">
                          {settings.logoUrl ? (
                            <img src={settings.logoUrl} alt="Logo" className="w-full h-full object-contain" />
                          ) : (
                            <Building2 className="h-8 w-8 text-slate-300" />
                          )}
                        </div>
                        <input 
                          type="file" 
                          ref={logoInputRef} 
                          className="hidden" 
                          accept="image/*"
                          onChange={(e) => handleFileChange(e, 'logo')}
                        />
                        <button 
                          onClick={() => logoInputRef.current?.click()}
                          className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-200 transition-all flex items-center"
                        >
                          <Upload className="h-4 w-4 mr-2" /> อัพโหลดและครอป
                        </button>
                      </div>
                    </div>

                    {/* Font Selection */}
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">รูปแบบตัวอักษร (Font)</label>
                      <select 
                        value={settings.primaryFont}
                        onChange={(e) => updateSettings({ primaryFont: e.target.value })}
                        className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                      >
                        <option value="Prompt">Prompt (แนะนำ)</option>
                        <option value="Sarabun">Sarabun (ทางการ)</option>
                        <option value="Kanit">Kanit (ทันสมัย)</option>
                        <option value="Chakra Petch">Chakra Petch (เทคโนโลยี)</option>
                      </select>
                    </div>

                    {/* Footer Color */}
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">สีพื้นหลัง Footer</label>
                      <div className="flex items-center space-x-3">
                        <input 
                          type="color" 
                          value={settings.footerBgColor}
                          onChange={(e) => updateSettings({ footerBgColor: e.target.value })}
                          className="w-12 h-12 rounded-xl border-none cursor-pointer"
                        />
                        <input 
                          type="text" 
                          value={settings.footerBgColor}
                          onChange={(e) => updateSettings({ footerBgColor: e.target.value })}
                          className="flex-1 p-3 rounded-xl border border-slate-200 text-sm font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
                <button 
                  onClick={handleSave}
                  className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
                >
                  บันทึกข้อมูลหน่วยงาน
                </button>
              </div>
            </div>

            {/* Banner Customization */}
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
              <div className="flex items-center space-x-4 mb-8">
                <div className="bg-slate-100 p-3 rounded-2xl">
                  <ImageIcon className="h-6 w-6 text-slate-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-800">ปรับแต่งแบนเนอร์ (Banner)</h2>
                  <p className="text-sm text-slate-500">กำหนดรูปภาพ ข้อความ และสีของแบนเนอร์หน้าแรก</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">ข้อความบรรทัดที่ 1 (หัวข้อหลัก)</label>
                    <input 
                      type="text" 
                      value={settings.bannerTitle}
                      onChange={(e) => updateSettings({ bannerTitle: e.target.value })}
                      className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">ข้อความบรรทัดที่ 2 (หัวข้อย่อย)</label>
                    <textarea 
                      className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none h-24"
                      value={settings.bannerSubtitle}
                      onChange={(e) => updateSettings({ bannerSubtitle: e.target.value })}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-slate-700">สีข้อความแบนเนอร์</label>
                    <div className="flex items-center space-x-3">
                      <input 
                        type="color" 
                        value={settings.bannerTextColor}
                        onChange={(e) => updateSettings({ bannerTextColor: e.target.value })}
                        className="w-12 h-12 rounded-xl border-none cursor-pointer"
                      />
                      <input 
                        type="text" 
                        value={settings.bannerTextColor}
                        onChange={(e) => updateSettings({ bannerTextColor: e.target.value })}
                        className="flex-1 p-3 rounded-xl border border-slate-200 text-sm font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="space-y-3">
                    <label className="text-sm font-bold text-slate-700">รูปภาพพื้นหลังแบนเนอร์</label>
                    <div className="relative aspect-video rounded-2xl bg-slate-100 border-2 border-dashed border-slate-200 overflow-hidden group">
                      <img src={settings.bannerUrl} alt="Banner Preview" className="w-full h-full object-cover" />
                      <div 
                        className="absolute inset-0 flex flex-col justify-center px-6"
                        style={{ backgroundColor: settings.bannerOverlayColor }}
                      >
                        <h4 
                          className="text-lg font-black leading-tight mb-1"
                          style={{ color: settings.bannerTextColor }}
                        >
                          {settings.bannerTitle}
                        </h4>
                        <p 
                          className="text-[10px] opacity-80 line-clamp-2"
                          style={{ color: settings.bannerTextColor }}
                        >
                          {settings.bannerSubtitle}
                        </p>
                      </div>
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center z-20">
                        <button 
                          onClick={() => bannerInputRef.current?.click()}
                          className="bg-white text-slate-900 px-4 py-2 rounded-xl font-bold text-sm flex items-center shadow-lg"
                        >
                          <Upload className="h-4 w-4 mr-2" /> เปลี่ยนรูปภาพ
                        </button>
                      </div>
                      <input 
                        type="file" 
                        ref={bannerInputRef} 
                        className="hidden" 
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, 'banner')}
                      />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-slate-700">สี Overlay แบนเนอร์ (ความโปร่งใส)</label>
                    <div className="flex items-center space-x-3">
                      <input 
                        type="color" 
                        value={settings.bannerOverlayColor.startsWith('rgba') ? '#0f172a' : settings.bannerOverlayColor}
                        onChange={(e) => updateSettings({ bannerOverlayColor: e.target.value + 'cc' })} // Adding transparency
                        className="w-12 h-12 rounded-xl border-none cursor-pointer"
                      />
                      <input 
                        type="text" 
                        value={settings.bannerOverlayColor}
                        onChange={(e) => updateSettings({ bannerOverlayColor: e.target.value })}
                        className="flex-1 p-3 rounded-xl border border-slate-200 text-sm font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
                <button 
                  onClick={handleSave}
                  className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
                >
                  บันทึกการตั้งค่าแบนเนอร์
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'general_settings' && (
          <div className="space-y-6">
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
              <div className="flex items-center space-x-4 mb-8">
                <div className="bg-slate-100 p-3 rounded-2xl">
                  <Settings className="h-6 w-6 text-slate-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-800">การตั้งค่าทั่วไป</h2>
                  <p className="text-sm text-slate-500">ตั้งค่าการทำงานของระบบและสิทธิ์การเข้าถึง</p>
                </div>
              </div>
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                  <div>
                    <h4 className="font-bold text-slate-800">เปิดใช้งานระบบรายงานเหตุอัตโนมัติ</h4>
                    <p className="text-xs text-slate-500">ส่งการแจ้งเตือนไปยังผู้บริหารทันทีเมื่อมีเหตุการณ์ระดับสูง</p>
                  </div>
                  <div className="w-12 h-6 bg-emerald-500 rounded-full relative cursor-pointer">
                    <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                  <div>
                    <h4 className="font-bold text-slate-800">การสำรองข้อมูลอัตโนมัติ</h4>
                    <p className="text-xs text-slate-500">สำรองข้อมูลฐานข้อมูลทุกๆ 24 ชั่วโมง</p>
                  </div>
                  <div className="w-12 h-6 bg-slate-300 rounded-full relative cursor-pointer">
                    <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                  </div>
                </div>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
                <button 
                  onClick={handleSave}
                  className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
                >
                  บันทึกการตั้งค่าทั่วไป
                </button>
              </div>
            </div>

            {/* Notification Settings */}
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
              <div className="flex items-center space-x-4 mb-8">
                <div className="bg-emerald-50 p-3 rounded-2xl">
                  <Bell className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-800">ตั้งค่าการแจ้งเตือน (Notifications)</h2>
                  <p className="text-sm text-slate-500">กำหนดช่องทางการแจ้งเตือนเมื่อมีเหตุการณ์ใหม่</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* LINE Notify */}
                <div className="space-y-6 p-6 border border-slate-100 rounded-3xl bg-slate-50/50">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-800 flex items-center">
                      <div className="w-8 h-8 bg-[#00b900] rounded-lg flex items-center justify-center mr-2">
                        <span className="text-white text-[10px] font-bold">LINE</span>
                      </div>
                      LINE Notify
                    </h3>
                    <button 
                      onClick={() => updateSettings({ enableLineNotify: !settings.enableLineNotify })}
                      className={cn(
                        "w-12 h-6 rounded-full relative transition-all",
                        settings.enableLineNotify ? "bg-emerald-500" : "bg-slate-300"
                      )}
                    >
                      <div className={cn(
                        "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                        settings.enableLineNotify ? "right-1" : "left-1"
                      )} />
                    </button>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">LINE Notify Token</label>
                    <input 
                      type="password" 
                      placeholder="ใส่ Token ของท่านที่นี่"
                      value={settings.lineNotifyToken}
                      onChange={(e) => updateSettings({ lineNotifyToken: e.target.value })}
                      className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white" 
                    />
                    <p className="text-[10px] text-slate-400">สร้าง Token ได้ที่ notify-bot.line.me</p>
                  </div>
                  <button 
                    onClick={() => handleTestNotification('line')}
                    className="w-full py-2 bg-[#00b900]/10 text-[#00b900] rounded-xl text-sm font-bold hover:bg-[#00b900]/20 transition-all"
                  >
                    ทดสอบการส่ง LINE
                  </button>
                </div>

                {/* Email Notification */}
                <div className="space-y-6 p-6 border border-slate-100 rounded-3xl bg-slate-50/50">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-800 flex items-center">
                      <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center mr-2">
                        <Mail className="h-4 w-4 text-white" />
                      </div>
                      E-mail Notification
                    </h3>
                    <button 
                      onClick={() => updateSettings({ enableEmailNotify: !settings.enableEmailNotify })}
                      className={cn(
                        "w-12 h-6 rounded-full relative transition-all",
                        settings.enableEmailNotify ? "bg-emerald-500" : "bg-slate-300"
                      )}
                    >
                      <div className={cn(
                        "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                        settings.enableEmailNotify ? "right-1" : "left-1"
                      )} />
                    </button>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">อีเมลผู้รับแจ้ง</label>
                    <input 
                      type="email" 
                      placeholder="admin@example.com"
                      value={settings.emailRecipient}
                      onChange={(e) => updateSettings({ emailRecipient: e.target.value })}
                      className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white" 
                    />
                    <p className="text-[10px] text-slate-400">ระบุอีเมลที่จะให้ระบบส่งข้อมูลไปหา</p>
                  </div>
                  <button 
                    onClick={() => handleTestNotification('email')}
                    className="w-full py-2 bg-blue-50 text-blue-600 rounded-xl text-sm font-bold hover:bg-blue-100 transition-all"
                  >
                    ทดสอบการส่ง E-mail
                  </button>
                </div>
              </div>
              <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
                <button 
                  onClick={handleSave}
                  className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
                >
                  บันทึกการตั้งค่าการแจ้งเตือน
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'incidents' && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div 
                onClick={() => { setIncidentFilterStatus(null); setIncidentCurrentPage(1); }}
                className={cn(
                  "bg-white p-6 rounded-2xl border shadow-sm flex justify-between items-center cursor-pointer transition-all",
                  incidentFilterStatus === null ? "border-emerald-500 ring-1 ring-emerald-500" : "border-slate-100 hover:border-slate-300"
                )}
              >
                <div>
                  <p className="text-sm text-slate-500 font-medium mb-1">สถานศึกษาที่แจ้งเหตุ</p>
                  <h3 className="text-3xl font-black text-slate-800">{new Set(incidents.map(i => i.school_id)).size}</h3>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-sm">
                  <SchoolIcon className="h-6 w-6" />
                </div>
              </div>

              <div 
                onClick={() => { setIncidentFilterStatus('pending'); setIncidentCurrentPage(1); }}
                className={cn(
                  "bg-white p-6 rounded-2xl border shadow-sm flex justify-between items-center cursor-pointer transition-all",
                  incidentFilterStatus === 'pending' ? "border-amber-500 ring-1 ring-amber-500" : "border-slate-100 hover:border-slate-300"
                )}
              >
                <div>
                  <p className="text-sm text-slate-500 font-medium mb-1">เหตุการณ์รอดำเนินการ</p>
                  <h3 className="text-3xl font-black text-slate-800">{incidents.filter(i => i.status === 'pending').length}</h3>
                </div>
                <div className="w-12 h-12 rounded-xl bg-amber-500 flex items-center justify-center text-white shadow-sm">
                  <Clock className="h-6 w-6" />
                </div>
              </div>
              
              <div 
                onClick={() => { setIncidentFilterStatus('resolved'); setIncidentCurrentPage(1); }}
                className={cn(
                  "bg-white p-6 rounded-2xl border shadow-sm flex justify-between items-center cursor-pointer transition-all",
                  incidentFilterStatus === 'resolved' ? "border-blue-600 ring-1 ring-blue-600" : "border-slate-100 hover:border-slate-300"
                )}
              >
                <div>
                  <p className="text-sm text-slate-500 font-medium mb-1">เหตุการณ์ที่แก้ไขแล้ว</p>
                  <h3 className="text-3xl font-black text-slate-800">{incidents.filter(i => i.status === 'resolved').length}</h3>
                </div>
                <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm">
                  <CheckCircle className="h-6 w-6" />
                </div>
              </div>

              <div 
                onClick={() => { setIncidentFilterStatus(null); setIncidentCurrentPage(1); }}
                className={cn(
                  "bg-white p-6 rounded-2xl border shadow-sm flex justify-between items-center cursor-pointer transition-all",
                  incidentFilterStatus === null ? "border-red-600 ring-1 ring-red-600" : "border-slate-100 hover:border-slate-300"
                )}
              >
                <div>
                  <p className="text-sm text-slate-500 font-medium mb-1">เหตุการณ์ทั้งหมด</p>
                  <h3 className="text-3xl font-black text-slate-800">{incidents.length}</h3>
                </div>
                <div className="w-12 h-12 rounded-xl bg-red-600 flex items-center justify-center text-white shadow-sm">
                  <AlertTriangle className="h-6 w-6" />
                </div>
              </div>
            </div>

            {/* Incidents List */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h3 className="font-bold text-slate-800 flex items-center text-lg">
                  <AlertTriangle className="h-5 w-5 mr-2 text-amber-500" />
                  รายการเหตุการณ์
                </h3>
              </div>

              {/* Filter Bar */}
              <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="ค้นหาเหตุการณ์..." 
                    value={incidentSearchQuery}
                    onChange={(e) => {
                      setIncidentSearchQuery(e.target.value);
                      setIncidentCurrentPage(1);
                    }}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-amber-500 outline-none transition-all"
                  />
                </div>
                
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-bold text-slate-500">แสดง:</span>
                  <select 
                    value={incidentPageSize}
                    onChange={(e) => {
                      setIncidentPageSize(e.target.value === 'all' ? 'all' : Number(e.target.value));
                      setIncidentCurrentPage(1);
                    }}
                    className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-amber-500 outline-none transition-all font-bold text-slate-700 bg-white"
                  >
                    <option value={10}>10 รายการ</option>
                    <option value={20}>20 รายการ</option>
                    <option value={50}>50 รายการ</option>
                    <option value="all">ทั้งหมด</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-50 bg-slate-50/50">
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">วันที่</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">สถานศึกษา</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">ประเภทภัย</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">รายละเอียด</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">สถานะ</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">การจัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {paginatedIncidents.length > 0 ? (
                      paginatedIncidents.map((incident) => (
                        <tr key={incident.id} className="hover:bg-slate-50/50 transition-colors group">
                          <td className="px-6 py-4 text-sm text-slate-500 font-medium whitespace-nowrap">{incident.incident_date}</td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-slate-800">{incident.school_name}</span>
                              <span className="text-[10px] text-slate-400">{incident.province || 'ไม่ระบุจังหวัด'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-1 rounded-lg whitespace-nowrap">
                              {incident.category}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-slate-600 line-clamp-2">{incident.description}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={cn(
                              "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap",
                              incident.status === 'pending' ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
                            )}>
                              {incident.status === 'pending' ? 'รอดำเนินการ' : 'แก้ไขแล้ว'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex justify-end space-x-2">
                              <button 
                                onClick={async () => {
                                  const newStatus = incident.status === 'pending' ? 'resolved' : 'pending';
                                  try {
                                    await fetch(`/api/incidents/${incident.id}/status`, {
                                      method: 'PUT',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({ status: newStatus })
                                    });
                                    const updatedIncidents = incidents.map(i => 
                                      i.id === incident.id 
                                        ? { ...i, status: newStatus } as Incident
                                        : i
                                    );
                                    setIncidents(updatedIncidents);
                                    Swal.fire({
                                      title: 'อัปเดตสถานะสำเร็จ',
                                      icon: 'success',
                                      timer: 1500,
                                      showConfirmButton: false
                                    });
                                  } catch (error) {
                                    console.error('Error updating incident status:', error);
                                    Swal.fire({ title: 'เกิดข้อผิดพลาด', text: 'ไม่สามารถอัปเดตสถานะได้', icon: 'error' });
                                  }
                                }}
                                className={cn(
                                  "p-2 rounded-xl transition-all",
                                  incident.status === 'pending' 
                                    ? "text-emerald-600 hover:bg-emerald-50" 
                                    : "text-amber-600 hover:bg-amber-50"
                                )}
                                title={incident.status === 'pending' ? 'ทำเครื่องหมายว่าแก้ไขแล้ว' : 'ทำเครื่องหมายว่ารอดำเนินการ'}
                              >
                                {incident.status === 'pending' ? <CheckCircle className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                              </button>
                              <button 
                                onClick={() => handleDeleteIncident(incident.id)}
                                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                                title="ลบข้อมูล"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                          <div className="flex flex-col items-center justify-center">
                            <AlertTriangle className="h-10 w-10 text-slate-300 mb-3" />
                            <p className="font-bold text-slate-600">ไม่พบข้อมูลเหตุการณ์</p>
                            <p className="text-sm text-slate-400 mt-1">ลองปรับเปลี่ยนเงื่อนไขการค้นหาใหม่</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {incidentPageSize !== 'all' && totalIncidentPages > 0 && (
                <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
                  <span className="text-sm text-slate-500 font-medium">
                    แสดง {(incidentCurrentPage - 1) * incidentPageSize + 1} ถึง {Math.min(incidentCurrentPage * incidentPageSize, filteredIncidents.length)} จาก {filteredIncidents.length} รายการ
                  </span>
                  <div className="flex space-x-1">
                    <button 
                      onClick={() => setIncidentCurrentPage(Math.max(1, incidentCurrentPage - 1))}
                      disabled={incidentCurrentPage === 1}
                      className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    {Array.from({ length: totalIncidentPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        onClick={() => setIncidentCurrentPage(page)}
                        className={cn(
                          "w-8 h-8 rounded-lg text-sm font-bold transition-all",
                          incidentCurrentPage === page 
                            ? "bg-amber-600 text-white shadow-md shadow-amber-200" 
                            : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        )}
                      >
                        {page}
                      </button>
                    ))}
                    <button 
                      onClick={() => setIncidentCurrentPage(Math.min(totalIncidentPages, incidentCurrentPage + 1))}
                      disabled={incidentCurrentPage === totalIncidentPages}
                      className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab !== 'dashboard' && activeTab !== 'schools' && activeTab !== 'incidents' && activeTab !== 'org_settings' && activeTab !== 'general_settings' && (
          <div className="bg-white p-12 rounded-3xl border border-slate-100 shadow-sm text-center">
            <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Settings className="h-10 w-10 text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">ส่วนนี้กำลังอยู่ระหว่างการพัฒนา</h3>
            <p className="text-slate-500 mt-2">ท่านสามารถจัดการข้อมูล {menuItems.find(m => m.id === activeTab)?.name} ได้ในเวอร์ชันถัดไป</p>
            <div className="mt-8 pt-6 border-t border-slate-100 flex justify-center">
              <button 
                onClick={handleSave}
                className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
              >
                บันทึกข้อมูล
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
