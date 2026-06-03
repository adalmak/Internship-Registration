/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { Batch, Registration, Station } from "../types";
import { 
  User, 
  Mail, 
  Phone, 
  GraduationCap, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Bookmark, 
  MapPin,
  Check
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface StudentProps {
  batches: Batch[];
  registrations: Registration[];
  onRegister: (data: Omit<Registration, "id" | "registeredAt">) => boolean;
}

// =========================================================================
// 💡 คำแนะนำสำหรับการเพิ่ม/ลดปุ่มทางลัด (Shortcut Pills):
// คุณสามารถเพิ่ม ลบ หรือแก้ไขข้อความในอาเรย์ด้านล่างนี้ได้โดยตรง
// ระบบจะนำเอาค่าทั้งหมดนี้ไปแสดงเป็นปุ่มกดเลือกในหน้ากรอกข้อมูลให้น้องๆ ทันทีอย่างสวยงาม!
// =========================================================================

const POPULAR_UNIVERSITIES = [
  "มหาวิทยาลัยเชียงใหม่",
  "มหาวิทยาลัยแม่โจ้",
  "มหาวิทยาลัยธรรมศาสตร์",
  "มหาวิทยาลัยเกษตรศาสตร์",
  "มหาวิทยาลัยขอนแก่น",
  "มหาวิทยาลัยมหาสารคาม",
  "สถาบันเทคโนโลยีพระจอมเกล้าเจ้าคุณทหารลาดกระบัง",
  "มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าธนบุรี",
  "มหาวิทยาลัยเทคโนโลยีราชมงคล",
  "มหาวิทยาลัยราชภัฏ",
  "วิทยาลัยเกษตรและเทคโนโลยี",
  "วิทยาลัยเทคโนโลยีพาณิชยการ"
];

const POPULAR_MAJORS = [
  "เกษตรศาสตร์",
  "เกษตร",
  "ผลิตกรรมการเกษตร",
  "เทคโนโลยีการเกษตร",
  "เทคโนโลยีอุตสาหกรรมการเกษตร",
  "พืชศาสตร์",
  "พืชสวน",
  "กีฏวิทยาและโรคพืช",
  "พัฒนาผลิตภัณฑ์อุตสาหกรรมเกษตร",
  "การสื่อสารมวลชน",
  "โลจิสติกส์เกษตรและอาหาร",
  "วิศวกรรมอุตสาหการ",
  "การตลาด",
  "เทคโนโลยีสารสนเทศ",
  "วิทยาการจัดการ",
  "บริหารธุรกิจและการบัญชี",
  "วิทยาศาสตร์เครื่องสำอางค์",
  "อุตสาหกรรมเกษตร"
];

export default function StudentRegistration({ batches, registrations, onRegister }: StudentProps) {
  const activeBatches = useMemo(() => {
    const active = batches.filter(b => b.isActive);
    return active.length > 0 ? active : batches;
  }, [batches]);

  const [selectedBatchId, setSelectedBatchId] = useState<string>(() => {
    return activeBatches[0]?.id || "";
  });

  const selectedBatch = useMemo(() => {
    return batches.find(b => b.id === selectedBatchId);
  }, [batches, selectedBatchId]);

  const [selectedStationId, setSelectedStationId] = useState<string>("");
  
  // Student Form States
  const [studentName, setStudentName] = useState("");
  const [nickname, setNickname] = useState("");
  const [university, setUniversity] = useState("");
  const [major, setMajor] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [errorFeedback, setErrorFeedback] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [lastRegisteredStudent, setLastRegisteredStudent] = useState<string>("");
  const [lastRegisteredStation, setLastRegisteredStation] = useState<string>("");

  const getStationStats = (station: Station) => {
    const filled = registrations.filter(
      r => r.batchId === selectedBatchId && r.stationId === station.id
    ).length;
    const capacity = station.capacity;
    const remaining = capacity - filled;
    return { filled, capacity, remaining, isFull: remaining <= 0 };
  };

  const currentStationsStats = useMemo(() => {
    if (!selectedBatch) return [];
    return selectedBatch.stations.map(st => {
      const stats = getStationStats(st);
      return {
        ...st,
        ...stats
      };
    });
  }, [selectedBatch, registrations, selectedBatchId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorFeedback(null);

    if (!selectedBatchId) {
      setErrorFeedback("กรุณาเลือกเลือกรุ่นโครงการฝึกงาน");
      return;
    }
    if (!selectedStationId) {
      setErrorFeedback("กรุณาเลือกฐานกิจกรรมฝึกงานที่คุณสนใจ");
      return;
    }

    const targetStation = selectedBatch?.stations.find(s => s.id === selectedStationId);
    if (!targetStation) {
      setErrorFeedback("ไม่พบฐานกิจกรรมที่คุณเลือก");
      return;
    }

    const filledCount = registrations.filter(
      r => r.batchId === selectedBatchId && r.stationId === selectedStationId
    ).length;
    if (filledCount >= targetStation.capacity) {
      setErrorFeedback("ขออภัยด้วยครับ ฐานกิจกรรมนี้เต็มแล้ว กรุณาสลับเลือกฐานอื่นแทน");
      return;
    }

    if (!studentName.trim()) {
      setErrorFeedback("กรุณากรอก ชื่อ-นามสกุล ของตนเอง");
      return;
    }
    if (!nickname.trim()) {
      setErrorFeedback("กรุณากรอก ชื่อเล่น ของตนเอง");
      return;
    }
    if (!university.trim()) {
      setErrorFeedback("กรุณาระบุ สถาบันการศึกษา");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorFeedback("กรุณาระบุอีเมลติดต่อให้ถูกต้อง");
      return;
    }
    if (!phone.trim()) {
      setErrorFeedback("กรุณาระบุ เบอร์โทรศัพท์ที่ติดต่อได้สะดวก");
      return;
    }

    const success = onRegister({
      batchId: selectedBatchId,
      stationId: selectedStationId,
      studentName: studentName.trim(),
      nickname: nickname.trim(),
      university: university.trim(),
      major: major.trim(),
      email: email.trim(),
      phone: phone.trim(),
    });

    if (success) {
      setIsSuccess(true);
      setLastRegisteredStudent(studentName.trim());
      setLastRegisteredStation(targetStation.name);
      
      // Reset form controls
      setStudentName("");
      setNickname("");
      setUniversity("");
      setMajor("");
      setEmail("");
      setPhone("");
      setSelectedStationId("");
    } else {
      setErrorFeedback("การลงทะเบียนมีข้อผิดพลาดระบบขัดข้อง กรุณาลองใหม่อีกรอบ");
    }
  };

  return (
    <div id="student-registration-view" className="space-y-8">
      {/* Dynamic Success Splash Screen Overlay */}
      <AnimatePresence>
        {isSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              className="bg-white p-8 md:p-12 max-w-lg w-full text-center border-8 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] rounded-none relative"
            >
              <div className="mx-auto w-24 h-24 bg-[#06D6A0] text-black border-4 border-black flex items-center justify-center mb-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] animate-bounce font-black">
                <CheckCircle2 className="w-14 h-14" />
              </div>
              
              <h3 className="font-display text-3xl font-black uppercase italic tracking-tight text-[#073B4C]">
                ลงทะเบียนสำเร็จแล้วนะ!!! 🎉
              </h3>
              
              <p className="mt-4 text-[#073B4C] font-extrabold text-lg">
                ยินดีต้อนรับเข้าสู้ทีมฝึกงานรุ่นนี้ น้อง <span className="text-[#EF476F] font-black underline">{lastRegisteredStudent}</span>
              </p>

              <div className="my-6 p-5 border-4 border-black bg-[#FFD166] text-left shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <div className="text-xs text-[#073B4C] font-black uppercase tracking-widest mb-1.5">
                  ⚡ ฐานกิจกรรมที่คุณลงทะเบียนสำเร็จ:
                </div>
                <div className="font-display font-black text-xl text-[#073B4C] flex items-center gap-2 italic uppercase">
                  <Sparkles className="w-6 h-6 text-[#EF476F]" />
                  {lastRegisteredStation}
                </div>
                <div className="mt-3 text-xs text-[#073B4C] font-bold">
                  📍 ระบบประสานฝ่ายข้อมูลให้เรียบร้อยแล้ว เตรียมตัวเข้าสู้หลักสูตรการปฐมนิเทศได้แบบคูลๆ!
                </div>
              </div>

              <button
                id="close-success-btn"
                type="button"
                onClick={() => setIsSuccess(false)}
                className="w-full py-4 bg-[#06D6A0] hover:bg-[#05bf8e] text-[#073B4C] font-display font-black tracking-wider text-base border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:scale-95 transition-all outline-none uppercase italic"
              >
                เสร็จสิ้น / ลงทะเบียนนักศึกษาถัดไป 🚀
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Step 1: Base Selection (Left Column) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border-4 md:border-8 border-black p-6 md:p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] rounded-none">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <span className="bg-[#EF476F]/20 text-[#EF476F] font-display font-black text-xs px-3.5 py-1.5 border-2 border-black uppercase tracking-wider inline-block mb-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  ขั้นตอนที่ 1 / 2
                </span>
                <h2 className="font-display text-2xl md:text-3xl font-black uppercase italic tracking-tight text-[#073B4C] mt-1 flex items-center gap-2">
                  <Bookmark className="text-[#EF476F] w-7 h-7 stroke-[3px]" />
                  เลือกรุ่นและฐานกิจกรรม
                </h2>
                <p className="text-[#073B4C]/80 text-sm font-bold mt-2">
                  กรุณาเลือกรุ่นโครงการของคุณทางด้านบน จากนั้นคลิกเลือกฐานกิจกรรมที่สนใจเพื่อจับจองสิทธิ์ที่จำกัด
                </p>
              </div>
            </div>

            {/* Batch Selector Dropdown */}
            <div className="mb-8">
              <label className="block text-xs font-black uppercase text-[#073B4C] tracking-wide mb-2">
                เลือกโครงการ 🕒
              </label>
              {activeBatches.length === 0 ? (
                <div className="p-4 border-4 border-black bg-[#FFD166] text-[#073B4C] text-sm font-bold flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  ยังไม่เปิดรับสมัครรุ่นใดๆ ในสถิติปัจจุบัน กรุณาสร้างรุ่นฝึกงานในเมนูแอดมินก่อน
                </div>
              ) : (
                <div className="relative">
                  <select
                    id="registration-batch-select"
                    value={selectedBatchId}
                    onChange={(e) => {
                      setSelectedBatchId(e.target.value);
                      setSelectedStationId("");
                    }}
                    className="w-full bg-white border-4 border-black px-4 py-3.5 text-slate-800 font-bold focus:bg-[#06D6A0] outline-none rounded-none text-base transition-all appearance-none cursor-pointer"
                  >
                    {activeBatches.map(b => (
                      <option key={b.id} value={b.id} className="font-sans font-bold">
                        {b.name} {b.isActive ? "🟢 (กำลังเปิดรับสมัคร)" : "⏳ (ไม่ได้เปิดทางการ)"}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-black font-black">
                    ▼
                  </div>
                </div>
              )}
            </div>

            {/* Stations Selection Grid */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <span className="text-xs font-black uppercase text-[#073B4C] tracking-wider">
                  เลือกฐานกิจกรรมเรียนรู้ 💡
                </span>
                <span className="text-xs text-[#EF476F] font-black uppercase tracking-wide">
                  * กรุณาคลิกเพื่อสลับเลือกฐาน (ลิมิต 1 ฐาน)
                </span>
              </div>

              {!selectedBatch ? (
                <p className="text-slate-400 text-sm text-center py-8 font-bold">กรุณาเลือกรุ่นฝึกงานก่อนเพื่อเปิดแสดงฐานผลลัพธ์</p>
              ) : selectedBatch.stations.length === 0 ? (
                <div className="p-8 text-center text-[#073B4C] bg-amber-100 border-4 border-black border-dashed font-bold">
                  😞 ไม่พบข้อมูลฐานกิจกรรมของรุ่นนี้เลยจ้า แอดมินลืมเปิดใช่ไหมเนี่ย?
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {currentStationsStats.map((st) => {
                    const isSelected = selectedStationId === st.id;
                    const fillPercent = Math.min(100, Math.round((st.filled / st.capacity) * 100));
                    
                    return (
                      <button
                        id={`station-card-${st.id}`}
                        key={st.id}
                        type="button"
                        disabled={st.isFull && !isSelected}
                        onClick={() => setSelectedStationId(st.id)}
                        className={`text-left p-5 border-4 transition-all cursor-pointer relative flex flex-col justify-between overflow-hidden rounded-none ${
                          isSelected
                            ? "border-black bg-[#EF476F] text-white shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] translate-x-[-2px] translate-y-[-2px]"
                            : st.isFull
                            ? "border-black/30 bg-slate-100 text-slate-400 opacity-70 cursor-not-allowed"
                            : "border-black bg-white text-[#073B4C] hover:bg-[#06D6A0] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                        }`}
                      >
                        {isSelected && (
                          <div className="absolute top-3 right-3 bg-white text-black p-1 shadow-sm border-2 border-black rounded-none">
                            <Check className="w-3.5 h-3.5 stroke-[4px]" />
                          </div>
                        )}

                        {st.isFull && (
                          <div className="absolute top-3 right-3 bg-black text-white font-display font-black text-[10px] px-2 py-0.5">
                            FULL
                          </div>
                        )}

                        <div className="w-full">
                          <div className={`font-display font-black text-base uppercase italic leading-none tracking-tight mb-4 ${isSelected ? 'text-white' : 'text-[#073B4C]'}`}>
                            {st.name}
                          </div>
                          
                          <div className={`mt-4 flex items-center justify-between text-xs font-black ${isSelected ? 'text-white' : 'text-[#073B4C]'}`}>
                            <div>ยอดลงทะเบียน</div>
                            <div className={st.isFull ? "text-slate-400" : isSelected ? "text-white underline font-black" : "text-[#073B4C] font-black"}>
                              {st.filled} / {st.capacity} คน
                            </div>
                          </div>

                          {/* Progress Meter bar */}
                          <div className="w-full bg-black/10 border-2 border-black h-4 mt-2 overflow-hidden rounded-none">
                            <div
                              className={`h-full transition-all duration-500 ${
                                st.isFull 
                                  ? "bg-slate-400" 
                                  : isSelected 
                                  ? "bg-white" 
                                  : "bg-[#06D6A0]"
                              }`}
                              style={{ width: `${fillPercent}%` }}
                            />
                          </div>
                        </div>

                        <div className={`mt-5 pt-3 border-t-2 border-black/20 text-xs font-bold flex items-center gap-1.5 ${isSelected ? 'text-white' : 'text-[#073B4C]'}`}>
                          <MapPin className="w-4 h-4 text-inherit" />
                          <span>สถิติที่เหลือ {st.remaining} สิทธิ์</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Step 2: Student Information (Right Column) */}
        <div className="lg:col-span-5">
          <form 
            id="student-info-form"
            onSubmit={handleSubmit} 
            className="bg-white border-4 md:border-8 border-black p-6 md:p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] rounded-none space-y-5"
          >
            <div>
              <span className="bg-[#118AB2]/20 text-[#118AB2] font-display font-black text-xs px-3.5 py-1.5 border-2 border-black uppercase tracking-wider inline-block mb-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                ขั้นตอนที่ 2 / 2
              </span>
              <h2 className="font-display text-2xl md:text-3xl font-black uppercase italic tracking-tight text-[#073B4C] mt-1 flex items-center gap-2">
                <User className="text-[#118AB2] w-7 h-7 stroke-[3px]" />
                กรอกโปรไฟล์นักศึกษา
              </h2>
            </div>

            {errorFeedback && (
              <div className="p-3.5 border-4 border-black bg-[#EF476F] text-white font-bold text-xs leading-relaxed flex items-start gap-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <AlertCircle className="w-5 h-5 flex-shrink-0 text-white mt-0.5" />
                <div>{errorFeedback}</div>
              </div>
            )}

            {/* Full Name */}
            <div>
              <label className="block text-xs font-black uppercase text-[#073B4C] tracking-wide mb-1.5">
                ชื่อ-นามสกุล *
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-black font-bold">
                  <User className="w-4 h-4 stroke-[3px]" />
                </div>
                <input
                  id="student-name-input"
                  type="text"
                  required
                  placeholder="เช่น พิมพ์ฝัน มั่นคง"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full bg-white border-4 border-black pl-11 pr-4 py-3 placeholder:text-slate-400 text-[#073B4C] font-extrabold focus:bg-[#EF476F]/10 outline-none rounded-none text-sm"
                />
              </div>
            </div>

            {/* Nickname */}
            <div>
              <label className="block text-xs font-black uppercase text-[#073B4C] tracking-wide mb-1.5">
                ชื่อเล่น (NICKNAME) *
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-black font-bold">
                  <User className="w-4 h-4 stroke-[3px]" />
                </div>
                <input
                  id="student-nickname-input"
                  type="text"
                  required
                  placeholder="เช่น ต้นข้าว, เมฆ"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full bg-white border-4 border-black pl-11 pr-4 py-3 placeholder:text-slate-400 text-[#073B4C] font-extrabold focus:bg-[#EF476F]/10 outline-none rounded-none text-sm"
                />
              </div>
            </div>

            {/* University & SUGGESTION PILLS */}
            <div>
              <label className="block text-xs font-black uppercase text-[#073B4C] tracking-wide mb-1.5">
                สถาบันศึกษา (UNIVERSITY) *
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-black font-bold">
                  <GraduationCap className="w-4 h-4 stroke-[3px]" />
                </div>
                <input
                  id="student-university-input"
                  type="text"
                  required
                  placeholder="สถาบันหรือมหาวิทยาลัยของคุณ"
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  className="w-full bg-white border-4 border-black pl-11 pr-4 py-3 placeholder:text-slate-400 text-[#073B4C] font-extrabold focus:bg-[#EF476F]/10 outline-none rounded-none text-sm"
                />
              </div>
              
              <div className="mt-2.5 flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pt-1 pb-1">
                {POPULAR_UNIVERSITIES.map((univ) => (
                  <button
                    key={univ}
                    type="button"
                    onClick={() => setUniversity(univ)}
                    className="text-[10px] uppercase font-black tracking-wider border-2 border-black bg-[#FFD166] text-black px-2 py-1.5 rounded-none hover:bg-white transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none cursor-pointer"
                  >
                    + {univ.split(" (")[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Major & SUGGESTION PILLS */}
            <div>
              <label className="block text-xs font-black uppercase text-[#073B4C] tracking-wide mb-1.5">
                สาขาวิชา / คณะ (MAJOR)
              </label>
              <input
                id="student-major-input"
                type="text"
                placeholder="เช่น วิศวกรรมซอฟต์แวร์"
                value={major}
                onChange={(e) => setMajor(e.target.value)}
                className="w-full bg-white border-4 border-black px-4 py-3 placeholder:text-slate-400 text-[#073B4C] font-extrabold focus:bg-[#EF476F]/10 outline-none rounded-none text-sm"
              />
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {POPULAR_MAJORS.map((mj) => (
                  <button
                    key={mj}
                    type="button"
                    onClick={() => setMajor(mj)}
                    className="text-[10px] uppercase font-black tracking-wider border-2 border-black bg-[#06D6A0] text-black px-2 py-1.5 rounded-none hover:bg-white transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none cursor-pointer"
                  >
                    + {mj}
                  </button>
                ))}
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-black uppercase text-[#073B4C] tracking-wide mb-1.5">
                อีเมลติดต่อ (EMAIL) *
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-black font-bold">
                  <Mail className="w-4 h-4 stroke-[3px]" />
                </div>
                <input
                  id="student-email-input"
                  type="email"
                  required
                  placeholder="เช่น computer@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border-4 border-black pl-11 pr-4 py-3 placeholder:text-slate-400 text-[#073B4C] font-extrabold focus:bg-[#EF476F]/10 outline-none rounded-none text-sm"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-black uppercase text-[#073B4C] tracking-wide mb-1.5">
                เบอร์โทรศัพท์ (PHONE) *
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-black font-bold">
                  <Phone className="w-4 h-4 stroke-[3px]" />
                </div>
                <input
                  id="student-phone-input"
                  type="text"
                  required
                  placeholder="เช่น 089-123-4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-white border-4 border-black pl-11 pr-4 py-3 placeholder:text-slate-400 text-[#073B4C] font-extrabold focus:bg-[#EF476F]/10 outline-none rounded-none text-sm"
                />
              </div>
            </div>

            {/* Register button */}
            <button
              id="submit-registration-btn"
              type="submit"
              className="w-full py-4.5 bg-[#EF476F] text-white hover:bg-[#ff557c] font-display font-black tracking-wider text-base border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer outline-none mt-2 uppercase italic"
            >
              <Sparkles className="w-5 h-5 text-white animate-spin" />
              ลงทะเบียนเข้าสู่ระบบฝึกงานทันที!
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
