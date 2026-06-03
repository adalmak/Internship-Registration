/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Batch, Registration } from "./types";
import { DEFAULT_BATCHES, DEFAULT_REGISTRATIONS } from "./data";
import StudentRegistration from "./components/StudentRegistration";
import AdminDashboard from "./components/AdminDashboard";
import { 
  Sparkles, 
  Settings, 
  GraduationCap, 
  Heart, 
  Layers, 
  Info,
  ChevronRight,
  ClipboardCheck,
  CheckCircle2,
  BookmarkCheck,
  Lock,
  Unlock,
  ShieldAlert,
  Eye,
  EyeOff
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // Tabs: 'student' | 'admin'
  const [activeTab, setActiveTab] = useState<"student" | "admin">("student");

  // Admin password states
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem("is_admin_authenticated") === "true";
  });
  const [adminPassword, setAdminPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleVerifyPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    if (adminPassword === "AdminHRrpf2026") {
      setIsAdminAuthenticated(true);
      sessionStorage.setItem("is_admin_authenticated", "true");
      setAdminPassword("");
    } else {
      setPasswordError("❌ รหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบหรือรายงานหัวหน้าไอที!");
    }
  };

  const handleAdminLogout = () => {
    setIsAdminAuthenticated(false);
    sessionStorage.removeItem("is_admin_authenticated");
    setAdminPassword("");
    setPasswordError("");
  };

  // State Management with localStorage
  const [batches, setBatches] = useState<Batch[]>(() => {
    const localData = localStorage.getItem("intern_system_batches");
    if (localData) {
      try {
        return JSON.parse(localData);
      } catch (e) {
        console.error("Failed to parse batches", e);
      }
    }
    return DEFAULT_BATCHES;
  });

  const [registrations, setRegistrations] = useState<Registration[]>(() => {
    const localData = localStorage.getItem("intern_system_registrations");
    if (localData) {
      try {
        return JSON.parse(localData);
      } catch (e) {
        console.error("Failed to parse registrations", e);
      }
    }
    return DEFAULT_REGISTRATIONS;
  });

  // Sync state to local storage when state changes
  useEffect(() => {
    localStorage.setItem("intern_system_batches", JSON.stringify(batches));
  }, [batches]);

  useEffect(() => {
    localStorage.setItem("intern_system_registrations", JSON.stringify(registrations));
  }, [registrations]);

  // STUDENT: Handle registrations registration
  const handleRegisterStudent = (data: Omit<Registration, "id" | "registeredAt">): boolean => {
    try {
      const newReg: Registration = {
        ...data,
        id: `reg-${Date.now()}`,
        registeredAt: new Date().toISOString()
      };
      setRegistrations(prev => [newReg, ...prev]);
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  // ADMIN: Add/Edit/Delete batches & registrations
  const handleAddBatch = (newBatch: Batch) => {
    // If setting active, deactivate existing ones
    let updatedBatches = [...batches];
    if (newBatch.isActive) {
      updatedBatches = updatedBatches.map(b => ({ ...b, isActive: false }));
    }
    setBatches([newBatch, ...updatedBatches]);
  };

  const handleUpdateBatch = (updatedBatch: Batch) => {
    let updatedList = batches.map(b => b.id === updatedBatch.id ? updatedBatch : b);
    
    // Ensure if updatedBatch is set to Active, we turn off other active batches
    if (updatedBatch.isActive) {
      updatedList = updatedList.map(b => b.id === updatedBatch.id ? b : { ...b, isActive: false });
    }
    setBatches(updatedList);
  };

  const handleDeleteBatch = (batchId: string) => {
    setBatches(prev => prev.filter(b => b.id !== batchId));
    // Cascade delete student registrations associated with this batch
    setRegistrations(prev => prev.filter(r => r.batchId !== batchId));
  };

  const handleDeleteRegistration = (regId: string) => {
    setRegistrations(prev => prev.filter(r => r.id !== regId));
  };

  const handleResetAll = () => {
    setBatches([]);
    setRegistrations([]);
  };

  const handleLoadSeedData = () => {
    setBatches(DEFAULT_BATCHES);
    setRegistrations(DEFAULT_REGISTRATIONS);
  };

  return (
    <div className="min-h-screen bg-[#FFD166] text-[#073B4C] font-sans pb-16 selection:bg-[#EF476F] selection:text-white relative">
      
      {/* Neo-brutalist custom structural grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#073b4c_1px,transparent_1px),linear-gradient(to_bottom,#073b4c_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-10 -z-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        {/* Artistic Flair Neo-Brutalist Top Bar Header */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 bg-[#FFD166] border-8 border-black p-6 md:p-8 shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
          {/* Aesthetic background stripe */}
          <div className="absolute top-0 right-0 w-24 h-full bg-[#118AB2]/10 skew-x-12 -z-10 pointer-events-none" />
          
          <div className="flex flex-col">
            <div className="bg-[#EF476F] text-white px-4 py-1.5 text-xs font-bold uppercase tracking-widest inline-block border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] self-start mb-3 font-display">
              🚀 REGISTRATION SYSTEM
            </div>
            <h1 className="font-display font-black text-4xl sm:text-6xl italic uppercase leading-none tracking-tighter text-[#073B4C]">
              Intern <span className="text-[#118AB2]">Batch Connect</span>
            </h1>
            <p className="text-[#073B4C] text-sm font-extrabold mt-3 max-w-xl">
              กำหนดจำนวนฐานกิจกรรมฝึกงานและจำนวนโควตาต่อรุ่น เพื่อจัดที่นั่งลงทะเบียนและเลือกฐานวิชาชีพสำหรับการศึกษาดูงาน!
            </p>
          </div>

          {/* Neo-Brutalist Tab Switcher Buttons */}
          <div className="flex flex-wrap gap-4 items-center self-start lg:self-auto">
            <button
              id="toggle-student-view"
              type="button"
              onClick={() => setActiveTab("student")}
              className={`px-5 py-3.5 border-4 border-black font-display font-black text-sm uppercase italic tracking-wider transition-all cursor-pointer ${
                activeTab === "student"
                  ? "bg-white text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] translate-x-[-2px] translate-y-[-2px]"
                  : "bg-[#06D6A0] text-[#073B4C] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:scale-95"
              }`}
            >
              <span className="flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 stroke-[3px]" />
                สำหรับนักศึกษาฝึกงาน
              </span>
            </button>
            
            <button
              id="toggle-admin-view"
              type="button"
              onClick={() => setActiveTab("admin")}
              className={`px-5 py-3.5 border-4 border-black font-display font-black text-sm uppercase italic tracking-wider transition-all cursor-pointer ${
                activeTab === "admin"
                  ? "bg-white text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] translate-x-[-2px] translate-y-[-2px]"
                  : "bg-[#118AB2] text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:scale-95"
              }`}
            >
              <span className="flex items-center gap-2">
                <Settings className="w-5 h-5 stroke-[3px]" />
                แผงควบคุมแอดมิน backoffice
              </span>
            </button>
          </div>
        </header>

        {/* Informative Step banner depending on active tab with a flat block accent */}
        <div className="mb-8">
          <AnimatePresence mode="wait">
            {activeTab === "student" ? (
              <motion.div
                key="student-info"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-[#118AB2] text-white border-4 border-black p-5 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex items-start gap-4"
              >
                <div className="p-2 bg-white text-[#073B4C] border-2 border-black inline-block font-black">
                  <Info className="w-6 h-6 stroke-[3px]" />
                </div>
                <div className="text-xs sm:text-sm font-bold leading-relaxed">
                  <span className="text-[#FFD166] text-base uppercase font-black tracking-wider block mb-1">
                    💡 GUIDE: ขั้นตอนร่วมจองฐานกิจกรรม
                  </span> 
                  เลือกรุ่นที่นักถมกลุ่มงานทางซ้ายมือ ค้นพบฐานและคลิกเลือก (สังเกตสถานะผู้จอง ยอดคงเหลือ และขีดสูงสุด) จากนั้นให้กรอกใบสมัครเรียนรู้ประวัตินักศึกษาให้สมบูรณ์ทางด้านขวา ยืนยันผลสแกนสิทธิ์ได้ทันทีเลยครับ!
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="admin-info"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-[#EF476F] text-white border-4 border-black p-5 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex flex-col md:flex-row items-start justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-white text-[#EF476F] border-2 border-black inline-block font-black">
                    <Settings className="w-6 h-6 stroke-[3px]" />
                  </div>
                  <div className="text-xs sm:text-sm font-bold leading-relaxed font-sans">
                    <span className="text-[#FFD166] text-base uppercase font-black tracking-wider block mb-1">
                      🛠️ ADMIN CONTROL: แผงงานบริหารภายใน
                    </span>
                    {!isAdminAuthenticated ? (
                      <span>โปรดระบุและยืนยันรหัสผ่านความปลอดภัยในการเข้าถึงฐานข้อมูลแผงควบคุมหลัก เพื่อป้องกันการละเมิดข้อมูลผู้บันทึกรายชื่อ </span>
                    ) : (
                      <span>คุณมีสิทธิ์กำหนดค่าสิทธิรุ่นพี่-รุ่นน้อง มอบหมายจำนวนฐาน ชื่อคอร์ส และลิมิตจำนวนคนต่อฐานได้โดยตรง ค้นหาคัดกรอง หรือกดปุ่ม 🟢 ส่งออกเป็นไฟล์ CSV เพื่อส่งต่อเข้า Excel ได้อย่างรวดเร็ว</span>
                    )}
                  </div>
                </div>
                {isAdminAuthenticated && (
                  <button
                    type="button"
                    onClick={handleAdminLogout}
                    className="bg-black hover:bg-white text-white hover:text-black border-4 border-black font-display font-black text-xs px-4 py-2.5 shadow-[3px_3px_0px_0px_rgba(255,255,255,1)] uppercase tracking-wider transition-all cursor-pointer rounded-none whitespace-nowrap self-stretch md:self-auto text-center"
                  >
                    🔒 ล็อกเอาท์ความปลอดภัย
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Primary View Workspace */}
        <main className="min-h-[400px]">
          <AnimatePresence mode="wait">
            {activeTab === "student" ? (
              <motion.div
                key="student-registration-container"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
              >
                <StudentRegistration
                  batches={batches}
                  registrations={registrations}
                  onRegister={handleRegisterStudent}
                />
              </motion.div>
            ) : !isAdminAuthenticated ? (
              <motion.div
                key="admin-password-lock-container"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="max-w-md mx-auto bg-white border-8 border-black p-6 md:p-8 shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] text-[#073B4C] rounded-none"
              >
                <div className="text-center mb-6">
                  <div className="mx-auto w-16 h-16 bg-[#EF476F]/20 text-[#EF476F] border-4 border-black flex items-center justify-center mb-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] animate-pulse rounded-none">
                    <Lock className="w-8 h-8 stroke-[3.5px]" />
                  </div>
                  <h2 className="font-display font-black text-2xl uppercase tracking-tight italic">
                    สิทธิควบคุมเข้าถึงแอดมิน
                  </h2>
                  <p className="text-xs text-[#073B4C]/85 font-black mt-1 uppercase tracking-wider">
                    SECURITY ACCESS CONTROL REQUIRED
                  </p>
                </div>

                <form onSubmit={handleVerifyPassword} className="space-y-4">
                  {passwordError && (
                    <div className="p-3 bg-[#EF476F] text-white border-4 border-black text-xs font-black flex items-start gap-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                      <ShieldAlert className="w-5 h-5 flex-shrink-0" />
                      <span>{passwordError}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-black uppercase text-slate-500 tracking-wider mb-2">
                      รหัสผ่านแอดมินหลังบ้าน (ADMIN PASSWORD) *
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        placeholder="••••••••••••••"
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        className="w-full bg-white border-4 border-black px-4 py-3 text-[#073B4C] font-black focus:bg-[#EF476F]/5 outline-none rounded-none text-base tracking-widest placeholder:tracking-normal placeholder:text-slate-300"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-black hover:text-[#EF476F] transition-colors focus:outline-none cursor-pointer p-1"
                      >
                        {showPassword ? (
                          <EyeOff className="w-5 h-5 stroke-[2.5px]" />
                        ) : (
                          <Eye className="w-5 h-5 stroke-[2.5px]" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4.5 bg-[#EF476F] text-white hover:bg-[#ff557c] font-display font-black tracking-wider text-sm border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer outline-none uppercase italic"
                  >
                    <Unlock className="w-4 h-4 stroke-[3px]" />
                    ยืนยันตัวตนเข้ารหัสผ่านหลัก
                  </button>
                </form>

                <div className="mt-6 pt-5 border-t-2 border-black/10 text-center text-[10px] text-slate-500 font-bold">
                  📍 รหัสผ่านได้รับการรักษาความปลอดภัยภายในเซสชันบราว์เซอร์ของแอดมิน
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="admin-dashboard-container"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
              >
                <AdminDashboard
                  batches={batches}
                  registrations={registrations}
                  onAddBatch={handleAddBatch}
                  onUpdateBatch={handleUpdateBatch}
                  onDeleteBatch={handleDeleteBatch}
                  onDeleteRegistration={handleDeleteRegistration}
                  onResetAll={handleResetAll}
                  onLoadSeedData={handleLoadSeedData}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Decorative footer */}
      <footer className="mt-20 border-t-4 border-black py-8 bg-[#073B4C] text-white text-center font-display">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="text-xs font-black tracking-widest uppercase text-[#FFD166]">
            // SYSTEM ACTIVE // PLATFORM_VERSION: INT-15.96
          </div>
          <p className="flex items-center gap-1.5 text-xs font-bold font-sans">
            Made with <Heart className="w-4 h-4 text-[#EF476F] fill-[#EF476F]" /> for Intern Batches and Mentors 2026.
          </p>
          <div className="flex gap-2">
            <div className="w-5 h-5 bg-black border border-white"></div>
            <div className="w-5 h-5 bg-[#EF476F] border border-white"></div>
            <div className="w-5 h-5 bg-[#06D6A0] border border-white"></div>
            <div className="w-5 h-5 bg-[#118AB2] border border-white"></div>
          </div>
        </div>
      </footer>
    </div>
  );
}
