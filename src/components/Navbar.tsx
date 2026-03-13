import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Shield, LogIn, LogOut, User as UserIcon, Settings, Home, School, Map as MapIcon, BarChart2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { User } from '../types';
import { useSettings } from '../contexts/SettingsContext';

export default function Navbar() {
  const { settings } = useSettings();
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [schoolName, setSchoolName] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      
      // Fetch school name if school_id exists
      if (parsedUser.school_id) {
        fetch('/api/schools')
          .then(res => res.json())
          .then(schools => {
            const school = schools.find((s: any) => s.id === parsedUser.school_id);
            if (school) {
              setSchoolName(school.school_name);
            }
          });
      } else {
        setSchoolName(null);
      }
    }
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  const navItems = [
    { name: 'หน้าแรก', path: '/', icon: Home },
    { name: 'รายชื่อสถานศึกษา', path: '/schools', icon: School },
    { name: 'แผนที่เหตุการณ์', path: '/map', icon: MapIcon },
    { name: 'รายงานสถิติ', path: '/reports', icon: BarChart2 },
  ];

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3">
              <div className="bg-emerald-600 p-2 rounded-lg overflow-hidden flex items-center justify-center w-12 h-12">
                {settings.logoUrl ? (
                  <img src={settings.logoUrl} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  <Shield className="h-8 w-8 text-white" />
                )}
              </div>
              <div className="flex flex-col">
                <span className="text-emerald-700 font-bold text-lg leading-tight">
                  {settings.orgNameTh}
                </span>
                <span className="text-slate-500 text-xs font-medium">
                  {settings.orgNameEn}
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2",
                  location.pathname === item.path
                    ? "text-emerald-600 bg-emerald-50"
                    : "text-slate-600 hover:text-emerald-600 hover:bg-slate-50"
                )}
              >
                <item.icon className="h-4 w-4" />
                <span>{item.name}</span>
              </Link>
            ))}
            
            <div className="ml-4 pl-4 border-l border-slate-200 flex items-center space-x-3">
              {user ? (
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2 bg-slate-50 pl-1.5 pr-3 py-1 rounded-xl border border-slate-100">
                    <div className="bg-white p-1 rounded-full shadow-sm border border-slate-100">
                      <UserIcon className="h-3.5 w-3.5 text-emerald-600" />
                    </div>
                    <span className="text-xs font-bold text-slate-700 whitespace-nowrap">{user.name}</span>
                  </div>

                  <div className="flex items-center space-x-1">
                    {user.role === 'Admin Central' && (
                      <Link
                        to="/admin"
                        className="bg-slate-800 text-white p-1.5 rounded-lg hover:bg-slate-700 transition-all shadow-sm flex items-center justify-center"
                        title="แผงควบคุมผู้ดูแลระบบ"
                      >
                        <Settings className="h-4 w-4" />
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                      title="ออกจากระบบ"
                    >
                      <LogOut className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center space-x-2 bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-all shadow-md shadow-emerald-100"
                >
                  <LogIn className="h-4 w-4" />
                  <span>เข้าสู่ระบบ</span>
                </Link>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-md text-slate-600 hover:text-emerald-600 hover:bg-slate-100 focus:outline-none"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 animate-in slide-in-from-top duration-300">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "px-3 py-2 rounded-md text-base font-medium flex items-center gap-3",
                  location.pathname === item.path
                    ? "text-emerald-600 bg-emerald-50"
                    : "text-slate-600 hover:text-emerald-600 hover:bg-slate-50"
                )}
              >
                <item.icon className="h-5 w-5" />
                <span>{item.name}</span>
              </Link>
            ))}
            <div className="pt-4 pb-3 border-t border-slate-100">
              {user ? (
                <div className="px-3 space-y-3">
                  <div className="flex items-center space-x-3 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <div className="bg-white p-2 rounded-full shadow-sm border border-slate-100">
                      <UserIcon className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div className="flex items-center">
                      <div className="text-base font-bold text-slate-800 leading-tight whitespace-nowrap">{user.name}</div>
                    </div>
                  </div>
                  <div className="flex flex-col space-y-2">
                    {user.role === 'Admin Central' && (
                      <Link
                        to="/admin"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center justify-center space-x-2 w-full bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-medium"
                      >
                        <Settings className="h-4 w-4" />
                        <span>แผงควบคุมผู้ดูแลระบบ</span>
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="block w-full text-center bg-slate-100 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium"
                    >
                      ออกจากระบบ
                    </button>
                  </div>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="mx-3 flex items-center justify-center space-x-2 bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
                >
                  <LogIn className="h-4 w-4" />
                  <span>เข้าสู่ระบบ</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
