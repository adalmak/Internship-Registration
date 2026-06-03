/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { Batch, Registration, Station } from "../types";
import { 
  Plus, 
  Trash2, 
  Search, 
  Download, 
  Calendar, 
  Users, 
  Layers, 
  Edit, 
  AlertCircle, 
  Check, 
  RefreshCcw, 
  Sparkles,
  Phone,
  Mail,
  GraduationCap
} from "lucide-react";

interface AdminProps {
  batches: Batch[];
  registrations: Registration[];
  onAddBatch: (batch: Batch) => void;
  onUpdateBatch: (batch: Batch) => void;
  onDeleteBatch: (batchId: string) => void;
  onDeleteRegistration: (regId: string) => void;
  onResetAll: () => void;
  onLoadSeedData: () => void;
}

export default function AdminDashboard({
  batches,
  registrations,
  onAddBatch,
  onUpdateBatch,
  onDeleteBatch,
  onDeleteRegistration,
  onResetAll,
  onLoadSeedData,
}: AdminProps) {
  // Batch designer states
  const [isEditingBatch, setIsEditingBatch] = useState<boolean>(false);
  const [editingBatchId, setEditingBatchId] = useState<string | null>(null);
  
  const [batchName, setBatchName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isBatchActive, setIsBatchActive] = useState(true);
  
  // Array of stations in the creation form
  const [formStations, setFormStations] = useState<{ id: string; name: string; capacity: number }[]>([
    { id: "st-temp-1", name: "🎨 UX/UI & Product Design", capacity: 8 },
    { id: "st-temp-2", name: "💻 Full-Stack Development", capacity: 10 },
  ]);

  // Search and view filters
  const [selectedExploreBatchId, setSelectedExploreBatchId] = useState<string>(() => {
    return batches[0]?.id || "all";
  });
  const [selectedExploreStationId, setSelectedExploreStationId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccessMessage, setFormSuccessMessage] = useState<string | null>(null);

  // Computed stations options for the explore section
  const exploreBatch = useMemo(() => {
    return batches.find(b => b.id === selectedExploreBatchId);
  }, [batches, selectedExploreBatchId]);

  // Filtered registrations
  const filteredRegistrations = useMemo(() => {
    return registrations.filter(reg => {
      // Filter by batch
      if (selectedExploreBatchId !== "all" && reg.batchId !== selectedExploreBatchId) {
        return false;
      }
      // Filter by station
      if (selectedExploreStationId !== "all" && reg.stationId !== selectedExploreStationId) {
        return false;
      }
      // Filter by query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const mtchName = reg.studentName.toLowerCase().includes(query);
        const mtchId = reg.nickname.toLowerCase().includes(query);
        const mtchUniv = reg.university.toLowerCase().includes(query);
        const mtchMajor = reg.major.toLowerCase().includes(query);
        return mtchName || mtchId || mtchUniv || mtchMajor;
      }
      return true;
    });
  }, [registrations, selectedExploreBatchId, selectedExploreStationId, searchQuery]);

  // Form: Add station row
  const handleAddStationRow = () => {
    const newId = `st-temp-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    setFormStations([...formStations, { id: newId, name: "", capacity: 5 }]);
  };

  // Form: Remove station row
  const handleRemoveStationRow = (idToRemove: string) => {
    if (formStations.length <= 1) {
      setFormError("รุ่นกิจกรรมฝึกงานต้องมีขั้นต่ำอย่างน้อย 1 ฐานความรู้ฝึกหัด");
      return;
    }
    setFormStations(formStations.filter(st => st.id !== idToRemove));
  };

  // Form: Update station input
  const handleUpdateStationField = (id: string, field: "name" | "capacity", value: any) => {
    setFormStations(prev => prev.map(st => {
      if (st.id === id) {
        return {
          ...st,
          [field]: field === "capacity" ? Math.max(1, parseInt(value) || 1) : value
        };
      }
      return st;
    }));
  };

  // Open creation panel
  const handleOpenCreation = () => {
    setIsEditingBatch(true);
    setEditingBatchId(null);
    setBatchName("");
    setStartDate(new Date().toISOString().split("T")[0]);
    
    const end = new Date();
    end.setMonth(end.getMonth() + 4);
    setEndDate(end.toISOString().split("T")[0]);
    setIsBatchActive(true);
    setFormStations([
      { id: `st-${Date.now()}-1`, name: "🎨 UX/UI & Product Design", capacity: 8 },
      { id: `st-${Date.now()}-2`, name: "💻 Full-Stack Development", capacity: 10 },
      { id: `st-${Date.now()}-3`, name: "🤖 Data Analytics & AI System", capacity: 6 }
    ]);
    setFormError(null);
  };

  // Load a batch to edit
  const handleLoadBatchForEdit = (batch: Batch) => {
    setIsEditingBatch(true);
    setEditingBatchId(batch.id);
    setBatchName(batch.name);
    setStartDate(batch.startDate);
    setEndDate(batch.endDate);
    setIsBatchActive(batch.isActive);
    setFormStations(batch.stations.map(st => ({ ...st })));
    setFormError(null);
  };

  // Submit batch creation or update
  const handleSaveBatch = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccessMessage(null);

    if (!batchName.trim()) {
      setFormError("กรุณากรอกระบุชื่อรุ่นโครงการฝึกงาน");
      return;
    }

    const emptyStations = formStations.some(st => !st.name.trim());
    if (emptyStations) {
      setFormError("กรุณากรอกชื่อฐานกิจกรรมฝึกงานทุกฐานให้สมบูรณ์");
      return;
    }

    const compiledStations: Station[] = formStations.map(st => ({
      id: st.id.startsWith("st-temp-") || st.id.startsWith("st-") ? `station-${Date.now()}-${Math.floor(Math.random() * 10000)}` : st.id,
      name: st.name.trim(),
      capacity: st.capacity
    }));

    const batchData: Batch = {
      id: editingBatchId || `batch-${Date.now()}`,
      name: batchName.trim(),
      startDate: startDate || new Date().toISOString().split("T")[0],
      endDate: endDate || new Date().toISOString().split("T")[0],
      isActive: isBatchActive,
      stations: compiledStations
    };

    if (editingBatchId) {
      onUpdateBatch(batchData);
      setFormSuccessMessage("อัปเดตข้อมูลสถาปัตยกรรมรุ่นและฐานเรียบร้อย!");
    } else {
      onAddBatch(batchData);
      setFormSuccessMessage("สร้างโครงการฝึกงานรุ่นใหม่สำเร็จแล้ว!");
    }

    setTimeout(() => {
      setIsEditingBatch(false);
      setEditingBatchId(null);
      setFormSuccessMessage(null);
    }, 1200);
  };

  // Export to CSV Function
  const handleExportCSV = () => {
    if (filteredRegistrations.length === 0) {
      alert("ไม่พบข้อมูลนักศึกษาประวัติเพื่อส่งออกเป็น Excel หลักสูตระดม");
      return;
    }

    const headers = [
      "ID", 
      "รุ่นโครงการ", 
      "ฐานกิจกรรมที่เลือก", 
      "ชื่อ-นามสกุล", 
      "ชื่อเล่น", 
      "สถาบันการศึกษา", 
      "สาขาวิชา/คณะ", 
      "อีเมลติดต่อ", 
      "เบอร์โทรศัพท์", 
      "ช่วงเวลาจองสิทธิ์"
    ];

    const rows = filteredRegistrations.map((reg, index) => {
      const bObj = batches.find(b => b.id === reg.batchId);
      const sObj = bObj?.stations.find(s => s.id === reg.stationId);
      return [
        index + 1,
        bObj?.name || reg.batchId,
        sObj?.name || reg.stationId,
        reg.studentName,
        reg.nickname,
        reg.university,
        reg.major || "-",
        reg.email,
        reg.phone,
        new Date(reg.registeredAt).toLocaleString("th-TH")
      ];
    });

    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Internship_registrations_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStudentsInBatchCount = (batchId: string) => {
    return registrations.filter(r => r.batchId === batchId).length;
  };

  const getBatchTotalCapacity = (batch: Batch) => {
    return batch.stations.reduce((sum, st) => sum + st.capacity, 0);
  };

  return (
    <div id="admin-dashboard-view" className="space-y-8">
      {/* Quick Stat Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="bg-[#EF476F] p-5 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-white flex items-center gap-4 rounded-none">
          <div className="p-3 bg-white text-black border-2 border-black rounded-none">
            <Users className="w-6 h-6 stroke-[3px]" />
          </div>
          <div>
            <div className="text-[10px] font-black uppercase tracking-widest text-[#FFD166]">
              นักศึกษาจองสิทธิ์ทั้งหมด
            </div>
            <div className="text-3xl font-display font-black mt-0.5">
              {registrations.length} <span className="text-sm font-bold">คน</span>
            </div>
          </div>
        </div>

        <div className="bg-[#118AB2] p-5 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-white flex items-center gap-4 rounded-none">
          <div className="p-3 bg-white text-black border-2 border-black rounded-none">
            <Layers className="w-6 h-6 stroke-[3px]" />
          </div>
          <div>
            <div className="text-[10px] font-black uppercase tracking-widest text-[#FFD166]">
              โครงการรุ่นที่จัดตั้ง
            </div>
            <div className="text-3xl font-display font-black mt-0.5">
              {batches.length} <span className="text-sm font-bold">รุ่น</span>
            </div>
          </div>
        </div>

        <div className="bg-[#06D6A0] p-5 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-[#073B4C] flex items-center gap-4 rounded-none">
          <div className="p-3 bg-white text-black border-2 border-black rounded-none">
            <Sparkles className="w-6 h-6 stroke-[3px]" />
          </div>
          <div>
            <div className="text-[10px] font-black uppercase tracking-widest text-[#073B4C]">
              จำนวนฐานกิจกรรมรวม
            </div>
            <div className="text-3xl font-display font-black mt-0.5">
              {batches.reduce((sum, b) => sum + b.stations.length, 0)} <span className="text-sm font-bold">ฐาน</span>
            </div>
          </div>
        </div>

        <div className="bg-[#FFD166] p-5 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-[#073B4C] flex items-center gap-4 rounded-none">
          <div className="p-3 bg-white text-black border-2 border-black rounded-none">
            <Users className="w-6 h-6 stroke-[3px]" />
          </div>
          <div>
            <div className="text-[10px] font-black uppercase tracking-widest text-[#073B4C]">
              โควตารวมทั้งหมดที่รับได้
            </div>
            <div className="text-3xl font-display font-black mt-0.5">
              {batches.reduce((sum, b) => sum + getBatchTotalCapacity(b), 0)} <span className="text-sm font-bold">ที่นั่ง</span>
            </div>
          </div>
        </div>

      </div>

      {/* Primary Configuration Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Config List and Creation Form (span 5) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Create/Edit Batch Form Card */}
          {isEditingBatch ? (
            <div className="bg-white p-6 border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] rounded-none">
              <div className="flex items-center justify-between mb-4 pb-2 border-b-2 border-black">
                <h3 className="font-display font-black text-lg text-[#073B4C] uppercase italic">
                  {editingBatchId ? "⚙️ ปรับคุณสมบัติรุ่น" : "✨ ก่อสร้างรุ่นใหม่แผงหลัก"}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsEditingBatch(false)}
                  className="text-xs text-[#073B4C] font-black px-2.5 py-1 border-2 border-black bg-[#FFD166] hover:bg-white cursor-pointer"
                >
                  ยกเลิก
                </button>
              </div>

              <form onSubmit={handleSaveBatch} className="space-y-4">
                {formError && (
                  <div className="p-3 border-2 border-black bg-[#EF476F] text-white text-xs font-black flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}
                
                {formSuccessMessage && (
                  <div className="p-3 border-2 border-black bg-[#06D6A0] text-[#073B4C] text-xs font-black flex items-center gap-1.5 animate-pulse">
                    <Check className="w-4 h-4 flex-shrink-0" />
                    <span>{formSuccessMessage}</span>
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-black text-[#073B4C] uppercase tracking-wider mb-1">
                    ชื่อรุ่นโครงการ (เช่น รุ่นที่ 16 / ปีการศึกษา 2569) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ระบุชื่อรุ่นให้ชัดเจน"
                    value={batchName}
                    onChange={(e) => setBatchName(e.target.value)}
                    className="w-full bg-white border-4 border-black px-3.5 py-2.5 text-sm font-bold focus:bg-[#06D6A0] outline-none rounded-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-black text-[#073B4C] uppercase tracking-wider mb-1">
                      วันที่เริ่มเปิดสมัคร 📅
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full bg-white border-2 border-black px-2.5 py-2 text-xs font-bold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-[#073B4C] uppercase tracking-wider mb-1">
                      สิ้นสุดโครงการ 📅
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full bg-white border-2 border-black px-2.5 py-2 text-xs font-bold focus:outline-none"
                    />
                  </div>
                </div>

                {/* Status open/close toggle */}
                <div className="flex items-center justify-between p-3.5 bg-[#FFD166]/20 border-2 border-black">
                  <div className="text-xs">
                    <div className="font-extrabold text-[#073B4C]">เปิดระบบรับจองทันที</div>
                    <div className="text-[#073B4C]/70">ให้นักศึกษาเลือกในหน้าลงทะเบียนฝึกงาน</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={isBatchActive}
                    onChange={(e) => setIsBatchActive(e.target.checked)}
                    className="w-11 h-6 bg-slate-200 border-2 border-black rounded-none appearance-none checked:bg-[#06D6A0] relative cursor-pointer outline-none transition-all after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border after:border-black after:w-4 after:h-4 after:transition-all checked:after:translate-x-5"
                  />
                </div>

                {/* STATION ROWS DESIGNER */}
                <div className="space-y-3 mt-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-[10px] font-black text-[#073B4C] uppercase tracking-wide">
                      ฐานกิจกรรมและลิมิตผู้สมัคร 📍
                    </span>
                    <button
                      type="button"
                      onClick={handleAddStationRow}
                      className="text-xs text-black font-black flex items-center gap-1 bg-[#06D6A0] hover:bg-[#FFD166] px-2.5 py-1.5 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-colors cursor-pointer rounded-none"
                    >
                      <Plus className="w-4 h-4 stroke-[3px]" /> เพิ่มแถวฐาน
                    </button>
                  </div>

                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {formStations.map((st, index) => (
                      <div key={st.id} className="flex gap-2 items-center bg-slate-50 p-2.5 border-2 border-black">
                        <span className="text-xs font-black text-black bg-white border border-black w-5 h-5 flex items-center justify-center rounded-none flex-shrink-0">
                          {index + 1}
                        </span>

                        <input
                          type="text"
                          required
                          placeholder="ชื่อฐาน เช่น UX/UI Studio"
                          value={st.name}
                          onChange={(e) => handleUpdateStationField(st.id, "name", e.target.value)}
                          className="flex-1 bg-white border border-black px-2 py-1.5 text-xs font-bold focus:outline-none"
                        />

                        <div className="w-16">
                          <input
                            type="number"
                            required
                            min={1}
                            placeholder="คน"
                            value={st.capacity}
                            onChange={(e) => handleUpdateStationField(st.id, "capacity", e.target.value)}
                            className="w-full bg-white border border-black px-1.5 py-1.5 text-xs font-bold text-center focus:outline-none"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveStationRow(st.id)}
                          className="text-slate-500 hover:text-rose-500 p-1 cursor-pointer flex-shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    id="save-batch-config-btn"
                    type="submit"
                    className="w-full py-3.5 bg-[#EF476F] border-4 border-black text-white font-display font-black text-xs uppercase italic tracking-wider shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
                  >
                    <Check className="w-5 h-5 stroke-[3.5px] inline-block mr-1" />
                    ยืนยันการบันทึกฐานและรุ่นฝึกงาน
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* Create new action button */
            <div className="bg-white p-6 border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] rounded-none">
              <button
                id="open-batch-creator-btn"
                onClick={handleOpenCreation}
                className="w-full text-left flex items-center justify-between cursor-pointer"
              >
                <div>
                  <span className="text-[10px] text-[#EF476F] font-display font-black uppercase tracking-widest block mb-0.5">
                    BATCH DESIGNS
                  </span>
                  <div className="text-xl font-display font-black text-[#073B4C] uppercase italic">
                    🪄 สร้างรุ่นฝึกงานและจัดโควตา
                  </div>
                  <p className="text-[#073B4C]/80 text-xs font-bold mt-1 max-w-[90%]">
                    เพิ่่มโครงการใหม่ มอบหมายจำนวนฐาน ชื่อคอร์ส และพวงลิมิตผู้เข้าร่วม
                  </p>
                </div>
                <div className="bg-[#EF476F] text-white border-2 border-black p-3.5 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex-shrink-0 ml-1">
                  <Plus className="w-6 h-6 stroke-[3px]" />
                </div>
              </button>
            </div>
          )}

          {/* List of Configured Batches */}
          <div className="bg-white p-6 border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] rounded-none space-y-4">
            <h3 className="font-display font-black text-lg text-[#073B4C] flex items-center gap-2 uppercase italic">
              <Layers className="text-[#EF476F]" />
              รุ่นการฝึกงานทีเปิดบันทึก ({batches.length})
            </h3>

            {batches.length === 0 ? (
              <p className="text-[#073B4C]/60 text-sm py-8 text-center italic font-bold">ไม่พบรุ่นการฝึกงานตั้งค่าใดๆ ในปัจจุบัน</p>
            ) : (
              <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
                {batches.map((b) => {
                  const currentTotal = getStudentsInBatchCount(b.id);
                  const maxCap = getBatchTotalCapacity(b);

                  return (
                    <div 
                      key={b.id} 
                      className={`p-4 border-2 border-black rounded-none flex flex-col justify-between gap-3 ${
                        b.isActive 
                          ? "bg-[#06D6A0]/10" 
                          : "bg-slate-100/50"
                      }`}
                    >
                      <div className="flex justify-between items-start gap-1">
                        <div>
                          <div className="font-display font-black text-base text-[#073B4C] uppercase">
                            {b.name}
                          </div>
                          
                          <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-500 font-bold mb-2">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>{b.startDate} ถึง {b.endDate}</span>
                          </div>

                          <div className="flex flex-wrap gap-1">
                            {b.stations.map((st) => (
                              <span 
                                key={st.id} 
                                className="text-[10px] bg-white border border-black text-[#073B4C] font-semibold px-2 py-0.5"
                              >
                                {st.name} ({st.capacity} คน)
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                          {b.isActive ? (
                            <span className="text-[9px] uppercase font-black bg-[#06D6A0] text-black px-2 py-0.5 border border-black shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)]">
                              OPEN
                            </span>
                          ) : (
                            <span className="text-[9px] uppercase font-black bg-slate-200 text-slate-500 px-2 py-0.5 border border-black/30">
                              PAUSED
                            </span>
                          )}

                          <div className="text-[10px] text-[#073B4C] font-black mt-1">
                            ยอดลงชื่อ: <span className="text-xl text-[#EF476F] font-black underline">{currentTotal}</span> / {maxCap}
                          </div>
                        </div>
                      </div>

                      {/* Small Quick Actions Bar */}
                      <div className="pt-2 border-t-2 border-black text-xs flex justify-between items-center gap-2 font-black">
                        <button
                          type="button"
                          onClick={() => onUpdateBatch({ ...b, isActive: !b.isActive })}
                          className={`underline cursor-pointer hover:no-underline text-xs ${
                            b.isActive ? "text-[#073B4C]/60" : "text-[#06D6A0] uppercase font-black"
                          }`}
                        >
                          {b.isActive ? "⏸️ พักรับเพิ่ม" : "▶️ เปิดสวิตช์สมัคร"}
                        </button>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleLoadBatchForEdit(b)}
                            className="text-[#118AB2] hover:underline font-black inline-flex items-center gap-0.5 cursor-pointer"
                          >
                            <Edit className="w-3.5 h-3.5" /> แก้ไขคอร์ส
                          </button>
                          
                          <button
                            type="button"
                            onClick={() => {
                              if(confirm(`คุณต้องการลบข้อมูลรุ่น "${b.name}" ออกจากระบบใช่หรือไม่? รายชื่อนักศึกษาในรุ่นจะถูกลบตามไปด้วย`)) {
                                onDeleteBatch(b.id);
                              }
                            }}
                            className="text-[#EF476F] hover:underline font-black ml-1 inline-flex items-center gap-0.5 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> ลบ
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Seed and resetting panel */}
          <div className="p-5 bg-white border-4 border-black text-xs text-[#073B4C] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] space-y-3 rounded-none">
            <div className="font-extrabold text-sm uppercase italic tracking-strong flex items-center gap-1.5 text-black">
              <RefreshCcw className="w-4 h-4 animate-spin" /> จำลองฐานประวัติผู้เรียน
            </div>
            <p className="leading-snug font-bold">
              เครื่องมืออำนวยความสะดวกสำหรับจำลองสถิตินักศึกษาฝึกงาน เพื่อทดลองจัดสรรโควตาค่ายกิจกรรมและกลุ่มทดสอบ
            </p>
            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  if(confirm("โหลดประวัติจำลองระดับโครงสร้างของวัยรุ่นเข้าสู่หน้าหลัก?")) {
                    onLoadSeedData();
                  }
                }}
                className="flex-1 py-2 px-3 bg-[#06D6A0] hover:bg-white text-black font-black border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] rounded-none cursor-pointer"
              >
                📥 โหลดเดโมข้อมูลจำลอง
              </button>
              
              <button
                type="button"
                onClick={() => {
                  if(confirm("ล้างข้อมูลเด็กฝึกงานทั้งหมดออกเพื่อเตรียมใช้จริง?")) {
                    onResetAll();
                  }
                }}
                className="py-2 px-3.5 bg-[#EF476F] hover:bg-white text-white hover:text-black font-black border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] rounded-none cursor-pointer"
              >
                🗑️ ล้างสถิติว่างเปล่า
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Registrants List & Active Base Explore */}
        <div className="lg:col-span-7 bg-white border-4 md:border-8 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] rounded-none space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b-4 border-black">
            <div>
              <h3 className="font-display font-black text-xl md:text-2xl text-[#073B4C] flex items-center gap-2 uppercase italic">
                <Users className="text-[#118AB2] w-7 h-7" />
                แฟ้มบัญชีรายชื่อจัดกิจกรรม
              </h3>
              <p className="text-[#073B4C]/70 text-xs font-bold mt-1">
                ตารางสรุปรายนามเด็กค่าย แผนกงาน พร้อมเครื่องมือค้นหาและจัดแบ่งสถิติแบบเรียลไทม์
              </p>
            </div>
            
            <button
              id="export-csv-btn"
              type="button"
              onClick={handleExportCSV}
              className="bg-[#06D6A0] hover:bg-white text-black font-display font-black text-xs px-4 py-3 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] uppercase transition-all cursor-pointer outline-none align-self-start"
            >
              <Download className="w-4 h-4 stroke-[3px] inline mr-1" /> ส่งออกเป็น CSV (EXCEL)
            </button>
          </div>

          {/* Filtering row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Filter by Batch */}
            <div>
              <label className="block text-[10px] font-black uppercase text-[#073B4C] tracking-wide mb-1.5">
                เลือกกรองรุ่น 🕒
              </label>
              <select
                id="explore-batch-filter-select"
                value={selectedExploreBatchId}
                onChange={(e) => {
                  setSelectedExploreBatchId(e.target.value);
                  setSelectedExploreStationId("all");
                }}
                className="w-full text-xs bg-white border-4 border-black px-2.5 py-2 font-bold text-slate-700 outline-none cursor-pointer"
              >
                <option value="all">แสดงทุกรุ่น (ALL BATCHES)</option>
                {batches.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>

            {/* Filter by Station */}
            <div>
              <label className="block text-[10px] font-black uppercase text-[#073B4C] tracking-wide mb-1.5">
                กรองเจาะจงฐาน 💡
              </label>
              <select
                id="explore-station-filter-select"
                value={selectedExploreStationId}
                onChange={(e) => setSelectedExploreStationId(e.target.value)}
                disabled={selectedExploreBatchId === "all"}
                className="w-full text-xs bg-white border-4 border-black px-2.5 py-2 font-bold text-slate-700 outline-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <option value="all">แสดงทั้งหมดทุกฐาน (ALL STATIONS)</option>
                {exploreBatch?.stations.map(st => (
                  <option key={st.id} value={st.id}>{st.name}</option>
                ))}
              </select>
            </div>

            {/* Keyword Search */}
            <div>
              <label className="block text-[10px] font-black uppercase text-[#073B4C] tracking-wide mb-1.5">
                ระบุคำพิมพ์ค้นหาด่วน 🔍
              </label>
              <div className="relative">
                <input
                  id="admin-search-input"
                  type="text"
                  placeholder="ชื่อ, ชื่อเล่น, สถาบันฯ"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs bg-white border-4 border-black pl-8 pr-3 py-2 font-bold text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
                <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-black font-black">
                  <Search className="w-3.5 h-3.5 stroke-[3px]" />
                </div>
              </div>
            </div>
          </div>

          {/* Active Batch Head-Up display details */}
          {selectedExploreBatchId !== "all" && exploreBatch && (
            <div className="bg-[#FFD166]/20 p-5 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <div className="text-xs font-black text-[#073B4C] uppercase tracking-wider">
                📊 สถิติโควตารายฐานของ: {exploreBatch.name}
              </div>
              
              <div className="mt-4 space-y-3">
                {exploreBatch.stations.map((st) => {
                  const currentInStation = registrations.filter(
                    r => r.batchId === exploreBatch.id && r.stationId === st.id
                  ).length;
                  const percent = Math.round((currentInStation / st.capacity) * 100);
                  return (
                    <div key={st.id} className="text-xs">
                      <div className="flex justify-between items-center text-[#073B4C] mb-1.5">
                        <span className="font-black">{st.name}</span>
                        <span className="font-black">
                          {currentInStation} / {st.capacity} คน ({percent}%)
                        </span>
                      </div>
                      <div className="w-full bg-black/10 border-2 border-black h-4 overflow-hidden rounded-none">
                        <div 
                          className={`h-full transition-all duration-300 ${percent >= 100 ? "bg-[#EF476F]" : percent > 75 ? "bg-[#FFD166]" : "bg-[#06D6A0]"}`}
                          style={{ width: `${Math.min(100, percent)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Student Registrants Visual Cards Feed */}
          <div>
            <div className="flex items-center justify-between mb-4 text-xs text-[#073B4C] font-black uppercase tracking-wider">
              <span>ค้นพบข้อมูลนักเรียน: {filteredRegistrations.length} ผลลัพธ์</span>
              <span>เรียงลำดับเวลาล่าสุด</span>
            </div>

            {filteredRegistrations.length === 0 ? (
              <div className="text-center py-16 bg-slate-50 border-4 border-black border-dashed font-bold">
                <AlertCircle className="w-10 h-10 text-slate-400 mx-auto mb-2 opacity-50" />
                <p className="text-slate-600 text-sm">ไม่พบรายนามเด็กฝึกงานตามตัวเลือกการสืบค้นนี้</p>
                <p className="text-slate-400 text-xs mt-1.5">กรุณาขยายขอบเขตการสแกน หรือคลิกปุ่มโหลดเดโมฐานข้อมูลเพื่อทดสอบ</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[580px] overflow-y-auto pr-1">
                {filteredRegistrations.map((student) => {
                  const studBatch = batches.find(b => b.id === student.batchId);
                  const studStation = studBatch?.stations.find(s => s.id === student.stationId);
                  
                  return (
                    <div 
                      key={student.id} 
                      className="bg-white border-4 border-black p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all space-y-4 relative group rounded-none text-black"
                    >
                      {/* Delete Individual Student registration button */}
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`คุณต้องการคัดชื่อผู้สมัคร "${student.studentName}" ออกจากระบบถาวรใช่หรือไม่?`)) {
                            onDeleteRegistration(student.id);
                          }
                        }}
                        className="absolute top-4 right-4 bg-[#EF476F] hover:bg-black text-white p-2 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
                        title="ลบรายชื่อนักศึกษา"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <div className="flex flex-col sm:flex-row justify-between items-start gap-2 max-w-[88%]">
                        <div>
                          <div className="text-xs text-slate-500 font-extrabold flex items-center gap-1">
                            <span>{studBatch?.name || "รุ่นของเด็กฝึก"}</span>
                            <span>•</span>
                            <span>{new Date(student.registeredAt).toLocaleDateString("th-TH")}</span>
                          </div>
                          
                          <div className="font-display font-black text-slate-800 text-lg mt-1">
                            {student.studentName}
                          </div>

                          <div className="text-xs text-[#118AB2] font-black">
                            ชื่อเล่น: {student.nickname}
                          </div>
                        </div>

                        <div className="mt-1 flex-shrink-0">
                          <span className="inline-flex items-center gap-1.5 text-[10px] bg-[#EF476F] text-white font-display font-black px-3 py-1.5 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] uppercase">
                            <Sparkles className="w-3.5 h-3.5 text-[#FFD166]" />
                            {studStation?.name || student.stationId}
                          </span>
                        </div>
                      </div>

                      {/* Details specs inside Student block */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t-2 border-black text-xs text-slate-700">
                        <div className="flex items-start gap-1.5">
                          <GraduationCap className="w-4 h-4 text-black mt-0.5 flex-shrink-0" />
                          <div>
                            <span className="block text-[10px] uppercase font-black text-slate-400 mb-0.5">สถาบัน / สาขาคณะ</span>
                            <span className="font-black text-[#073B4C]">{student.university}</span>
                            {student.major && <span className="block text-slate-500 font-bold">{student.major}</span>}
                          </div>
                        </div>

                        <div className="space-y-1 sm:border-l-2 sm:border-black sm:pl-3">
                          <span className="block text-[10px] uppercase font-black text-slate-400 mb-0.5">ช่องทางสื่อสารติดต่อ</span>
                          
                          <div className="flex items-center gap-1.5 text-slate-700 font-bold">
                            <Phone className="w-3.5 h-3.5 text-black" />
                            <span>{student.phone}</span>
                          </div>
                          
                          <div className="flex items-center gap-1.5 text-slate-700 font-bold">
                            <Mail className="w-3.5 h-3.5 text-black" />
                            <span className="truncate">{student.email}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
