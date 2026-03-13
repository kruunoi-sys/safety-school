import React, { createContext, useContext, useState, useEffect } from 'react';

interface AppSettings {
  orgNameTh: string;
  orgNameEn: string;
  address: string;
  phone: string;
  logoUrl: string;
  bannerUrl: string;
  bannerTitle: string;
  bannerSubtitle: string;
  bannerTextColor: string;
  bannerOverlayColor: string;
  footerBgColor: string;
  primaryFont: string;
  lineNotifyToken: string;
  emailRecipient: string;
  enableLineNotify: boolean;
  enableEmailNotify: boolean;
}

const defaultSettings: AppSettings = {
  orgNameTh: 'สำนักบริหารการศึกษาพิเศษ',
  orgNameEn: 'Bureau of Special Education Administration',
  address: 'อาคาร สพฐ. 2 ชั้น 6 กระทรวงศึกษาธิการ ถ.ราชดำเนินนอก เขตดุสิต กรุงเทพฯ 10300',
  phone: '02-288-5544',
  logoUrl: '',
  bannerUrl: 'https://picsum.photos/seed/school-bg/1920/1080?blur=5',
  bannerTitle: 'ระบบบริหารจัดการสถานศึกษาปลอดภัย',
  bannerSubtitle: 'ศูนย์กลางการเฝ้าระวังและบริหารจัดการความปลอดภัยในสถานศึกษา สังกัดสำนักบริหารการศึกษาพิเศษ เพื่อความปลอดภัยของนักเรียนทุกคน',
  bannerTextColor: '#ffffff',
  bannerOverlayColor: 'rgba(15, 23, 42, 0.8)', // slate-900 with opacity
  footerBgColor: '#0f172a', // slate-900
  primaryFont: 'Prompt',
  lineNotifyToken: '',
  emailRecipient: '',
  enableLineNotify: false,
  enableEmailNotify: false,
};

interface SettingsContextType {
  settings: AppSettings;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('app_settings');
    return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
  });

  useEffect(() => {
    localStorage.setItem('app_settings', JSON.stringify(settings));
  }, [settings]);

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings }}>
      <link 
        rel="stylesheet" 
        href={`https://fonts.googleapis.com/css2?family=${settings.primaryFont.replace(/ /g, '+')}:wght@300;400;500;600;700;800&display=swap`} 
      />
      <style>
        {`
          * { font-family: "${settings.primaryFont}", sans-serif !important; }
          :root { 
            --app-font: "${settings.primaryFont}", sans-serif !important; 
            --font-sans: "${settings.primaryFont}", sans-serif !important; 
          }
          body { font-family: "${settings.primaryFont}", sans-serif !important; }
        `}
      </style>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
