import { useState, useRef, ChangeEvent } from 'react';
import { 
  Printer, 
  Plus, 
  Trash2, 
  Download, 
  ChevronRight,
  Hospital,
  ChevronDown,
  ChevronUp,
  Settings,
  Mic,
  Loader2,
  FileAudio
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { processMeetingAudio } from './services/aiService';

// --- Types ---

interface AgendaItem {
  id: string;
  itemNo: string;
  objective: string;
  discussions: string[];
  personResponsible: string;
  targetDate: string;
}

interface MomData {
  title: string;
  place: string;
  date: string;
  timeStart: string;
  timeEnd: string;
  pageNumber: number;
  totalPages: number;
  area: string;
  distribution: string;
  personAccountable: string;
  facilitator: string;
  preparedBy: string;
  openingPrayer: string;
  items: AgendaItem[];
}

const initialData: MomData = {
  title: "OPD STAFF MONTHLY MEETING",
  place: "MEDICAL SOCIAL WORK DEPARTMENT - OPD",
  date: "October 3, 2025",
  timeStart: "9:45 AM",
  timeEnd: "11:17 AM",
  pageNumber: 1,
  totalPages: 5,
  area: "MEDICAL SOCIAL WORK DEPARTMENT - OPD (ENCODING AREA)",
  distribution: "ALL OPD STAFF",
  personAccountable: "JULITA O. FABRO",
  facilitator: "JULITA O. FABRO",
  preparedBy: "EDMOND H. DE GUZMAN",
  openingPrayer: "ROBIE GOLOYUGO",
  items: [
    {
      id: '1',
      itemNo: "1.",
      objective: "MONTHLY PLAN OF ACTIVITIES",
      discussions: [
        "Mentoring and Coaching of Student Affiliate in the ward.",
        "Assisting Student Affiliate to conduct role playing as one of their practicum requirements",
        "Information dissemination about office updates and other related work issues/concerns.",
        "Sharing of experiences, Problems/Needs and checking of Filled out Assessment Tool, Social Case Study Report, Social Care Plan and Progress Notes",
        "Sharing of Crisis Situation in Group work activity."
      ],
      personResponsible: "Unit Supervisor, Direct Supervisor, Student Affiliate",
      targetDate: "Oct 1-16, 2025"
    }
  ]
};

// --- Components ---

export default function App() {
  const [data, setData] = useState<MomData>(initialData);
  const [showEditor, setShowEditor] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const handleAudioUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Audio = (reader.result as string).split(',')[1];
        try {
          const aiData = await processMeetingAudio(base64Audio, file.type);
          
          // Merge AI data with current structure, adding IDs to items
          const formattedData: MomData = {
            ...data,
            ...aiData,
            items: aiData.items.map((item: any) => ({
              ...item,
              id: Math.random().toString(36).substr(2, 9)
            }))
          };
          
          setData(formattedData);
          setShowEditor(true);
        } catch (error) {
          console.error("AI Processing Error:", error);
          alert("Failed to process audio. Please try again.");
        } finally {
          setIsProcessing(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("File Read Error:", error);
      setIsProcessing(false);
    }
  };

  const addItem = () => {
    const newItem: AgendaItem = {
      id: Math.random().toString(36).substr(2, 9),
      itemNo: `${data.items.length + 1}.`,
      objective: "",
      discussions: [""],
      personResponsible: "",
      targetDate: ""
    };
    setData({ ...data, items: [...data.items, newItem] });
  };

  const removeItem = (id: string) => {
    setData({ ...data, items: data.items.filter(item => item.id !== id) });
  };

  const updateItem = (id: string, field: keyof AgendaItem, value: any) => {
    setData({
      ...data,
      items: data.items.map(item => item.id === id ? { ...item, [field]: value } : item)
    });
  };

  const addDiscussion = (itemId: string) => {
    setData({
      ...data,
      items: data.items.map(item => 
        item.id === itemId 
          ? { ...item, discussions: [...item.discussions, ""] } 
          : item
      )
    });
  };

  const updateDiscussion = (itemId: string, index: number, value: string) => {
    setData({
      ...data,
      items: data.items.map(item => 
        item.id === itemId 
          ? { ...item, discussions: item.discussions.map((d, i) => i === index ? value : d) } 
          : item
      )
    });
  };

  const removeDiscussion = (itemId: string, index: number) => {
    setData({
      ...data,
      items: data.items.map(item => 
        item.id === itemId 
          ? { ...item, discussions: item.discussions.filter((_, i) => i !== index) } 
          : item
      )
    });
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row print:bg-white overflow-hidden font-sans">
      {/* Sidebar Controls - Hidden on Print */}
      <div className={`w-full md:w-[450px] h-screen bg-slate-50 border-r border-slate-200 overflow-y-auto p-6 transition-all duration-300 print:hidden ${!showEditor ? 'md:w-0 md:p-0 invisible' : ''}`}>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
              <Hospital className="w-5 h-5 text-emerald-400" />
            </div>
            <h1 className="font-bold text-xl tracking-tight text-slate-900">MoM Editor</h1>
          </div>
          <button 
            onClick={() => setShowEditor(false)}
            className="p-2 hover:bg-slate-200 rounded-lg transition-colors md:block hidden text-slate-500"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

          <section>
            <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Smart Generation</h2>
            <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl mb-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <Mic className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-blue-900">AI Transcription</h3>
                  <p className="text-[10px] text-blue-600 font-medium">Bilingual: Ilokano / Tagalog / English</p>
                </div>
              </div>
              <input 
                type="file" 
                ref={fileInputRef}
                className="hidden" 
                accept="audio/*"
                onChange={handleAudioUpload}
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessing}
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Analyzing Recording...
                  </>
                ) : (
                  <>
                    <FileAudio className="w-3 h-3" />
                    Upload Meeting Audio
                  </>
                )}
              </button>
            </div>
            <div className="h-px bg-slate-200 mb-8"></div>
          </section>

          <section>
            <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Meeting Identity</h2>
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Meeting Title</label>
                <input 
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-md focus:ring-2 focus:ring-slate-900/5 focus:border-slate-900 outline-none transition-all text-sm font-medium"
                  value={data.title}
                  onChange={(e) => setData({ ...data, title: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Place of Meeting</label>
                <input 
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-md focus:ring-2 focus:ring-slate-900/5 focus:border-slate-900 outline-none transition-all text-sm"
                  value={data.place}
                  onChange={(e) => setData({ ...data, place: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Date</label>
                  <input 
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-md focus:ring-2 focus:ring-slate-900/5 focus:border-slate-900 outline-none transition-all text-sm"
                    value={data.date}
                    onChange={(e) => setData({ ...data, date: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">Time Range</label>
                  <div className="flex items-center gap-2">
                    <input 
                      className="w-full px-2 py-2 bg-white border border-slate-200 rounded-md text-xs"
                      value={data.timeStart}
                      onChange={(e) => setData({ ...data, timeStart: e.target.value })}
                    />
                    <span className="text-slate-400">-</span>
                    <input 
                      className="w-full px-2 py-2 bg-white border border-slate-200 rounded-md text-xs"
                      value={data.timeEnd}
                      onChange={(e) => setData({ ...data, timeEnd: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Organizational Context</h2>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Area</label>
                <textarea 
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-md text-sm min-h-[60px]"
                  value={data.area}
                  onChange={(e) => setData({ ...data, area: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Distribution</label>
                <textarea 
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-md text-sm min-h-[60px]"
                  value={data.distribution}
                  onChange={(e) => setData({ ...data, distribution: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Opening Prayer Led By</label>
                <input 
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-md text-sm"
                  value={data.openingPrayer}
                  onChange={(e) => setData({ ...data, openingPrayer: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 gap-3">
                <InputGroup label="Accountable" value={data.personAccountable} onChange={(val) => setData({ ...data, personAccountable: val })} />
                <InputGroup label="Facilitator" value={data.facilitator} onChange={(val) => setData({ ...data, facilitator: val })} />
                <InputGroup label="Prepared By" value={data.preparedBy} onChange={(val) => setData({ ...data, preparedBy: val })} />
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-200">
              <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Meeting Content</h2>
              <button 
                onClick={addItem}
                className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-[10px] font-bold uppercase tracking-wider"
              >
                <Plus className="w-3 h-3" /> Add Agenda Item
              </button>
            </div>
            
            <div className="space-y-4">
              <AnimatePresence>
                {data.items.map((item, index) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    key={item.id} 
                    className="p-4 border border-slate-200 rounded-lg bg-white shadow-sm relative group"
                  >
                    <button 
                      onClick={() => removeItem(item.id)}
                      className="absolute top-2 right-2 p-1 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    
                    <div className="grid grid-cols-1 gap-4">
                      <div className="grid grid-cols-5 gap-3">
                        <div className="col-span-1">
                          <label className="text-[9px] uppercase font-bold text-slate-400">Step</label>
                          <input 
                            className="w-full px-2 py-1 border border-slate-100 rounded bg-slate-50 text-xs font-mono"
                            value={item.itemNo}
                            onChange={(e) => updateItem(item.id, 'itemNo', e.target.value)}
                          />
                        </div>
                        <div className="col-span-4">
                          <label className="text-[9px] uppercase font-bold text-slate-400">Agenda / Objective</label>
                          <input 
                            className="w-full px-2 py-1 border border-slate-100 rounded bg-slate-50 text-xs font-semibold"
                            value={item.objective}
                            onChange={(e) => updateItem(item.id, 'objective', e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <label className="text-[9px] uppercase font-bold text-slate-400 block">Notes & Decisions</label>
                        {item.discussions.map((disc, dIdx) => (
                          <div key={dIdx} className="flex gap-2 group/disc">
                            <input 
                              className="flex-1 px-3 py-1.5 border border-slate-100 rounded bg-slate-50/50 text-xs transition-colors focus:bg-white focus:border-slate-200"
                              value={disc}
                              onChange={(e) => updateDiscussion(item.id, dIdx, e.target.value)}
                            />
                            <button 
                              onClick={() => removeDiscussion(item.id, dIdx)}
                              className="text-slate-300 hover:text-rose-500 opacity-0 group-hover/disc:opacity-100 transition-opacity"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                        <button 
                          onClick={() => addDiscussion(item.id)}
                          className="text-[9px] font-bold text-blue-600 flex items-center gap-1 hover:underline"
                        >
                          <Plus className="w-3 h-3" /> Add Point
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-2">
                        <div>
                          <label className="text-[9px] uppercase font-bold text-slate-400">Responsible</label>
                          <input 
                            className="w-full px-2 py-1.5 border border-slate-100 rounded bg-slate-50 text-xs"
                            value={item.personResponsible}
                            onChange={(e) => updateItem(item.id, 'personResponsible', e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="text-[9px] uppercase font-bold text-slate-400">Target Date</label>
                          <input 
                            className="w-full px-2 py-1.5 border border-slate-100 rounded bg-slate-50 text-xs"
                            value={item.targetDate}
                            onChange={(e) => updateItem(item.id, 'targetDate', e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </section>
      </div>

      {/* Main Preview Area */}
      <div className="flex-1 overflow-y-auto h-screen flex flex-col items-center bg-slate-100 print:bg-white print:p-0">
        {/* Actions Bar - Hidden on Print */}
        <div className="w-full sticky top-0 z-10 bg-slate-900 text-white px-2 py-3 shadow-lg print:hidden flex items-center justify-center">
            <div className="w-full max-w-[816px] flex items-center justify-between px-4">
                <div className="flex items-center gap-4">
                    {!showEditor && (
                    <button 
                        onClick={() => setShowEditor(true)}
                        className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-all font-bold text-xs flex items-center gap-2 border border-slate-700"
                    >
                        <Settings className="w-4 h-4" /> Edit Details
                    </button>
                    )}
                    <div className="hidden sm:block">
                        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Document Status</h2>
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Live Preview</span>
                        </div>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button 
                    onClick={handlePrint}
                    className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg shadow-sm font-bold text-sm flex items-center gap-2 transition-all active:scale-95"
                    >
                    <Printer className="w-4 h-4" /> Print / Export PDF
                    </button>
                </div>
            </div>
        </div>

        <div className="p-4 md:p-12 w-full flex flex-col items-center">
            {/* The Actual Document */}
            <div id="mom-document" className="w-full max-w-[816px] bg-white shadow-[0_35px_60px_-15px_rgba(0,0,0,0.3)] print:shadow-none min-h-[1056px] p-12 print:p-8 origin-top font-serif text-black leading-tight border border-slate-200 transition-all">
          
          {/* Header */}
          <div className="text-center mb-6">
            <h1 className="text-emerald-700 text-xl font-bold tracking-widest mb-2">REGION II TRAUMA AND MEDICAL CENTER</h1>
            <div className="flex justify-center mb-2">
              <div className="w-20 h-20 rounded-full border-2 border-emerald-600 flex items-center justify-center bg-neutral-50">
                 <Hospital className="w-12 h-12 text-emerald-600 opacity-80" />
              </div>
            </div>
            <h2 className="text-neutral-600 text-lg font-bold border-b-2 border-neutral-400 inline-block px-8 pb-1 italic">MINUTES OF MEETING</h2>
          </div>

          {/* Info Grid - The complex boxed layout from the photo */}
          <div className="grid grid-cols-12 border-2 border-black border-collapse">
            
            {/* Row 1 */}
            <div className="col-span-4 border-r-2 border-b-2 border-black p-2 bg-neutral-50/10">
              <div className="text-[10px] font-bold uppercase mb-4">Type/ Title of Meeting :</div>
              <div className="text-center font-bold text-sm px-2">{data.title}</div>
            </div>
            <div className="col-span-4 border-r-2 border-b-2 border-black p-2">
              <div className="text-[10px] font-bold uppercase mb-4">Place of Meeting :</div>
              <div className="text-center font-bold text-sm px-2 uppercase">{data.place}</div>
            </div>
            <div className="col-span-4 border-b-2 border-black">
              <div className="grid grid-cols-3 border-b-2 border-black">
                <div className="p-1 border-r-2 border-black text-[10px] font-bold">PAGE</div>
                <div className="p-1 col-span-2 text-center font-bold text-sm">{data.pageNumber} of {data.totalPages}</div>
              </div>
              <div className="grid grid-cols-3 border-b-2 border-black">
                <div className="p-1 border-r-2 border-black text-[10px] font-bold">DATE</div>
                <div className="p-1 col-span-2 text-center text-sm">{data.date}</div>
              </div>
              <div className="grid grid-cols-3">
                <div className="p-1 border-r-2 border-black text-[10px] font-bold">TIME</div>
                <div className="p-1 col-span-2 text-center text-[11px]">{data.timeStart} to {data.timeEnd}</div>
              </div>
            </div>

            {/* Row 2 */}
            <div className="col-span-6 border-r-2 border-black">
              <div className="border-b-2 border-black p-1 pl-2 text-[10px] font-bold uppercase">Area :</div>
              <div className="border-b-2 border-black p-3 text-center font-bold text-[11px] uppercase min-h-[50px] flex items-center justify-center leading-relaxed">
                {data.area}
              </div>
              <div className="border-b-2 border-black p-1 pl-2 text-[10px] font-bold uppercase bg-neutral-100/50">Person Accountable/ Process Owner :</div>
              <div className="border-b-2 border-black p-2 text-center font-bold text-xs italic uppercase">
                {data.personAccountable}
              </div>
              <div className="border-b-2 border-black p-1 pl-2 text-[10px] font-bold uppercase">Facilitator :</div>
              <div className="border-b-2 border-black p-2 text-center font-bold text-xs italic uppercase">
                {data.facilitator}
              </div>
              <div className="border-b-2 border-black p-1 pl-2 text-[10px] font-bold uppercase bg-neutral-100/50">Prepared By :</div>
              <div className="p-2 text-center font-bold text-xs italic uppercase">
                {data.preparedBy}
              </div>
            </div>

            <div className="col-span-6 flex flex-col h-full">
              <div className="p-1 pl-2 text-[10px] font-bold uppercase border-b-2 border-black">Distribution :</div>
              <div className="flex-1 p-8 text-center flex items-center justify-center font-bold text-sm uppercase whitespace-pre-wrap">
                {data.distribution}
              </div>
            </div>
          </div>

          {/* Main Table Headers */}
          <div className="grid grid-cols-12 border-x-2 border-b-2 border-black font-bold uppercase bg-neutral-50/10 text-center text-[10px]">
            <div className="col-span-1 border-r-2 border-black p-1 leading-none py-2 flex items-center justify-center">
              Item<br/>no.
            </div>
            <div className="col-span-3 border-r-2 border-black p-1 flex items-center justify-center">
              Meeting Objectives / Agenda
            </div>
            <div className="col-span-5 border-r-2 border-black p-1 flex items-center justify-center">
              Discussions
            </div>
            <div className="col-span-2 border-r-2 border-black p-1 flex items-center justify-center">
              Person Responsible
            </div>
            <div className="col-span-1 p-1 flex items-center justify-center">
              Target Date
            </div>
          </div>

          {/* Opening Prayer Row */}
          <div className="grid grid-cols-12 border-x-2 border-b-2 border-black text-xs font-bold uppercase px-4 py-1">
             <div className="col-span-10 text-center tracking-wider">
               OPENING PRAYER: Led by {data.openingPrayer || '__________________'}
             </div>
             <div className="col-span-2 text-center"></div>
          </div>

          {/* Agenda Items */}
          <div className="border-x-2 border-black">
            {data.items.map((item, idx) => (
              <div key={item.id} className={`grid grid-cols-12 ${idx !== data.items.length - 1 ? 'border-b-2 border-black' : ''}`}>
                <div className="col-span-1 border-r-2 border-black border-dashed p-4 text-sm font-bold text-center">
                  {item.itemNo}
                </div>
                <div className="col-span-3 border-r-2 border-black border-dashed p-4 text-sm font-bold leading-snug">
                  {item.objective}
                </div>
                <div className="col-span-5 border-r-2 border-black border-dashed p-4 space-y-4">
                  {item.discussions.map((point, pIdx) => (
                    <div key={pIdx} className="flex gap-2 text-[12px] items-start">
                      <span className="mt-0.5 text-black font-bold text-[14px]">{"\u27A4"}</span>
                      <p className="flex-1 leading-tight">{point}</p>
                    </div>
                  ))}
                </div>
                <div className="col-span-2 border-r-2 border-black border-dashed p-4 text-[11px] font-bold leading-tight flex flex-col justify-center text-center">
                  {item.personResponsible.split(',').map((p, i) => (
                    <span key={i} className="block mb-1">{p.trim()}</span>
                  ))}
                </div>
                <div className="col-span-1 p-4 text-[11px] font-bold text-center flex flex-col justify-center">
                  {item.targetDate}
                </div>
              </div>
            ))}
          </div>

          {/* Final Bottom Border */}
          <div className="border-t-2 border-black"></div>

          {/* Footer Note */}
          <div className="mt-2 text-[9px] text-neutral-500 font-sans italic flex justify-end">
             FM-R2TMC-QM-05-03
          </div>
        </div>

        {/* Padding for bottom to avoid cut-off */}
        <div className="h-20 print:hidden"></div>
      </div>
    </div>
  </div>
  );
}

function InputGroup({ label, value, onChange }: { label: string, value: string, onChange: (val: string) => void }) {
  return (
    <div className="space-y-1">
      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</label>
      <input 
        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-md text-sm focus:border-slate-900 outline-none transition-all shadow-sm"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
