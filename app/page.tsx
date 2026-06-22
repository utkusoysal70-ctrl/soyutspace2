"use client";
import React, { useState, useEffect, useRef } from 'react';

// --- VERİ YAPILARI (INTERFACES) ---
interface Task { id: number; day: string; subject: string; topic: string; details?: string; duration: number; isDone: boolean; color: string; badge: string; }
interface Topic { id: number; name: string; isDone: boolean; }
interface Subject { id: number; name: string; topics: Topic[]; color: string; }
interface WrongQuestion { id: number; subject: string; note: string; imageUrl: string; }
interface StudyNote { id: number; title: string; type: 'pdf' | 'image'; fileUrl: string; date: string; }
interface ExamResult { id: number; type: 'TYT' | 'AYT'; name: string; date: string; mathNet: number; physicsNet: number; turkishNet: number; totalNet: number; mathTime: number; physicsTime: number; turkishTime: number; }
interface Badge { id: string; icon: string; name: string; desc: string; isEarned: boolean; }
interface SocialPost { id: number; user: string; avatar: string; content: string; likes: number; time: string; isLiked: boolean; }
interface PoolQuestion { id: number; user: string; avatar: string; subject: string; questionImage: string | null; answerCount: number; time: string; }
interface AIRecommendation { id: number; subject: string; reason: string; action: string; }
interface LibraryRoom { id: number; name: string; type: 'sessiz' | 'sesli'; usersCount: number; maxUsers: number; icon: string; }
interface AdminUser { id: number; name: string; email: string; phone: string; isPro: boolean; joinDate: string; }
interface SupportTicket { id: number; sender: string; subject: string; message: string; date: string; status: 'Bekliyor' | 'Çözüldü'; }

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // --- ANA STATE'LER ---
  const [activeTab, setActiveTab] = useState<'dashboard' | 'calendar' | 'focus' | 'statistics' | 'notes' | 'social' | 'library' | 'settings' | 'support' | 'admin'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [statTab, setStatTab] = useState<'sureler' | 'konular' | 'yanlislar' | 'denemeler'>('denemeler');
  const [calendarView, setCalendarView] = useState<'daily' | 'weekly'>('weekly');
  const [socialTab, setSocialTab] = useState<'akis' | 'havuz'>('akis');
  
  // Bildirim State'i
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const aiNotifications = [
    { id: 1, title: "Hız Düşüşü Tespit Edildi", desc: "Son denemede Türkçe testini 55 dakikada çözdün. 15 dakika hızlanman gerek. Bugünkü programa Paragraf Hız Kampı eklendi.", time: "10 dk önce" },
    { id: 2, title: "Hedefe Yaklaşıyorsun!", desc: "Matematik netlerin yükselişte. Boğaziçi hedefine sadece 5 net kaldı. Böyle devam et!", time: "2 saat önce" }
  ];

  // Profil, Ayarlar ve Oyunlaştırma (XP)
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>('Burak Yılmaz'); 
  const [pinnedBadges, setPinnedBadges] = useState<string[]>(['badge1', 'badge2']); 
  const [userXP, setUserXP] = useState<number>(1250);
  const [isParentTrackingActive, setIsParentTrackingActive] = useState(false); // VELİ İZNİ STATE

  // Sanal Kütüphane State
  const [activeRoom, setActiveRoom] = useState<LibraryRoom | null>(null);
  const [roomChat, setRoomChat] = useState<{user: string; text: string}[]>([
    { user: 'Ahmet', text: 'Gençler türev fasikülü biten var mı?' },
    { user: 'Sıla', text: 'Ben 2. testteyim, odak bozulmasın devam.' }
  ]);
  const [newRoomMessage, setNewRoomMessage] = useState('');

  // Hedef State & Modalı 
  const [targetUni, setTargetUni] = useState({ name: 'Boğaziçi Bilgisayar Müh.', targetNet: 108 });
  const [isEditTargetOpen, setIsEditTargetOpen] = useState(false);
  const [tempTargetName, setTempTargetName] = useState(targetUni.name);
  const [tempTargetNet, setTempTargetNet] = useState(targetUni.targetNet.toString());

  // Görev Ekleme ve Bilgi Paneli
  const [draggedTaskId, setDraggedTaskId] = useState<number | null>(null);
  const [isAddSlideOpen, setIsAddSlideOpen] = useState(false);
  const [isInfoSlideOpen, setIsInfoSlideOpen] = useState(false);
  const [selectedTaskForInfo, setSelectedTaskForInfo] = useState<Task | null>(null);
  const [selectedDayForNewTask, setSelectedDayForNewTask] = useState('Pazartesi');
  const [newSubject, setNewSubject] = useState('');
  const [newTopic, setNewTopic] = useState('');
  const [newDetails, setNewDetails] = useState('');
  const [newDuration, setNewDuration] = useState('');

  // AI Program Oluşturucu State
  const [isAIGeneratorOpen, setIsAIGeneratorOpen] = useState(false);

  // Sınavlar ve İstatistikler
  const [examType, setExamType] = useState<'TYT' | 'AYT'>('TYT');
  const [showExamHistory, setShowExamHistory] = useState(false);
  const [showGraphs, setShowGraphs] = useState(true);
  const [isAddExamSlideOpen, setIsAddExamSlideOpen] = useState(false);
  
  const [newExamName, setNewExamName] = useState('');
  const [newExamMath, setNewExamMath] = useState('');
  const [newExamPhysics, setNewExamPhysics] = useState('');
  const [newExamTurkish, setNewExamTurkish] = useState('');

  const today = new Date();
  const formattedDate = today.toLocaleDateString('tr-TR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const currentDayName = today.toLocaleDateString('tr-TR', { weekday: 'long' });
  const days = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

  const quotes = [
    { text: "Muhtaç olduğun kudret, damarlarındaki asil kanda mevcuttur!", author: "Mustafa Kemal Atatürk" },
    { text: "İmkanın sınırını görmek için imkansızı denemek lazım.", author: "Fatih Sultan Mehmet" },
    { text: "Hiçbir zafere çiçekli yollardan gidilmez.", author: "La Fontaine" }
  ];
  const dailyQuote = quotes[today.getDay() % quotes.length];

  // --- SINAV SAYACI ---
  const [selectedExam, setSelectedExam] = useState<'YKS' | 'KPSS' | 'ALES' | 'DGS'>('YKS');
  const [daysToExam, setDaysToExam] = useState(0);
  const [isExamDropdownOpen, setIsExamDropdownOpen] = useState(false);

  const examDates = {
    YKS: new Date('2026-06-20').getTime(),
    KPSS: new Date('2026-09-06').getTime(),
    ALES: new Date('2026-04-15').getTime(),
    DGS: new Date('2026-06-30').getTime(),
  };

  useEffect(() => {
    const diff = examDates[selectedExam] - new Date().getTime();
    setDaysToExam(Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24))));
  }, [selectedExam]);

  // --- SAHTE VERİLER (MOCK DATA) ---
  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, day: currentDayName, subject: 'Matematik', topic: 'Türev ve İntegral', details: 'Son 10 yılın çıkmış sorularını mutlaka çöz.', duration: 90, isDone: true, color: 'bg-blue-500/10 text-blue-400 border-blue-500/30', badge: 'bg-blue-500/20 text-blue-300' },
    { id: 2, day: 'Salı', subject: 'Fizik', topic: 'Elektrik Devreleri', details: 'VİP Fizik 3. Video izlenecek.', duration: 45, isDone: false, color: 'bg-purple-500/10 text-purple-400 border-purple-500/30', badge: 'bg-purple-500/20 text-purple-300' },
  ]);

  const [subjects, setSubjects] = useState<Subject[]>([
    { id: 1, name: 'Matematik', color: 'text-blue-400', topics: [{ id: 101, name: 'Temel Kavramlar', isDone: true }, { id: 103, name: 'Türev', isDone: false }] },
    { id: 2, name: 'Fizik', color: 'text-purple-400', topics: [{ id: 201, name: 'Vektörler', isDone: true }] },
  ]);
  const [expandedSubjectId, setExpandedSubjectId] = useState<number | null>(1);

  const [wrongQuestions, setWrongQuestions] = useState<WrongQuestion[]>([]);
  const [studyNotes, setStudyNotes] = useState<StudyNote[]>([]);
  
  const [exams, setExams] = useState<ExamResult[]>([
    { id: 1, type: 'TYT', name: 'Özdebir TYT', date: '12 Mayıs', mathNet: 28.5, mathTime: 65, physicsNet: 5, physicsTime: 15, turkishNet: 32, turkishTime: 45, totalNet: 65.5 },
    { id: 2, type: 'TYT', name: '3D TR Geneli', date: '20 Mayıs', mathNet: 30, mathTime: 60, physicsNet: 6.25, physicsTime: 12, turkishNet: 34, turkishTime: 42, totalNet: 70.25 },
  ]);

  // Admin Paneli Verileri
  const mockAdminUsers: AdminUser[] = [
    { id: 1, name: 'Burak Yılmaz', email: 'burak@soyutspace.com', phone: '+90 555 123 4567', isPro: true, joinDate: '10 Oca 2024' },
    { id: 2, name: 'Zeynep Kaya', email: 'zeynep@gmail.com', phone: '+90 532 987 6543', isPro: false, joinDate: '15 Şub 2024' },
    { id: 3, name: 'Ahmet Eren', email: 'ahmet.eren@yandex.com', phone: '+90 505 456 7890', isPro: true, joinDate: '20 Mar 2024' },
  ];
  const mockSupportTickets: SupportTicket[] = [
    { id: 1, sender: 'Zeynep Kaya', subject: 'PDF Yükleme Sorunu', message: 'Merhaba, 10MB üzeri PDF yükleyemiyorum, sınır artırılabilir mi?', date: 'Bugün 14:30', status: 'Bekliyor' },
    { id: 2, sender: 'Ahmet Eren', subject: 'Şifremi Unuttum', message: 'Şifre sıfırlama maili gelmedi, yardımcı olur musunuz?', date: 'Dün 09:15', status: 'Çözüldü' },
  ];

  const allBadges: Badge[] = [
    { id: 'badge1', icon: '⏱️', name: 'Odak Ustası', desc: '50 Saat Pomodoro', isEarned: true },
    { id: 'badge2', icon: '🧠', name: 'Matematik Kurdu', desc: '10 Konu Bitirildi', isEarned: true },
    { id: 'badge3', icon: '🔥', name: 'Alev Alev', desc: '14 Gün Aralıksız Seri', isEarned: true },
    { id: 'badge4', icon: '🦉', name: 'Gece Kuşu', desc: 'Gece 02:00 Çalışması', isEarned: false },
  ];

  const [socialPosts, setSocialPosts] = useState<SocialPost[]>([
    { id: 1, user: 'Zeynep K.', avatar: 'ZK', content: 'Fizik dinamik konularını sonunda bitirdim! Darısı optiğin başına 😭', likes: 12, time: '2 saat önce', isLiked: false },
    { id: 2, user: 'Ahmet Y.', avatar: 'AY', content: 'Bugün 5 saat Pomodoro yaptım, SoyutSpace sayacı harika çalışıyor.', likes: 34, time: '5 saat önce', isLiked: true },
  ]);
  const [newPostContent, setNewPostContent] = useState('');

  const [poolQuestions, setPoolQuestions] = useState<PoolQuestion[]>([
    { id: 1, user: 'Kerem T.', avatar: 'KT', subject: 'Matematik', questionImage: 'https://via.placeholder.com/400x200.png?text=Matematik+Soru+Goruntusu', answerCount: 3, time: '1 saat önce' },
  ]);

  const libraryRooms: LibraryRoom[] = [
    { id: 1, name: 'Derin Odak', type: 'sessiz', usersCount: 42, maxUsers: 50, icon: '🤫' },
    { id: 2, name: 'Soru Çözüm & Yardımlaşma', type: 'sesli', usersCount: 15, maxUsers: 20, icon: '🎙️' },
    { id: 3, name: 'Gece Kuşları', type: 'sessiz', usersCount: 8, maxUsers: 50, icon: '🦉' },
  ];

  const aiRecommendations: AIRecommendation[] = [
    { id: 1, subject: 'Fizik - Dinamik', reason: 'Son 2 denemede bu konudan 3 fire verdin.', action: '45 Dk Tekrar Testi' },
    { id: 2, subject: 'Türkçe - Paragraf', reason: 'Çözüm hızın 55 dakikaya geriledi. İdeal süre 40 dk.', action: 'Hız Egzersizi' },
  ];

  // --- POMODORO ---
  const [initialTime, setInitialTime] = useState(25 * 60);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [customMinutes, setCustomMinutes] = useState<string>('');
  const [animateTimer, setAnimateTimer] = useState(false); 
  const [isSavingSession, setIsSavingSession] = useState(false); 
  const [saveSubject, setSaveSubject] = useState('Matematik');
  
  const canSaveSession = !isRunning && (timeLeft < initialTime);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRunning && timeLeft > 0) interval = setInterval(() => setTimeLeft(p => p - 1), 1000);
    else if (timeLeft === 0) setIsRunning(false);
    return () => { if (interval) clearInterval(interval); };
  }, [isRunning, timeLeft]);

  const formatTime = (seconds: number) => { const m = Math.floor(seconds / 60); const s = seconds % 60; return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`; };
  const setTimerPreset = (minutes: number) => { setAnimateTimer(true); setTimeout(() => setAnimateTimer(false), 300); setIsRunning(false); setTimeLeft(minutes * 60); setInitialTime(minutes * 60); };
  const applyCustomTimer = () => { const mins = parseInt(customMinutes); if (!isNaN(mins) && mins > 0) { setTimerPreset(mins); setCustomMinutes(''); } };

  const handleSaveSessionConfirm = () => { 
    const workedMinutes = Math.floor((initialTime - timeLeft) / 60);
    const earnedXP = workedMinutes * 10;
    setUserXP(prev => prev + earnedXP);
    alert(`Tebrikler! ${saveSubject} dersine ${workedMinutes} dakika eklendi ve ${earnedXP} XP kazandın!`); 
    setIsSavingSession(false); setTimerPreset(25); 
  };

  // --- FONKSİYONLAR ---
  const handleDragStart = (e: React.DragEvent, taskId: number) => { setDraggedTaskId(taskId); e.dataTransfer.effectAllowed = "move"; };
  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); };
  const handleDrop = (e: React.DragEvent, targetDay: string) => { e.preventDefault(); if (!draggedTaskId) return; setTasks(prev => prev.map(t => t.id === draggedTaskId ? { ...t, day: targetDay } : t)); setDraggedTaskId(null); };

  const toggleTask = (taskId: number) => setTasks(tasks.map(t => t.id === taskId ? { ...t, isDone: !t.isDone } : t));
  const deleteTask = (taskId: number, e: React.MouseEvent) => { e.stopPropagation(); setTasks(tasks.filter(t => t.id !== taskId)); };
  const openInfo = (task: Task, e: React.MouseEvent) => { e.stopPropagation(); setSelectedTaskForInfo(task); setIsInfoSlideOpen(true); };
  const toggleTopicDone = (subjectId: number, topicId: number) => setSubjects(subjects.map(s => s.id === subjectId ? { ...s, topics: s.topics.map(t => t.id === topicId ? { ...t, isDone: !t.isDone } : t) } : s));

  const handlePostSubmit = (e: React.FormEvent) => { e.preventDefault(); if (!newPostContent.trim()) return; setSocialPosts([{ id: Date.now(), user: userName, avatar: getInitials(userName), content: newPostContent, likes: 0, time: 'Şimdi', isLiked: false }, ...socialPosts]); setNewPostContent(''); };
  const toggleLike = (postId: number) => setSocialPosts(socialPosts.map(post => post.id === postId ? { ...post, isLiked: !post.isLiked, likes: post.isLiked ? post.likes - 1 : post.likes + 1 } : post));

  const handleRoomChatSubmit = (e: React.FormEvent) => { e.preventDefault(); if(!newRoomMessage.trim()) return; setRoomChat([...roomChat, { user: userName.split(' ')[0], text: newRoomMessage }]); setNewRoomMessage(''); };

  const handleSaveTargetUni = (e: React.FormEvent) => {
    e.preventDefault();
    setTargetUni({ name: tempTargetName, targetNet: parseFloat(tempTargetNet) || 0 });
    setIsEditTargetOpen(false);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault(); if(!newSubject || !newTopic) return;
    const colors = [ { c: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30', b: 'bg-emerald-500/20 text-emerald-300' }, { c: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30', b: 'bg-cyan-500/20 text-cyan-300' } ];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    setTasks([...tasks, { id: Date.now(), day: selectedDayForNewTask, subject: newSubject, topic: newTopic, details: newDetails, duration: Number(newDuration) || 30, isDone: false, color: randomColor.c, badge: randomColor.b }]);
    setIsAddSlideOpen(false); setNewSubject(''); setNewTopic(''); setNewDetails(''); setNewDuration('');
  };

  const openAddSlideForDay = (dayName: string) => { setSelectedDayForNewTask(dayName); setIsAddSlideOpen(true); };
  
  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault(); if (!newExamName) return;
    const math = parseFloat(newExamMath) || 0; const physics = parseFloat(newExamPhysics) || 0; const turkish = parseFloat(newExamTurkish) || 0;
    const total = math + physics + turkish;
    setExams([...exams, { id: Date.now(), type: examType, name: newExamName, date: new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }), mathNet: math, physicsNet: physics, turkishNet: turkish, totalNet: total, mathTime: 0, physicsTime: 0, turkishTime: 0 }]);
    setIsAddExamSlideOpen(false); setNewExamName(''); setNewExamMath(''); setNewExamPhysics(''); setNewExamTurkish('');
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const noteInputRef = useRef<HTMLInputElement>(null);
  const poolInputRef = useRef<HTMLInputElement>(null);
  const profileImageRef = useRef<HTMLInputElement>(null);

  const handleAddWrongQuestion = (e: React.ChangeEvent<HTMLInputElement>) => { if (e.target.files && e.target.files[0]) setWrongQuestions([...wrongQuestions, { id: Date.now(), subject: 'Yeni Soru', note: '', imageUrl: URL.createObjectURL(e.target.files[0]) }]); };
  const handleAddPoolQuestion = (e: React.ChangeEvent<HTMLInputElement>) => { if (e.target.files && e.target.files[0]) { setPoolQuestions([{ id: Date.now(), user: userName, avatar: getInitials(userName), subject: 'Bilinmeyen', questionImage: URL.createObjectURL(e.target.files[0]), answerCount: 0, time: 'Şimdi' }, ...poolQuestions]); } };
  const handleAddNote = (e: React.ChangeEvent<HTMLInputElement>) => { if (e.target.files && e.target.files[0]) { const file = e.target.files[0]; setStudyNotes([...studyNotes, { id: Date.now(), title: file.name, type: file.type === 'application/pdf' ? 'pdf' : 'image', fileUrl: URL.createObjectURL(file), date: new Date().toLocaleDateString('tr-TR') }]); } };
  const handleProfileImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => { if (e.target.files && e.target.files[0]) setProfileImage(URL.createObjectURL(e.target.files[0])); };
  const togglePinBadge = (badgeId: string) => { if (pinnedBadges.includes(badgeId)) setPinnedBadges(pinnedBadges.filter(id => id !== badgeId)); else if (pinnedBadges.length < 3) setPinnedBadges([...pinnedBadges, badgeId]); else alert("En fazla 3 rozet sergileyebilirsiniz."); };
  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  // ==========================================
  // GİRİŞ EKRANI
  // ==========================================
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#121824] flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#8B5CF6] rounded-full mix-blend-multiply filter blur-[128px] opacity-20"></div>
        <div className="bg-[#1E293B]/80 backdrop-blur-xl border border-slate-700 p-8 rounded-3xl w-full max-w-md shadow-2xl z-10">
          <h1 className="text-5xl font-extrabold text-center text-transparent bg-clip-text bg-gradient-to-r from-[#10B981] to-[#8B5CF6] mb-2">SoyutSpace</h1>
          <p className="text-center text-slate-400 mb-8 text-sm">Öğrenci Verimlilik Ekosistemi</p>
          <button onClick={() => setIsLoggedIn(true)} className="w-full bg-[#8B5CF6] text-white font-bold py-3.5 rounded-xl hover:scale-[1.02] transition-transform shadow-lg shadow-[#8B5CF6]/30">Sisteme Giriş Yap</button>
        </div>
      </div>
    );
  }

  // ==========================================
  // ANA ARAYÜZ
  // ==========================================
  return (
    <div className="flex h-screen bg-[#121824] text-white font-sans overflow-hidden selection:bg-[#8B5CF6] selection:text-white">
      
      {/* SOL MENÜ */}
      <aside className={`transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] bg-[#1E293B]/80 backdrop-blur-xl border-r border-slate-700 flex flex-col z-20 shrink-0 ${isSidebarOpen ? 'w-64' : 'w-[88px]'}`}>
        <div className="flex flex-col h-full py-6">
          <div className="flex items-center justify-between px-6 mb-8 h-10 overflow-hidden">
            <h1 className={`text-2xl font-extrabold bg-gradient-to-r from-[#10B981] to-[#8B5CF6] text-transparent bg-clip-text whitespace-nowrap transition-opacity duration-200 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 hidden'}`}>
              SoyutSpace
            </h1>
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 text-slate-400 hover:text-white rounded-xl transition-colors hover:bg-slate-800">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
          </div>

          <nav className="flex flex-col gap-2 px-4 flex-1 overflow-y-auto">
            {[
              { id: 'dashboard', icon: '🏠', label: 'Genel Bakış' },
              { id: 'calendar', icon: '📅', label: 'Planlayıcı' },
              { id: 'focus', icon: '⏱️', label: 'Odaklanma' },
              { id: 'statistics', icon: '📊', label: 'İstatistik & Analiz' },
              { id: 'notes', icon: '📁', label: 'Notlarım' },
              { id: 'library', icon: '🎧', label: 'Sanal Kütüphane' },
              { id: 'social', icon: '🌍', label: 'Sosyal Ağ' },
              { id: 'support', icon: '💬', label: 'Yardım & İletişim' }, 
            ].map((item) => (
              <button key={item.id} onClick={() => setActiveTab(item.id as any)} className={`flex items-center p-3.5 rounded-2xl transition-colors group ${activeTab === item.id ? 'bg-[#8B5CF6] text-white font-semibold shadow-md' : 'text-slate-400 hover:bg-[#1E293B] hover:text-white'}`}>
                <span className="text-xl w-6 text-center shrink-0">{item.icon}</span>
                <span className={`whitespace-nowrap transition-opacity duration-200 ml-4 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 hidden'}`}>{item.label}</span>
              </button>
            ))}
          </nav>
          
          <div className="px-4 mt-auto pt-4 border-t border-slate-700/50 space-y-2">
            <button onClick={() => setActiveTab('settings')} className={`w-full flex items-center p-3.5 rounded-2xl transition-colors group ${activeTab === 'settings' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:bg-[#1E293B] hover:text-white'}`}>
              <span className="text-xl w-6 text-center shrink-0">⚙️</span>
              <span className={`whitespace-nowrap transition-opacity duration-200 ml-4 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 hidden'}`}>Ayarlar</span>
            </button>
            {/* SUPER ADMIN BUTONU */}
            <button onClick={() => setActiveTab('admin')} className={`w-full flex items-center p-3.5 rounded-2xl transition-colors group ${activeTab === 'admin' ? 'bg-rose-500/20 text-rose-400' : 'text-slate-500 hover:bg-rose-500/10 hover:text-rose-400'}`}>
              <span className="text-xl w-6 text-center shrink-0">👑</span>
              <span className={`whitespace-nowrap transition-opacity duration-200 ml-4 font-bold ${isSidebarOpen ? 'opacity-100' : 'opacity-0 hidden'}`}>Yönetim Paneli</span>
            </button>
          </div>
        </div>
      </aside>

      {/* ANA İÇERİK */}
      <main className="flex-1 p-8 lg:p-10 overflow-y-auto relative">
        <header className="mb-8 flex justify-between items-end relative z-40">
          
          <div className="flex items-end gap-4">
            <button onClick={() => setActiveTab('dashboard')} className="p-3 rounded-2xl bg-[#1E293B] border border-slate-700 text-slate-300 hover:text-white hover:bg-[#8B5CF6] hover:border-[#8B5CF6] transition-all shadow-md group" title="Ana Sayfaya Dön">
              <svg className="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
            </button>
            <div>
              <h2 className="text-3xl font-bold text-slate-100 tracking-tight">
                {activeTab === 'dashboard' && 'Genel Bakış'}
                {activeTab === 'calendar' && 'Planlayıcı'}
                {activeTab === 'focus' && 'Odaklanma Modu'}
                {activeTab === 'statistics' && 'İstatistikler & Analiz'}
                {activeTab === 'notes' && 'Ders Notları'}
                {activeTab === 'library' && 'Sanal Kütüphane Odaları'}
                {activeTab === 'social' && 'Öğrenci Ağı'}
                {activeTab === 'support' && 'Destek ve İletişim'}
                {activeTab === 'settings' && 'Hesap Ayarları'}
                {activeTab === 'admin' && 'Sistem Yönetimi (Admin)'}
              </h2>
              <p className="text-[#10B981] mt-1 text-sm font-medium tracking-wide">{formattedDate}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* XP SİSTEMİ */}
            <div className="hidden sm:flex items-center gap-2 bg-[#1E293B] border border-slate-700 px-3 py-1.5 rounded-xl cursor-default" title="Aktif kaldıkça ve çalıştıkça XP kazanırsın.">
               <span className="text-lg">💎</span>
               <span className="text-sm font-bold text-[#8B5CF6]">{userXP} XP</span>
            </div>

            {activeTab === 'calendar' && (
              <div className="relative flex items-center bg-[#1E293B] p-1.5 rounded-xl border border-slate-700 w-48 cursor-pointer mr-2" onClick={() => setCalendarView(calendarView === 'daily' ? 'weekly' : 'daily')}>
                <div className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-[#8B5CF6] rounded-lg shadow-md transition-transform duration-300 ease-in-out ${calendarView === 'daily' ? 'translate-x-0' : 'translate-x-full'}`}></div>
                <div className={`relative z-10 flex-1 text-center py-1.5 text-sm font-bold transition-colors duration-300 ${calendarView === 'daily' ? 'text-white' : 'text-slate-400'}`}>Günlük</div>
                <div className={`relative z-10 flex-1 text-center py-1.5 text-sm font-bold transition-colors duration-300 ${calendarView === 'weekly' ? 'text-white' : 'text-slate-400'}`}>Haftalık</div>
              </div>
            )}

            <div className="relative">
              <button onClick={() => setIsExamDropdownOpen(!isExamDropdownOpen)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1E293B] border border-slate-700 hover:border-[#8B5CF6] transition-colors">
                <div className="flex flex-col text-left">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-tight">Hedef Sınav</span>
                  <span className="text-sm font-bold text-[#10B981] leading-tight">{selectedExam} <span className="text-white ml-1">{daysToExam} Gün</span></span>
                </div>
                <svg className={`w-4 h-4 text-slate-400 transition-transform ${isExamDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </button>
              <div className={`absolute top-full right-0 mt-2 w-48 bg-[#1E293B] border border-slate-700 rounded-xl shadow-xl overflow-hidden z-50 transform origin-top transition-all duration-200 ease-out ${isExamDropdownOpen ? 'scale-y-100 opacity-100' : 'scale-y-0 opacity-0 pointer-events-none'}`}>
                {['YKS', 'KPSS', 'ALES', 'DGS'].map(exam => (
                  <button key={exam} onClick={() => { setSelectedExam(exam as any); setIsExamDropdownOpen(false); }} className={`w-full text-left px-4 py-3 text-sm font-bold hover:bg-slate-800 transition-colors ${selectedExam === exam ? 'text-[#8B5CF6] bg-slate-800/50' : 'text-slate-300'}`}>
                    {exam} Sayacı
                  </button>
                ))}
              </div>
            </div>

            {/* YENİ: BİLDİRİM ÇANI (AI NUDGE) */}
            <div className="relative">
               <button onClick={() => setIsNotificationOpen(!isNotificationOpen)} className="p-2.5 rounded-full bg-[#1E293B] border border-slate-700 text-slate-300 hover:text-white hover:border-[#8B5CF6] transition-all relative">
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                 <span className="absolute top-0 right-0 w-3 h-3 bg-rose-500 border-2 border-[#121824] rounded-full animate-pulse"></span>
               </button>
               
               {isNotificationOpen && (
                 <div className="absolute top-full right-0 mt-3 w-80 bg-[#1E293B] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden z-50 animate-fade-in">
                   <div className="p-4 border-b border-slate-700/50 flex justify-between items-center bg-[#121824]/50">
                     <h3 className="font-bold text-white text-sm">Yapay Zeka Bildirimleri</h3>
                     <span className="text-[10px] bg-rose-500/20 text-rose-400 px-2 py-1 rounded font-bold">2 Yeni</span>
                   </div>
                   <div className="max-h-80 overflow-y-auto">
                     {aiNotifications.map(notif => (
                       <div key={notif.id} className="p-4 border-b border-slate-700/50 hover:bg-slate-800/50 transition-colors cursor-pointer">
                         <div className="flex justify-between items-start mb-1">
                           <h4 className="text-sm font-bold text-[#8B5CF6]">{notif.title}</h4>
                           <span className="text-[10px] text-slate-500">{notif.time}</span>
                         </div>
                         <p className="text-xs text-slate-300 leading-relaxed">{notif.desc}</p>
                       </div>
                     ))}
                   </div>
                 </div>
               )}
            </div>

            <button onClick={() => setIsProfileOpen(true)} className="flex items-center gap-2 p-1.5 pr-4 rounded-full bg-[#1E293B] border border-slate-700 hover:border-[#8B5CF6] transition-colors group">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#8B5CF6] to-[#10B981] p-0.5 overflow-hidden">
                {profileImage ? <img src={profileImage} alt="Profil" className="w-full h-full object-cover rounded-full" /> : <div className="w-full h-full bg-[#121824] rounded-full flex items-center justify-center text-xs font-bold text-white">{getInitials(userName)}</div>}
              </div>
              <div className="flex flex-col items-start hidden sm:flex">
                <span className="text-xs font-bold text-white group-hover:text-[#8B5CF6] truncate max-w-[100px]">{userName}</span>
                <span className="text-[10px] text-orange-400 font-bold">🔥 14 Gün</span>
              </div>
            </button>
          </div>
        </header>

        <div className="relative">
          <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-[#8B5CF6] rounded-full mix-blend-multiply filter blur-[128px] opacity-10 pointer-events-none z-0"></div>

          {/* 0. DASHBOARD */}
          {activeTab === 'dashboard' && (
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10 animate-fade-in">
              <div className="lg:col-span-3 bg-gradient-to-r from-[#10B981]/10 to-[#8B5CF6]/10 border border-[#8B5CF6]/20 rounded-2xl p-5 flex items-center justify-between shadow-lg">
                <div>
                  <p className="text-[#10B981] font-semibold italic text-base">"{dailyQuote.text}"</p>
                  <p className="text-xs text-slate-400 mt-1 font-bold">— {dailyQuote.author}</p>
                </div>
                <span className="text-3xl filter drop-shadow-lg opacity-80">🕊️</span>
              </div>

              {/* HEDEF ÜNİVERSİTE BARI */}
              <div className="lg:col-span-3 bg-[#1E293B]/60 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md relative group">
                <button onClick={() => setIsEditTargetOpen(true)} className="absolute top-4 right-4 text-slate-400 hover:text-white bg-slate-800 p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity" title="Hedefi Düzenle">✏️</button>
                <div className="flex items-center gap-4 w-full md:w-1/2">
                  <div className="w-14 h-14 bg-blue-500/20 rounded-full flex items-center justify-center text-2xl border border-blue-500/30 shrink-0">🎓</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-white truncate">Hedef: {targetUni.name}</h3>
                    <p className="text-xs text-slate-400">YÖK Atlas 2025 verilerine göre tahmini taban neti: <span className="font-bold text-white">{targetUni.targetNet} Net</span></p>
                  </div>
                </div>
                <div className="w-full md:w-1/2">
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-slate-300">Son Deneme ({exams[exams.length-1]?.totalNet || 0} Net)</span>
                    <span className="text-blue-400 font-bold">% {Math.round(((exams[exams.length-1]?.totalNet || 0) / targetUni.targetNet) * 100)} Ulaşıldı</span>
                  </div>
                  <div className="h-3 w-full bg-[#121824] rounded-full overflow-hidden border border-slate-700">
                    <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-1000" style={{ width: `${Math.min(100, ((exams[exams.length-1]?.totalNet || 0) / targetUni.targetNet) * 100)}%` }}></div>
                  </div>
                </div>
              </div>

              <div className="bg-[#1E293B]/60 backdrop-blur-xl border border-[#8B5CF6]/30 rounded-[2rem] p-6 flex flex-col shadow-[0_0_20px_rgba(139,92,246,0.1)] relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#8B5CF6]/20 rounded-full blur-3xl transform translate-x-10 -translate-y-10"></div>
                <div className="flex items-center gap-3 mb-5 z-10">
                  <div className="w-10 h-10 rounded-full bg-[#8B5CF6] flex items-center justify-center text-white shadow-lg shadow-[#8B5CF6]/40">✨</div>
                  <div>
                    <h3 className="text-lg font-bold text-white">AI Akıllı Asistan</h3>
                    <p className="text-xs text-[#8B5CF6] font-semibold uppercase tracking-wider">Sonuçların Analiz Edildi</p>
                  </div>
                </div>
                <div className="space-y-3 mt-2 overflow-y-auto z-10">
                  {aiRecommendations.map(rec => (
                    <div key={rec.id} className="p-3 rounded-xl border bg-[#121824]/60 border-slate-600 hover:border-[#8B5CF6]/50 transition-all group cursor-pointer">
                       <h4 className="text-sm font-bold text-white mb-1">{rec.subject}</h4>
                       <p className="text-xs text-slate-400 mb-2">{rec.reason}</p>
                       <button className="text-xs font-bold text-[#8B5CF6] bg-[#8B5CF6]/10 hover:bg-[#8B5CF6] hover:text-white px-3 py-1.5 rounded-lg transition-colors w-full text-left flex justify-between items-center">
                         {rec.action} <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                       </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gradient-to-br from-[#1E293B] to-[#121824] rounded-[2rem] p-8 border border-slate-700/50 shadow-2xl relative overflow-hidden flex flex-col h-[320px]">
                <div className="flex justify-between items-start z-10">
                  <div>
                    <span className="text-sm font-bold text-[#10B981] tracking-wide uppercase">{selectedExam} Sınavına Kalan Süre</span>
                    <div className="text-7xl font-extrabold text-white mt-2 tabular-nums">{daysToExam} <span className="text-2xl text-slate-400">Gün</span></div>
                  </div>
                  <div className="text-right">
                    <div className="bg-[#10B981]/20 border border-[#10B981]/40 px-4 py-2 rounded-xl">
                      <span className="text-[#10B981] font-bold text-lg">🔥 14 Gün</span>
                      <p className="text-xs text-emerald-100">Aktif Çalışma Serisi</p>
                    </div>
                  </div>
                </div>
                <div className="mt-auto z-10">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-300 font-medium">Bugünün İlerlemesi</span>
                    <span className="text-white font-bold">{tasks.filter(t=>t.day===currentDayName && t.isDone).length} / {tasks.filter(t=>t.day===currentDayName).length} Bitti</span>
                  </div>
                  <div className="h-2 w-full bg-[#121824] rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-[#8B5CF6] transition-all duration-1000" style={{ width: `${tasks.filter(t=>t.day===currentDayName).length === 0 ? 0 : (tasks.filter(t=>t.day===currentDayName && t.isDone).length / tasks.filter(t=>t.day===currentDayName).length) * 100}%` }}></div>
                  </div>
                </div>
              </div>

              <div className="bg-[#1E293B]/60 backdrop-blur-xl border border-slate-700/50 rounded-[2rem] p-6 flex flex-col justify-between">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-[#10B981]/20 flex items-center justify-center text-xl">📈</div>
                  <h3 className="text-lg font-bold text-white">Son Deneme</h3>
                </div>
                {exams.length > 0 ? (
                  <>
                    <p className="text-sm text-slate-400 font-medium mb-1">{exams[exams.length - 1].name}</p>
                    <span className="text-4xl font-extrabold text-[#10B981] mb-4">{exams[exams.length - 1].totalNet} <span className="text-lg text-slate-500">Net</span></span>
                    <div className="space-y-2 mt-auto">
                      <div className="flex justify-between text-xs bg-[#121824]/50 p-2 rounded-lg border border-slate-700/50"><span className="text-slate-300">Matematik</span><span className="text-white font-bold">{exams[exams.length - 1].mathNet}</span></div>
                      <div className="flex justify-between text-xs bg-[#121824]/50 p-2 rounded-lg border border-slate-700/50"><span className="text-slate-300">Türkçe</span><span className="text-white font-bold">{exams[exams.length - 1].turkishNet}</span></div>
                    </div>
                  </>
                ) : (
                  <p className="text-slate-500 text-sm">Henüz deneme sonucu girmediniz.</p>
                )}
              </div>
            </div>
          )}

          {/* 1. TAKVİM */}
          {activeTab === 'calendar' && (
            <div className="bg-[#1E293B]/40 backdrop-blur-2xl border border-slate-700/50 rounded-[2rem] p-6 min-h-[70vh] shadow-2xl relative z-10 animate-fade-in flex flex-col">
              <div className="flex justify-end mb-4">
                 <button onClick={() => setIsAIGeneratorOpen(true)} className="bg-gradient-to-r from-[#8B5CF6] to-purple-600 hover:from-purple-500 hover:to-[#8B5CF6] text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-[#8B5CF6]/30 transition-all flex items-center gap-2 transform hover:scale-105">
                    ✨ AI ile Program Hazırla (PRO)
                 </button>
              </div>

              {calendarView === 'weekly' && (
                <div className="grid grid-cols-1 xl:grid-cols-7 gap-4 h-full">
                  {days.map((day, index) => {
                    const dayTasks = tasks.filter(t => t.day === day);
                    return (
                      <div key={index} onDragOver={handleDragOver} onDrop={(e) => handleDrop(e, day)} className={`group flex flex-col bg-[#121824]/40 rounded-3xl border transition-all duration-300 ${day === currentDayName ? 'border-[#10B981]/50 shadow-[0_0_15px_rgba(16,185,129,0.1)]' : 'border-slate-700/30 hover:border-slate-600'} overflow-hidden min-h-[400px]`}>
                        <div className={`flex justify-between items-center px-4 py-3 border-b ${day === currentDayName ? 'bg-[#10B981]/10 border-[#10B981]/30' : 'bg-[#1E293B]/80 border-slate-700/50'}`}>
                          <h3 className={`${day === currentDayName ? 'text-[#10B981] font-bold' : 'text-slate-300 font-semibold'} text-sm`}>{day}</h3>
                          <button onClick={() => openAddSlideForDay(day)} className="opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all duration-300 w-6 h-6 rounded-full bg-[#10B981]/20 text-[#10B981] hover:bg-[#10B981] hover:text-white flex items-center justify-center cursor-pointer">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4"/></svg>
                          </button>
                        </div>
                        <div className="flex-1 p-3 space-y-3 overflow-y-auto">
                          {dayTasks.map((task) => (
                            <div key={task.id} draggable onDragStart={(e) => handleDragStart(e, task.id)} onClick={() => toggleTask(task.id)} className={`group/task relative p-3 rounded-xl border backdrop-blur-sm cursor-grab active:cursor-grabbing transition-all ${task.color} ${task.isDone ? 'opacity-50 line-through' : 'hover:scale-[1.02]'} ${draggedTaskId === task.id ? 'opacity-30' : 'opacity-100'}`}>
                              <h4 className="font-bold text-xs pr-2">{task.subject}</h4>
                              <p className="text-[11px] opacity-80 mt-1 leading-tight">{task.topic}</p>
                              <div className="absolute bottom-1 right-1 flex gap-1 opacity-0 group-hover/task:opacity-100 transition-opacity">
                                <button onClick={(e) => openInfo(task, e)} className="p-1 rounded bg-black/40 hover:bg-black/70 text-white transition-colors" title="Detaylar"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></button>
                                <button onClick={(e) => deleteTask(task.id, e)} className="p-1 rounded bg-black/40 hover:bg-rose-500/80 text-white transition-colors" title="Sil"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              {calendarView === 'daily' && (
                <div className="flex flex-col items-center max-w-2xl mx-auto h-full min-h-[500px]">
                   <div className="w-full flex justify-between items-center mb-6 bg-[#1E293B]/30 p-5 rounded-2xl border border-slate-700/50">
                     <div>
                        <h3 className="text-xl font-bold text-white">{currentDayName}</h3>
                        <p className="text-xs text-slate-400 mt-0.5">{formattedDate}</p>
                     </div>
                     <button onClick={() => openAddSlideForDay(currentDayName)} className="w-9 h-9 flex items-center justify-center bg-[#10B981]/20 text-[#10B981] rounded-xl hover:bg-[#10B981] hover:text-white transition-all shadow-sm" title="Görev Ekle">
                       <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4"/></svg>
                     </button>
                   </div>
                   <div className="w-full space-y-3">
                     {tasks.filter(t => t.day === currentDayName).length === 0 ? (
                        <p className="text-slate-500 text-sm text-center py-10 font-medium border border-dashed border-slate-700/50 rounded-2xl">Bugün için planlanmış görev yok.</p>
                     ) : (
                        tasks.filter(t => t.day === currentDayName).map(task => (
                           <div key={task.id} className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${task.isDone ? 'bg-[#1E293B]/30 border-slate-700/50 opacity-60' : 'bg-[#1E293B] border-slate-600 hover:border-[#8B5CF6]'}`}>
                              <button onClick={() => toggleTask(task.id)} className="flex-shrink-0">
                                {task.isDone ? <svg className="w-6 h-6 text-[#10B981]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> : <svg className="w-6 h-6 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><circle cx="12" cy="12" r="9" strokeWidth="2" /></svg>}
                              </button>
                              <div className="flex-1 min-w-0">
                                <h4 className={`text-base font-bold truncate ${task.isDone ? 'line-through text-slate-500' : 'text-white'}`}>{task.subject}</h4>
                                <p className="text-xs text-slate-400 truncate">{task.topic}</p>
                              </div>
                              <span className={`text-[10px] font-bold px-2 py-1 rounded-md shrink-0 ${task.badge}`}>{task.duration} dk</span>
                              <div className="flex gap-1 shrink-0 ml-2">
                                <button onClick={(e) => openInfo(task, e)} className="text-blue-400 hover:text-blue-300 p-1.5"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></button>
                                <button onClick={(e) => deleteTask(task.id, e)} className="text-rose-500 hover:text-rose-400 p-1.5"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                              </div>
                           </div>
                        ))
                     )}
                   </div>
                </div>
              )}
            </div>
          )}

          {/* 2. ODAK VE POMODORO EKRANI */}
          {activeTab === 'focus' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 relative z-10 animate-fade-in h-[70vh]">
              <div className="bg-gradient-to-br from-[#1E293B] to-[#121824] p-8 rounded-[2rem] border border-slate-700/50 shadow-2xl relative overflow-hidden flex flex-col items-center justify-center">
                <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#8B5CF6] rounded-full blur-[100px] transition-all duration-1000 ${isRunning ? 'opacity-20 scale-110' : 'opacity-5 scale-90'}`}></div>
                <button className="absolute top-6 right-6 bg-[#121824]/50 border border-slate-700 p-3 rounded-full text-white hover:bg-[#8B5CF6] hover:border-[#8B5CF6] transition-colors shadow-lg z-20 group" title="Lofi Müzik Aç (Çok Yakında)">
                  <svg className="w-5 h-5 group-hover:animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" /></svg>
                </button>
                <h2 className="text-sm font-semibold tracking-widest text-[#8B5CF6] uppercase mb-4 relative z-10 flex items-center gap-2">Odaklanma Modu</h2>
                
                <div className={`text-7xl md:text-8xl font-sans font-light tabular-nums tracking-tight text-white mb-8 relative z-10 drop-shadow-2xl transition-all duration-300 ${animateTimer ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
                  {formatTime(timeLeft)}
                </div>
                
                {!isRunning && !canSaveSession && (
                  <div className="flex flex-wrap items-center justify-center gap-3 mb-8 relative z-10">
                    <button onClick={() => setTimerPreset(25)} className="px-4 py-2 rounded-xl bg-[#1E293B] hover:bg-slate-800 text-sm font-bold text-slate-300 border border-slate-600 transition-colors">25 Dk</button>
                    <button onClick={() => setTimerPreset(60)} className="px-4 py-2 rounded-xl bg-[#1E293B] hover:bg-slate-800 text-sm font-bold text-slate-300 border border-slate-600 transition-colors">1 Saat</button>
                    <div className="flex items-center gap-2 ml-2">
                      <input type="number" value={customMinutes} onChange={(e) => setCustomMinutes(e.target.value)} placeholder="Özel dk" className="w-20 bg-[#121824] border border-slate-600 rounded-xl px-3 py-2 text-white text-sm outline-none focus:border-[#8B5CF6] transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" />
                      <button onClick={applyCustomTimer} className="px-3 py-2 bg-[#8B5CF6] hover:bg-[#7c4dff] text-white rounded-xl font-bold text-sm transition-colors">Ayarla</button>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-4 relative z-10">
                  <button onClick={() => setTimerPreset(initialTime / 60)} className="w-12 h-12 flex items-center justify-center rounded-full bg-[#1E293B] hover:bg-slate-800 text-slate-300 transition-colors border border-slate-600">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                  </button>
                  <button onClick={() => setIsRunning(!isRunning)} className="w-16 h-16 flex items-center justify-center rounded-full bg-[#8B5CF6] hover:bg-[#7c4dff] text-white transition-transform hover:scale-105 shadow-lg shadow-[#8B5CF6]/30">
                    {isRunning ? ( <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> ) : ( <svg className="w-6 h-6 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> )}
                  </button>
                  {canSaveSession && (
                    <button onClick={() => setIsSavingSession(true)} className="w-12 h-12 flex items-center justify-center rounded-full bg-[#1E293B] hover:bg-emerald-500 hover:text-white hover:border-emerald-500 text-slate-300 transition-all border border-slate-600" title="Süreyi Kaydet">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
                    </button>
                  )}
                </div>
              </div>
              <div className="bg-[#1E293B]/40 backdrop-blur-xl border border-slate-700/50 rounded-[2rem] p-6 flex flex-col">
                <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><span className="text-[#10B981]">📋</span> Bugünün Görevleri</h3>
                <div className="space-y-3 overflow-y-auto pr-2">
                  {tasks.filter(t => t.day === currentDayName).map(task => (
                    <div key={task.id} className={`flex items-center gap-4 p-4 rounded-2xl border transition-all cursor-pointer ${task.isDone ? 'bg-slate-800/30 border-transparent opacity-60' : 'bg-slate-800/80 border-slate-600/50 hover:border-[#8B5CF6]/50'}`}>
                      <button onClick={() => toggleTask(task.id)} className="flex-shrink-0">
                        {task.isDone ? ( <svg className="w-7 h-7 text-[#10B981]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> ) : ( <svg className="w-7 h-7 text-slate-500 hover:text-[#8B5CF6]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><circle cx="12" cy="12" r="9" strokeWidth="2" /></svg> )}
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className={`text-base font-medium truncate ${task.isDone ? 'line-through text-slate-500' : 'text-slate-200'}`}>{task.subject} - {task.topic}</p>
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded mt-1 inline-block ${task.badge}`}>{task.duration} DK</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. İSTATİSTİKLER (HIZ ANALİZİ EKLENDİ) */}
          {activeTab === 'statistics' && (
            <div className="relative z-10 animate-fade-in">
              <div className="flex items-center gap-4 mb-8">
                <button onClick={() => setShowGraphs(!showGraphs)} className={`p-2.5 rounded-xl border transition-all ${showGraphs ? 'bg-[#8B5CF6] border-[#8B5CF6] text-white shadow-md shadow-[#8B5CF6]/20' : 'bg-[#1E293B] border-slate-700 text-slate-400 hover:text-white hover:border-slate-500'}`} title="Grafikleri Gizle/Göster">
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                </button>
                <div className="relative flex items-center bg-[#1E293B] p-1.5 rounded-2xl border border-slate-700/50 w-full max-w-3xl shadow-inner overflow-x-auto">
                  <div onClick={() => setStatTab('sureler')} className={`relative z-10 flex-1 text-center py-2.5 text-sm font-bold cursor-pointer transition-colors duration-300 rounded-xl ${statTab === 'sureler' ? 'bg-[#8B5CF6] text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}>⏱️ Süreler</div>
                  <div onClick={() => setStatTab('konular')} className={`relative z-10 flex-1 text-center py-2.5 text-sm font-bold cursor-pointer transition-colors duration-300 rounded-xl ${statTab === 'konular' ? 'bg-[#8B5CF6] text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}>📚 Konular</div>
                  <div onClick={() => setStatTab('yanlislar')} className={`relative z-10 flex-1 text-center py-2.5 text-sm font-bold cursor-pointer transition-colors duration-300 rounded-xl ${statTab === 'yanlislar' ? 'bg-[#8B5CF6] text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}>❌ Yanlışlar</div>
                  <div onClick={() => setStatTab('denemeler')} className={`relative z-10 flex-1 text-center py-2.5 text-sm font-bold cursor-pointer transition-colors duration-300 rounded-xl ${statTab === 'denemeler' ? 'bg-[#8B5CF6] text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}>📈 Denemeler & Hız</div>
                </div>
              </div>

              {statTab === 'sureler' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {showGraphs && (
                    <div className="bg-[#1E293B]/60 border border-slate-700/50 rounded-3xl p-6 lg:col-span-2">
                       <div className="flex items-center justify-between mb-6">
                         <h3 className="text-xl font-bold text-white">Çalışma Saatleri</h3>
                         <span className="bg-[#10B981]/20 text-[#10B981] px-3 py-1 rounded-lg text-xs font-bold border border-[#10B981]/30">Bu Hafta: 32 Saat</span>
                       </div>
                       <div className="h-48 w-full bg-[#121824]/50 border border-slate-700/50 rounded-2xl flex items-end justify-between p-4 gap-2">
                         {[{d:'Pzt', h:4}, {d:'Sal', h:5}, {d:'Çar', h:3.5}, {d:'Per', h:6}, {d:'Cum', h:4.5}, {d:'Cmt', h:7}, {d:'Paz', h:2}].map((day, i) => (
                           <div key={i} className="w-full flex flex-col items-center gap-2 group h-full justify-end">
                             <span className="text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity mb-1">{day.h}s</span>
                             <div className="w-3 md:w-4 bg-[#8B5CF6]/80 hover:bg-[#8B5CF6] rounded-full transition-all" style={{ height: `${(day.h / 8) * 100}%`, minHeight: '5%' }}></div>
                             <span className="text-xs text-slate-400 mt-2">{day.d}</span>
                           </div>
                         ))}
                       </div>
                    </div>
                  )}
                </div>
              )}

              {statTab === 'konular' && (
                <div className="grid grid-cols-1 gap-4 max-w-4xl">
                  {subjects.map(subject => {
                    const completedTopics = subject.topics.filter(t => t.isDone).length;
                    const totalTopics = subject.topics.length;
                    const progress = totalTopics === 0 ? 0 : Math.round((completedTopics / totalTopics) * 100);
                    return (
                      <div key={subject.id} className="bg-[#1E293B]/60 border border-slate-700/50 rounded-2xl overflow-hidden transition-all">
                        <div onClick={() => setExpandedSubjectId(expandedSubjectId === subject.id ? null : subject.id)} className="flex items-center justify-between p-5 cursor-pointer hover:bg-slate-800/50 transition-colors">
                          <div className="flex items-center gap-4">
                            <span className={`text-xl font-bold ${subject.color}`}>{subject.name}</span>
                            <span className="text-sm text-slate-400 font-medium">{completedTopics} / {totalTopics} Tamamlandı</span>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="w-32 h-2 bg-[#121824] rounded-full hidden sm:block"><div className={`h-full rounded-full bg-current ${subject.color}`} style={{ width: `${progress}%` }}></div></div>
                            <svg className={`w-5 h-5 text-slate-500 transform transition-transform ${expandedSubjectId === subject.id ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                          </div>
                        </div>
                        <div className={`transition-all duration-300 ease-in-out bg-[#121824]/30 ${expandedSubjectId === subject.id ? 'max-h-[500px] opacity-100 border-t border-slate-700/50' : 'max-h-0 opacity-0 overflow-hidden'}`}>
                          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                            {subject.topics.map(topic => (
                              <div key={topic.id} onClick={() => toggleTopicDone(subject.id, topic.id)} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${topic.isDone ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-[#1E293B] border-slate-700 hover:border-slate-500 text-slate-300'}`}>
                                <div className={`w-5 h-5 rounded-md flex items-center justify-center border ${topic.isDone ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-500'}`}>
                                  {topic.isDone && <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                                </div>
                                <span className={`text-sm font-medium ${topic.isDone ? 'line-through opacity-70' : ''}`}>{topic.name}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {statTab === 'yanlislar' && (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <p className="text-sm text-slate-400">Denemelerde yapamadığın soruları buraya ekle.</p>
                    <button onClick={() => fileInputRef.current?.click()} className="bg-rose-500/20 text-rose-400 border border-rose-500/30 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2">
                      + Görsel Ekle
                    </button>
                    <input type="file" ref={fileInputRef} onChange={handleAddWrongQuestion} accept="image/*" className="hidden" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {wrongQuestions.map(wq => (
                      <div key={wq.id} className="bg-[#1E293B]/80 border border-slate-700/50 rounded-2xl overflow-hidden">
                        <div className="h-40 bg-black/50 overflow-hidden relative">
                          <img src={wq.imageUrl} alt="Soru" className="w-full h-full object-cover opacity-80" />
                        </div>
                        <div className="p-4">
                          <input type="text" defaultValue={wq.note} className="w-full bg-transparent outline-none text-sm text-slate-300" placeholder="Soruyla ilgili notun..." />
                          <div className="mt-3 flex justify-end">
                            <button onClick={() => setWrongQuestions(wrongQuestions.filter(q => q.id !== wq.id))} className="text-xs text-rose-400 font-bold">Sil</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {statTab === 'denemeler' && (
                <div className="space-y-6">
                  {showGraphs && (
                    <div className="bg-[#1E293B]/60 border border-slate-700/50 rounded-3xl p-6">
                      <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-white">Deneme Net Grafiği</h3>
                        <div className="relative flex items-center bg-[#121824] p-1 rounded-xl border border-slate-700 w-32 cursor-pointer">
                          <div className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-[#8B5CF6] rounded-lg shadow transition-transform duration-300 ${examType === 'TYT' ? 'translate-x-0' : 'translate-x-full'}`}></div>
                          <div onClick={() => setExamType('TYT')} className={`relative z-10 flex-1 text-center py-1 text-xs font-bold transition-colors ${examType === 'TYT' ? 'text-white' : 'text-slate-400'}`}>TYT</div>
                          <div onClick={() => setExamType('AYT')} className={`relative z-10 flex-1 text-center py-1 text-xs font-bold transition-colors ${examType === 'AYT' ? 'text-white' : 'text-slate-400'}`}>AYT</div>
                        </div>
                      </div>
                      <div className="h-48 w-full bg-[#121824]/50 border border-slate-700/50 rounded-2xl flex items-end justify-between p-4 gap-4 overflow-x-auto">
                        {exams.filter(e => e.type === examType).map((exam, i) => {
                          const heightPercentage = Math.max(5, Math.round((exam.totalNet / (examType === 'TYT' ? 120 : 80)) * 100)); 
                          return (
                            <div key={i} className="w-full min-w-[40px] flex flex-col items-center gap-2 group h-full justify-end">
                              <span className="text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity mb-1">{exam.totalNet}</span>
                              <div className="w-3 md:w-4 bg-[#10B981]/80 hover:bg-[#10B981] rounded-full transition-all" style={{ height: `${heightPercentage}%` }}></div>
                              <span className="text-[10px] text-slate-400 truncate w-full text-center mt-2">{exam.name.substring(0,6)}...</span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  <div className="bg-[#1E293B]/60 border border-slate-700/50 rounded-3xl p-6">
                    <div className="flex justify-between items-center mb-6">
                      <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setShowExamHistory(!showExamHistory)}>
                        <h3 className="text-xl font-bold text-white">Deneme Geçmişi & Hız Analizi</h3>
                        <svg className={`w-5 h-5 text-slate-400 group-hover:text-white transition-transform ${showExamHistory ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                      </div>
                      <button onClick={() => setIsAddExamSlideOpen(true)} className="text-sm bg-[#8B5CF6] hover:bg-[#7c4dff] transition-colors text-white px-4 py-2 rounded-lg font-bold">
                        + Deneme Ekle
                      </button>
                    </div>
                    <div className={`overflow-hidden transition-all duration-500 ease-in-out ${showExamHistory ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-slate-300">
                          <thead className="bg-[#121824] text-slate-400">
                            <tr>
                              <th className="px-4 py-3 rounded-tl-xl">Sınav Adı</th>
                              <th className="px-4 py-3">Tarih</th>
                              <th className="px-4 py-3">Matematik (Süre)</th>
                              <th className="px-4 py-3">Fizik (Süre)</th>
                              <th className="px-4 py-3">Türkçe (Süre)</th>
                              <th className="px-4 py-3 font-bold text-[#10B981] rounded-tr-xl">Toplam Net</th>
                            </tr>
                          </thead>
                          <tbody>
                            {exams.map(exam => (
                              <tr key={exam.id} className="border-b border-slate-700/50 hover:bg-slate-800/30 transition-colors">
                                <td className="px-4 py-4 font-bold text-white">{exam.name} <span className="text-[10px] bg-slate-700 px-1 rounded ml-1">{exam.type}</span></td>
                                <td className="px-4 py-4 text-slate-400">{exam.date}</td>
                                <td className="px-4 py-4">{exam.mathNet} <span className="text-xs text-rose-400">({exam.mathTime}dk)</span></td>
                                <td className="px-4 py-4">{exam.physicsNet} <span className="text-xs text-blue-400">({exam.physicsTime}dk)</span></td>
                                <td className="px-4 py-4">{exam.turkishNet} <span className="text-xs text-emerald-400">({exam.turkishTime}dk)</span></td>
                                <td className="px-4 py-4 font-bold text-[#10B981]">{exam.totalNet}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4. DERS NOTLARI */}
          {activeTab === 'notes' && (
            <div className="relative z-10 animate-fade-in">
              <div className="flex justify-between items-center mb-8">
                <p className="text-slate-400">PDF özetlerini ve çalışma kağıtlarını burada sakla.</p>
                <button onClick={() => noteInputRef.current?.click()} className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2">
                   Dosya Yükle
                </button>
                <input type="file" ref={noteInputRef} onChange={handleAddNote} accept="application/pdf, image/*" className="hidden" />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {studyNotes.map(note => (
                  <div key={note.id} className="bg-[#1E293B]/60 border border-slate-700/50 rounded-2xl p-4 flex flex-col items-center text-center group relative">
                    <div className="w-16 h-16 mb-3 flex items-center justify-center bg-[#121824] rounded-2xl border border-slate-700">
                      {note.type === 'pdf' ? <span className="text-3xl text-rose-500">📄</span> : <span className="text-3xl text-blue-400">🖼️</span>}
                    </div>
                    <h4 className="text-sm font-bold text-slate-200 line-clamp-2 mb-1">{note.title}</h4>
                    <span className="text-[10px] text-slate-500 font-medium">{note.date}</span>
                    <button onClick={(e) => { e.stopPropagation(); setStudyNotes(studyNotes.filter(n => n.id !== note.id)); }} className="absolute top-2 right-2 bg-rose-500/80 text-white p-1 rounded opacity-0 group-hover:opacity-100">X</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. SANAL KÜTÜPHANE ODALARI */}
          {activeTab === 'library' && (
            <div className="relative z-10 animate-fade-in max-w-5xl mx-auto h-[75vh] flex flex-col">
              {!activeRoom ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                   {libraryRooms.map(room => (
                     <div key={room.id} className="bg-[#1E293B]/60 border border-slate-700/50 rounded-3xl p-6 flex flex-col items-center text-center hover:bg-[#1E293B] transition-colors cursor-pointer group" onClick={() => setActiveRoom(room)}>
                       <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">{room.icon}</div>
                       <h3 className="text-xl font-bold text-white mb-2">{room.name}</h3>
                       <span className={`text-xs font-bold px-3 py-1 rounded-full mb-4 ${room.type === 'sessiz' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'}`}>
                         {room.type === 'sessiz' ? 'Sessiz Oda' : 'Sesli Oda'}
                       </span>
                       <div className="flex items-center gap-2 text-sm text-slate-400 mt-auto">
                         <div className="flex -space-x-2">
                           <div className="w-6 h-6 rounded-full bg-blue-500 border border-[#1E293B]"></div>
                           <div className="w-6 h-6 rounded-full bg-emerald-500 border border-[#1E293B]"></div>
                           <div className="w-6 h-6 rounded-full bg-rose-500 border border-[#1E293B]"></div>
                         </div>
                         <span>{room.usersCount} / {room.maxUsers} Aktif</span>
                       </div>
                     </div>
                   ))}
                </div>
              ) : (
                <div className="flex flex-col md:flex-row h-full gap-6 bg-[#1E293B]/40 rounded-3xl border border-slate-700/50 p-4">
                  <div className="w-full md:w-2/3 bg-[#121824]/50 rounded-2xl border border-slate-700/50 p-4 flex flex-col">
                     <div className="flex justify-between items-center mb-6">
                       <button onClick={() => setActiveRoom(null)} className="flex items-center gap-2 bg-[#1E293B] border border-slate-700 text-slate-300 hover:bg-rose-500 hover:text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors">
                         <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                         Odalara Dön
                       </button>
                       <div className="text-right">
                         <h3 className="text-sm font-bold text-white flex items-center justify-end gap-2">{activeRoom.icon} {activeRoom.name}</h3>
                         <span className="text-xs text-emerald-400 font-bold">{activeRoom.usersCount} Kişi Çalışıyor</span>
                       </div>
                     </div>
                     <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-4 overflow-y-auto pr-2">
                        <div className="aspect-square bg-slate-800 rounded-2xl flex flex-col items-center justify-center relative border-2 border-emerald-500/50">
                          <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold mb-2">BY</div>
                          <span className="text-xs font-bold text-white">Sen</span>
                          <div className="absolute bottom-2 right-2 w-6 h-6 bg-slate-700 rounded-full flex items-center justify-center text-[10px]">{activeRoom.type === 'sessiz' ? '🔇' : '🎙️'}</div>
                        </div>
                     </div>
                  </div>
                  <div className="w-full md:w-1/3 bg-[#121824]/80 rounded-2xl border border-slate-700/50 flex flex-col">
                    <div className="p-4 border-b border-slate-700/50">
                      <h4 className="font-bold text-sm text-white">Oda Sohbeti</h4>
                    </div>
                    <div className="flex-1 p-4 overflow-y-auto space-y-3">
                      {roomChat.map((msg, idx) => (
                        <div key={idx} className="flex flex-col">
                          <span className="text-[10px] text-slate-400 font-bold mb-0.5">{msg.user}</span>
                          <div className="bg-slate-800 px-3 py-2 rounded-xl text-sm text-slate-200 inline-block w-fit max-w-[90%]">{msg.text}</div>
                        </div>
                      ))}
                    </div>
                    <div className="p-3 border-t border-slate-700/50">
                      <form onSubmit={handleRoomChatSubmit} className="flex gap-2">
                        <input value={newRoomMessage} onChange={e => setNewRoomMessage(e.target.value)} type="text" placeholder="Mesaj yaz..." className="flex-1 bg-slate-800 border-none outline-none rounded-xl px-3 py-2 text-sm text-white" />
                        <button type="submit" className="bg-[#8B5CF6] text-white px-3 py-2 rounded-xl font-bold text-sm">Gönder</button>
                      </form>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 6. SOSYAL AĞ (Fotoğraflı Havuz) */}
          {activeTab === 'social' && (
            <div className="relative z-10 animate-fade-in max-w-3xl mx-auto">
              <div className="flex gap-4 mb-6">
                <button onClick={() => setSocialTab('akis')} className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-colors ${socialTab === 'akis' ? 'bg-[#8B5CF6] text-white shadow-lg shadow-[#8B5CF6]/20' : 'bg-[#1E293B] text-slate-400 hover:text-white border border-slate-700'}`}>🌍 Genel Akış</button>
                <button onClick={() => setSocialTab('havuz')} className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-colors ${socialTab === 'havuz' ? 'bg-[#10B981] text-white shadow-lg shadow-[#10B981]/20' : 'bg-[#1E293B] text-slate-400 hover:text-white border border-slate-700'}`}>❓ Zor Soru Havuzu</button>
              </div>

              {socialTab === 'akis' && (
                <>
                  <div className="bg-[#1E293B]/60 border border-slate-700/50 rounded-3xl p-6 mb-6">
                    <form onSubmit={handlePostSubmit}>
                      <textarea value={newPostContent} onChange={(e) => setNewPostContent(e.target.value)} placeholder="Bugün neler çalıştın? Diğer öğrencilere ilham ver..." className="w-full bg-[#121824] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-[#8B5CF6] outline-none transition-colors resize-none mb-3" rows={3} />
                      <div className="flex justify-end"><button type="submit" className="bg-[#8B5CF6] hover:bg-[#7c4dff] text-white font-bold px-6 py-2 rounded-xl transition-colors shadow-lg shadow-[#8B5CF6]/30">Paylaş</button></div>
                    </form>
                  </div>
                  <div className="space-y-4">
                    {socialPosts.map(post => (
                      <div key={post.id} className="bg-[#1E293B]/40 border border-slate-700/50 rounded-2xl p-5">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#8B5CF6] to-[#10B981] flex items-center justify-center text-xs font-bold text-white">{post.avatar}</div>
                          <div><h4 className="font-bold text-white text-sm">{post.user}</h4><span className="text-[10px] text-slate-400">{post.time}</span></div>
                        </div>
                        <p className="text-slate-300 text-sm mb-4 leading-relaxed">{post.content}</p>
                        <div className="flex items-center gap-4 border-t border-slate-700/50 pt-3">
                          <button onClick={() => toggleLike(post.id)} className={`flex items-center gap-2 text-xs font-bold transition-colors ${post.isLiked ? 'text-rose-500' : 'text-slate-400 hover:text-rose-400'}`}>{post.isLiked ? '❤️' : '🤍'} {post.likes} Beğeni</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {socialTab === 'havuz' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center mb-6">
                    <p className="text-sm text-slate-400">Çözemediğin sorunun fotoğrafını at, diğer öğrenciler veya Yapay Zeka cevaplasın.</p>
                    <input type="file" ref={poolInputRef} onChange={handleAddPoolQuestion} accept="image/*" className="hidden" />
                    <button onClick={() => poolInputRef.current?.click()} className="bg-[#10B981] text-white font-bold px-4 py-2 rounded-xl text-sm shadow-lg shadow-[#10B981]/20 hover:scale-105 transition-transform flex items-center gap-2">
                       📷 Soru Yükle
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {poolQuestions.map(q => (
                      <div key={q.id} className="bg-[#1E293B]/60 border border-slate-700/50 rounded-2xl overflow-hidden flex flex-col">
                        <div className="relative h-48 bg-[#121824]">
                          {q.questionImage && <img src={q.questionImage} alt="Soru" className="w-full h-full object-contain" />}
                          <span className="absolute top-2 right-2 bg-blue-500/80 text-white px-2 py-1 rounded-lg text-xs font-bold backdrop-blur-md">{q.subject}</span>
                        </div>
                        <div className="p-4 flex flex-col flex-1">
                          <div className="flex items-center gap-3 mb-4">
                            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-[10px] font-bold text-white">{q.avatar}</div>
                            <div><h4 className="font-bold text-white text-xs">{q.user}</h4><span className="text-[10px] text-slate-400">{q.time}</span></div>
                          </div>
                          <div className="mt-auto flex items-center gap-3 border-t border-slate-700/50 pt-3">
                            <button className="text-xs text-[#10B981] font-bold hover:underline">💬 {q.answerCount} Çözüm Oku</button>
                            <button className="text-xs text-[#8B5CF6] font-bold bg-[#8B5CF6]/10 px-2 py-1.5 rounded ml-auto border border-[#8B5CF6]/20 flex items-center gap-1 hover:bg-[#8B5CF6] hover:text-white transition-colors">✨ AI Çözsün (PRO)</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 7. YARDIM VE DESTEK SEKMESİ */}
          {activeTab === 'support' && (
             <div className="relative z-10 animate-fade-in max-w-3xl mx-auto">
               <div className="bg-[#1E293B]/60 backdrop-blur-xl border border-slate-700/50 rounded-[2rem] p-8">
                 <h3 className="text-2xl font-bold text-white mb-2">İletişim & Destek</h3>
                 <p className="text-sm text-slate-400 mb-8">SoyutSpace ile ilgili öneri, dilek veya şikayetlerini geliştiriciye doğrudan iletebilirsin.</p>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <div className="bg-[#121824]/50 border border-slate-700/50 p-5 rounded-2xl mb-4 flex items-center gap-4">
                         <div className="w-12 h-12 rounded-full bg-[#10B981]/20 flex items-center justify-center text-xl">📧</div>
                         <div><p className="text-xs text-slate-400 font-bold uppercase">E-Posta</p><p className="text-white font-medium">destek@soyutspace.com</p></div>
                      </div>
                      <div className="bg-[#121824]/50 border border-slate-700/50 p-5 rounded-2xl flex items-center gap-4">
                         <div className="w-12 h-12 rounded-full bg-[#8B5CF6]/20 flex items-center justify-center text-xl">📱</div>
                         <div><p className="text-xs text-slate-400 font-bold uppercase">Telefon / WhatsApp</p><p className="text-white font-medium">+90 555 123 45 67</p></div>
                      </div>
                    </div>
                    <form onSubmit={(e) => { e.preventDefault(); alert("Mesajın başarıyla iletildi. Teşekkür ederiz!"); }} className="space-y-4">
                      <div><label className="block text-sm font-medium text-slate-400 mb-2">Mesajın / Önerin</label><textarea required placeholder="Sizce sisteme daha ne ekleyebiliriz?" rows={4} className="w-full bg-[#121824] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-[#8B5CF6] outline-none transition-colors resize-none" /></div>
                      <button type="submit" className="w-full bg-[#8B5CF6] hover:bg-[#7c4dff] text-white font-bold py-3 rounded-xl transition-colors shadow-lg shadow-[#8B5CF6]/30">Gönder</button>
                    </form>
                 </div>
               </div>
             </div>
          )}

          {/* 8. AYARLAR SEKMESİ (VELİ İZNİ EKLENDİ) */}
          {activeTab === 'settings' && (
             <div className="relative z-10 animate-fade-in max-w-3xl mx-auto">
               <div className="bg-[#1E293B]/60 backdrop-blur-xl border border-slate-700/50 rounded-[2rem] p-8">
                 <h3 className="text-2xl font-bold text-white mb-6">Hesap Ayarları</h3>
                 <div className="space-y-6">
                   <div>
                     <label className="block text-sm font-medium text-slate-400 mb-2">Sitede Görünen Kullanıcı Adı</label>
                     <input type="text" value={userName} onChange={(e) => setUserName(e.target.value)} className="w-full bg-[#121824] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-[#8B5CF6] outline-none transition-colors" />
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                       <label className="block text-sm font-medium text-slate-400 mb-2">Kayıtlı E-posta</label>
                       <input type="email" defaultValue="kullanici@ornek.com" className="w-full bg-[#121824] border border-slate-700 rounded-xl px-4 py-3 text-slate-300 focus:border-[#8B5CF6] outline-none transition-colors" />
                     </div>
                     <div>
                       <label className="block text-sm font-medium text-slate-400 mb-2">Yeni Şifre</label>
                       <input type="password" placeholder="••••••••" className="w-full bg-[#121824] border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-[#8B5CF6] outline-none transition-colors" />
                     </div>
                   </div>

                   {/* YENİ: Veli İzni */}
                   <div className="pt-6 border-t border-slate-700/50">
                     <h4 className="text-lg font-bold text-white mb-4">Aile / Veli Takibi (İsteğe Bağlı)</h4>
                     <div className="bg-[#121824]/50 border border-slate-700/50 p-5 rounded-xl">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <p className="font-bold text-white">Velim Gelişimimi Görebilir</p>
                            <p className="text-xs text-slate-400 mt-1">Veliniz sadece istatistiklerinizi ve hedeflerinizi izleyebilir. Özel notlarınıza erişemez.</p>
                          </div>
                          <div onClick={() => setIsParentTrackingActive(!isParentTrackingActive)} className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${isParentTrackingActive ? 'bg-[#10B981]' : 'bg-slate-600'}`}>
                            <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${isParentTrackingActive ? 'right-1' : 'left-1'}`}></div>
                          </div>
                        </div>
                        {isParentTrackingActive && (
                          <div className="bg-[#1E293B] border border-emerald-500/30 p-4 rounded-lg flex items-center justify-between">
                            <div>
                              <p className="text-xs text-slate-400">Velinize vermeniz gereken takip kodu:</p>
                              <p className="text-xl font-mono font-bold text-emerald-400 tracking-widest mt-1">SYT-X92B</p>
                            </div>
                            <button className="bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors">Kodu Kopyala</button>
                          </div>
                        )}
                     </div>
                   </div>

                   <div className="pt-6 border-t border-slate-700/50">
                     <h4 className="text-lg font-bold text-white mb-4">Bildirim Tercihleri</h4>
                     <div className="flex items-center justify-between p-4 bg-[#121824]/50 border border-slate-700/50 rounded-xl">
                       <div><p className="font-bold text-white">Tarayıcı Bildirimleri</p><p className="text-xs text-slate-400">Çalışma süresi bittiğinde uyar.</p></div>
                       <div className="w-12 h-6 bg-[#10B981] rounded-full relative cursor-pointer"><div className="w-4 h-4 bg-white rounded-full absolute top-1 right-1"></div></div>
                     </div>
                   </div>
                   <div className="pt-4"><button className="bg-[#8B5CF6] text-white font-bold px-6 py-3 rounded-xl hover:bg-[#7c4dff] transition-colors shadow-lg shadow-[#8B5CF6]/20">Ayarları Kaydet</button></div>
                 </div>
               </div>
             </div>
          )}

          {/* 9. YÖNETİCİ (ADMIN) SEKMESİ (SADECE SANA ÖZEL) */}
          {activeTab === 'admin' && (
             <div className="relative z-10 animate-fade-in">
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                 <div className="bg-[#1E293B]/60 border border-slate-700/50 rounded-3xl p-6">
                   <p className="text-sm text-slate-400 font-bold uppercase mb-2">Toplam Kullanıcı</p>
                   <p className="text-4xl font-extrabold text-white">1,248</p>
                 </div>
                 <div className="bg-[#1E293B]/60 border border-slate-700/50 rounded-3xl p-6">
                   <p className="text-sm text-slate-400 font-bold uppercase mb-2">Aktif PRO Üye</p>
                   <p className="text-4xl font-extrabold text-[#10B981]">342</p>
                 </div>
                 <div className="bg-[#1E293B]/60 border border-slate-700/50 rounded-3xl p-6">
                   <p className="text-sm text-slate-400 font-bold uppercase mb-2">Aylık Tahmini Gelir</p>
                   <p className="text-4xl font-extrabold text-[#8B5CF6]">₺34,200</p>
                 </div>
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 {/* Kullanıcı Listesi */}
                 <div className="bg-[#1E293B]/60 border border-slate-700/50 rounded-[2rem] p-6">
                   <h3 className="text-xl font-bold text-white mb-6">Son Kayıt Olan Kullanıcılar</h3>
                   <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm text-slate-300">
                        <thead className="bg-[#121824] text-slate-400">
                          <tr>
                            <th className="px-4 py-3 rounded-tl-xl">Kullanıcı</th>
                            <th className="px-4 py-3">İletişim</th>
                            <th className="px-4 py-3">Durum</th>
                            <th className="px-4 py-3 rounded-tr-xl">İşlem</th>
                          </tr>
                        </thead>
                        <tbody>
                          {mockAdminUsers.map(user => (
                            <tr key={user.id} className="border-b border-slate-700/50 hover:bg-slate-800/30">
                              <td className="px-4 py-4">
                                <p className="font-bold text-white">{user.name}</p>
                                <p className="text-[10px] text-slate-500">Kayıt: {user.joinDate}</p>
                              </td>
                              <td className="px-4 py-4">
                                <p className="text-xs">{user.email}</p>
                                <p className="text-xs">{user.phone}</p>
                              </td>
                              <td className="px-4 py-4">
                                {user.isPro ? <span className="bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded text-xs font-bold">PRO Üye</span> : <span className="bg-slate-700 text-slate-300 px-2 py-1 rounded text-xs font-bold">Ücretsiz</span>}
                              </td>
                              <td className="px-4 py-4">
                                <button className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded-lg text-white font-bold transition-colors">Yönet</button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                   </div>
                 </div>

                 {/* Destek Biletleri */}
                 <div className="bg-[#1E293B]/60 border border-slate-700/50 rounded-[2rem] p-6">
                   <h3 className="text-xl font-bold text-white mb-6 flex justify-between">
                     Gelen Destek Talepleri <span className="bg-rose-500/20 text-rose-400 px-3 py-1 rounded-lg text-sm font-bold">2 Bekleyen</span>
                   </h3>
                   <div className="space-y-4">
                     {mockSupportTickets.map(ticket => (
                       <div key={ticket.id} className="bg-[#121824]/50 border border-slate-700/50 rounded-xl p-4">
                         <div className="flex justify-between items-start mb-2">
                           <h4 className="font-bold text-white text-sm">{ticket.subject}</h4>
                           <span className={`text-[10px] font-bold px-2 py-1 rounded ${ticket.status === 'Bekliyor' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'}`}>{ticket.status}</span>
                         </div>
                         <p className="text-xs text-slate-400 mb-3">{ticket.message}</p>
                         <div className="flex justify-between items-center border-t border-slate-700/50 pt-3">
                           <span className="text-[10px] text-slate-500">{ticket.sender} • {ticket.date}</span>
                           <button className="text-xs text-[#8B5CF6] hover:underline font-bold">Yanıtla</button>
                         </div>
                       </div>
                     ))}
                   </div>
                 </div>
               </div>
             </div>
          )}

        </div>
      </main>

      {/* --- MODALLAR VE SLIDELAR --- */}

      {/* HEDEF DÜZENLEME MODALI */}
      {isEditTargetOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div onClick={() => setIsEditTargetOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
          <div className="bg-[#1E293B] border border-slate-700 p-8 rounded-3xl w-full max-w-sm relative z-10 shadow-2xl animate-fade-in">
             <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">🎓 Hedefini Güncelle</h3>
             <form onSubmit={handleSaveTargetUni} className="space-y-4">
               <div>
                 <label className="block text-sm font-medium text-slate-400 mb-2">Hedef Üniversite / Bölüm</label>
                 <input type="text" value={tempTargetName} onChange={e => setTempTargetName(e.target.value)} required className="w-full bg-[#121824] border border-slate-600 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500" />
               </div>
               <div>
                 <label className="block text-sm font-medium text-slate-400 mb-2">Hedef Net (YÖK Atlas)</label>
                 <input type="number" step="0.25" value={tempTargetNet} onChange={e => setTempTargetNet(e.target.value)} required className="w-full bg-[#121824] border border-slate-600 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500" />
               </div>
               <div className="flex gap-3 mt-6">
                 <button type="button" onClick={() => setIsEditTargetOpen(false)} className="flex-1 py-3 rounded-xl font-bold text-slate-400 bg-slate-800 hover:text-white transition-colors">İptal</button>
                 <button type="submit" className="flex-1 py-3 rounded-xl font-bold text-white bg-blue-500 shadow-lg shadow-blue-500/30 hover:bg-blue-400 transition-colors">Kaydet</button>
               </div>
             </form>
          </div>
        </div>
      )}

      {/* SÜRE KAYDETME MODALI */}
      {isSavingSession && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div onClick={() => setIsSavingSession(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
          <div className="bg-[#1E293B] border border-slate-700 p-6 rounded-3xl w-full max-w-sm relative z-10 shadow-2xl animate-fade-in">
             <h3 className="text-xl font-bold text-white mb-2">Çalışmayı Kaydet</h3>
             <p className="text-sm text-slate-400 mb-4">Kazandığın XP'nin ve sürenin ekleneceği dersi seç.</p>
             <select value={saveSubject} onChange={(e) => setSaveSubject(e.target.value)} className="w-full bg-[#121824] border border-slate-600 rounded-xl px-4 py-3 text-white outline-none focus:border-[#8B5CF6] mb-6">
                <option value="Matematik">Matematik</option>
                <option value="Fizik">Fizik</option>
                <option value="Türkçe">Türkçe</option>
             </select>
             <div className="flex gap-3">
               <button onClick={() => setIsSavingSession(false)} className="flex-1 py-3 rounded-xl font-bold text-slate-400 bg-slate-800 hover:text-white transition-colors">İptal</button>
               <button onClick={handleSaveSessionConfirm} className="flex-1 py-3 rounded-xl font-bold text-white bg-[#10B981] shadow-lg shadow-[#10B981]/30 hover:bg-emerald-400 transition-colors">Kaydet</button>
             </div>
          </div>
        </div>
      )}

      {/* YAPAY ZEKA PROGRAM OLUŞTURUCU */}
      {isAIGeneratorOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div onClick={() => setIsAIGeneratorOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
          <div className="bg-[#1E293B] border border-[#8B5CF6]/50 p-8 rounded-[2rem] w-full max-w-md relative z-10 shadow-[0_0_30px_rgba(139,92,246,0.15)] animate-fade-in">
             <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-full bg-[#8B5CF6] flex items-center justify-center text-white text-xl shadow-lg">✨</div>
                <div><h3 className="text-xl font-bold text-white">AI Koç</h3><p className="text-xs text-[#8B5CF6] font-bold">Kişisel Programlayıcı</p></div>
             </div>
             <div className="space-y-5">
               <div><label className="block text-sm font-medium text-slate-300 mb-2">Hedeflediğin Bölüm</label><input type="text" placeholder="Örn: Tıp, Bilgisayar Müh." className="w-full bg-[#121824] border border-slate-600 rounded-xl px-4 py-3 text-white outline-none focus:border-[#8B5CF6]" /></div>
               <div><label className="block text-sm font-medium text-slate-300 mb-2">Günlük Boş Vaktin (Saat)</label><input type="number" placeholder="Örn: 5" className="w-full bg-[#121824] border border-slate-600 rounded-xl px-4 py-3 text-white outline-none focus:border-[#8B5CF6]" /></div>
               <div><label className="block text-sm font-medium text-slate-300 mb-2">En Çok Zorlandığın Ders</label><select className="w-full bg-[#121824] border border-slate-600 rounded-xl px-4 py-3 text-white outline-none focus:border-[#8B5CF6]"><option>Matematik</option><option>Fizik</option><option>Türkçe</option></select></div>
             </div>
             <div className="flex gap-3 mt-8">
               <button onClick={() => setIsAIGeneratorOpen(false)} className="flex-1 py-3.5 rounded-xl font-bold text-slate-400 bg-slate-800 hover:text-white transition-colors">Vazgeç</button>
               <button onClick={() => {alert("Yapay zeka analizini bitirdi! Zayıf noktalarına göre haftalık programına 4 yeni çalışma eklendi."); setIsAIGeneratorOpen(false);}} className="flex-[2] py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-[#8B5CF6] to-purple-600 hover:from-purple-500 hover:to-[#8B5CF6] shadow-lg shadow-[#8B5CF6]/30 transition-all">Programımı Çiz</button>
             </div>
          </div>
        </div>
      )}

      {/* YENİ DENEME EKLEME PANELİ */}
      <div className={`fixed inset-0 z-50 transition-all duration-300 ${isAddExamSlideOpen ? 'visible' : 'invisible'}`}>
        <div onClick={() => setIsAddExamSlideOpen(false)} className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${isAddExamSlideOpen ? 'opacity-100' : 'opacity-0'}`}></div>
        <div className={`absolute top-0 right-0 h-full w-full max-w-md bg-[#121824] border-l border-slate-700/50 shadow-2xl flex flex-col transform transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${isAddExamSlideOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="flex justify-between items-center p-6 border-b border-slate-700/50 bg-[#1E293B]/50">
            <h3 className="text-xl font-bold text-white flex items-center gap-2"><span className="text-[#8B5CF6]">📈</span> Yeni Deneme Ekle</h3>
            <button onClick={() => setIsAddExamSlideOpen(false)} className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-xl">X</button>
          </div>
          <div className="flex-1 overflow-y-auto p-6">
            <form id="addExamForm" onSubmit={handleAddExam} className="space-y-5">
              <div><label className="block text-sm font-medium text-slate-400 mb-2">Deneme Adı</label><input required placeholder="Örn: Özdebir TYT" value={newExamName} onChange={(e) => setNewExamName(e.target.value)} className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-[#8B5CF6]" /></div>
              
              <div className="grid grid-cols-2 gap-4">
                 <div><label className="block text-xs font-medium text-slate-400 mb-1">Matematik Neti</label><input type="number" step="0.25" placeholder="0" value={newExamMath} onChange={(e) => setNewExamMath(e.target.value)} className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-[#8B5CF6] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none" /></div>
                 <div><label className="block text-xs font-medium text-slate-400 mb-1">Çözüm Süresi (Dk)</label><input type="number" placeholder="Örn: 60" className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-[#8B5CF6] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none" /></div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div><label className="block text-xs font-medium text-slate-400 mb-1">Fizik Neti</label><input type="number" step="0.25" placeholder="0" value={newExamPhysics} onChange={(e) => setNewExamPhysics(e.target.value)} className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-[#8B5CF6] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none" /></div>
                 <div><label className="block text-xs font-medium text-slate-400 mb-1">Çözüm Süresi (Dk)</label><input type="number" placeholder="Örn: 15" className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-[#8B5CF6] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none" /></div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                 <div><label className="block text-xs font-medium text-slate-400 mb-1">Türkçe Neti</label><input type="number" step="0.25" placeholder="0" value={newExamTurkish} onChange={(e) => setNewExamTurkish(e.target.value)} className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-[#8B5CF6] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none" /></div>
                 <div><label className="block text-xs font-medium text-slate-400 mb-1">Çözüm Süresi (Dk)</label><input type="number" placeholder="Örn: 45" className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-[#8B5CF6] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none" /></div>
              </div>
            </form>
          </div>
          <div className="p-6 border-t border-slate-700/50"><button type="submit" form="addExamForm" className="w-full bg-[#8B5CF6] hover:bg-[#7c4dff] text-white py-4 rounded-xl font-bold">Kaydet</button></div>
        </div>
      </div>

      {/* --- PROFiL PANELİ --- */}
      <div className={`fixed inset-0 z-50 transition-all duration-300 ${isProfileOpen ? 'visible' : 'invisible'}`}>
        <div onClick={() => setIsProfileOpen(false)} className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${isProfileOpen ? 'opacity-100' : 'opacity-0'}`}></div>
        <div className={`absolute top-0 right-0 h-full w-full max-w-sm bg-[#121824] border-l border-slate-700/50 shadow-2xl flex flex-col transform transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${isProfileOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="flex justify-between items-center p-6 border-b border-slate-700/50 bg-[#1E293B]/50">
            <h3 className="text-lg font-bold text-white">Profil & Başarılar</h3>
            <button onClick={() => setIsProfileOpen(false)} className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-xl transition-all">Kapat</button>
          </div>
          <div className="flex-1 overflow-y-auto p-6">
            <div className="flex flex-col items-center mb-8 relative">
              <div className="relative group cursor-pointer" onClick={() => profileImageRef.current?.click()}>
                <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-[#8B5CF6] to-[#10B981] p-1 mb-3">
                  <div className="w-full h-full bg-[#1E293B] border-[4px] border-[#121824] rounded-full overflow-hidden flex items-center justify-center">
                    {profileImage ? <img src={profileImage} alt="Profil" className="w-full h-full object-cover" /> : <span className="text-3xl font-bold text-white">{getInitials(userName)}</span>}
                  </div>
                </div>
                <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center mb-3"><span className="text-white text-xs font-bold bg-black/70 px-2 py-1 rounded">Değiştir</span></div>
                <input type="file" ref={profileImageRef} onChange={handleProfileImageUpload} accept="image/*" className="hidden" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-1">{userName}</h2>
              <span className="text-sm font-medium text-slate-400 bg-slate-800 px-3 py-1 rounded-full">YKS Öğrencisi</span>
            </div>
            <div className="mb-8">
              <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2"><span className="text-yellow-500">🏆</span> Sergilenen Rozetler</h3>
              <div className="flex justify-center gap-4 bg-[#1E293B]/50 border border-slate-700/50 rounded-2xl p-4 min-h-[100px]">
                {pinnedBadges.length === 0 ? <p className="text-xs text-slate-500 self-center">Aşağıdan rozet seçerek vitrine ekle.</p> : allBadges.filter(b => pinnedBadges.includes(b.id)).map(badge => (
                    <div key={badge.id} className="flex flex-col items-center group relative cursor-pointer" onClick={() => togglePinBadge(badge.id)} title="Vitranden Çıkar">
                      <div className="w-14 h-14 rounded-full bg-slate-800 border-2 border-yellow-500/50 flex items-center justify-center text-2xl shadow-[0_0_15px_rgba(234,179,8,0.2)] mb-1">{badge.icon}</div>
                      <span className="text-[10px] font-bold text-slate-300">{badge.name}</span>
                      <div className="absolute -top-2 -right-2 bg-rose-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100">-</div>
                    </div>
                ))}
              </div>
            </div>
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-3">Tüm Koleksiyonun</h3>
            <div className="grid grid-cols-2 gap-3">
              {allBadges.map(badge => (
                <div key={badge.id} onClick={() => badge.isEarned && togglePinBadge(badge.id)} className={`relative bg-[#1E293B] border border-slate-700 rounded-xl p-3 flex flex-col items-center text-center transition-all ${badge.isEarned ? 'cursor-pointer hover:border-yellow-500/50' : 'opacity-50 grayscale cursor-not-allowed'}`}>
                  {pinnedBadges.includes(badge.id) && <div className="absolute top-2 right-2 text-yellow-500 text-xs">📌</div>}
                  <span className="text-3xl mb-2">{badge.icon}</span>
                  <span className="text-xs font-bold text-white mb-1">{badge.name}</span>
                  <span className="text-[9px] text-slate-400">{badge.isEarned ? badge.desc : 'Kilitli'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* --- DERS BİLGİSİ (INFO) --- */}
      <div className={`fixed inset-0 z-50 transition-all duration-300 ${isInfoSlideOpen ? 'visible' : 'invisible'}`}>
        <div onClick={() => setIsInfoSlideOpen(false)} className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${isInfoSlideOpen ? 'opacity-100' : 'opacity-0'}`}></div>
        <div className={`absolute top-0 right-0 h-full w-full max-w-sm bg-[#121824] border-l border-slate-700/50 shadow-2xl flex flex-col transform transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${isInfoSlideOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="flex justify-between items-center p-6 border-b border-slate-700/50">
            <h3 className="text-lg font-bold text-slate-300">Görev Detayı</h3>
            <button onClick={() => setIsInfoSlideOpen(false)} className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-xl transition-all">Kapat</button>
          </div>
          {selectedTaskForInfo && (
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div>
                <span className={`inline-block px-3 py-1 text-xs font-bold rounded-lg mb-3 ${selectedTaskForInfo.badge}`}>{selectedTaskForInfo.day} • {selectedTaskForInfo.duration} dk</span>
                <h2 className="text-2xl font-extrabold text-white mb-2">{selectedTaskForInfo.subject}</h2>
                <p className="text-lg text-[#10B981] font-medium">{selectedTaskForInfo.topic}</p>
              </div>
              <div className="bg-[#1E293B] rounded-2xl p-5 border border-slate-700/50">
                <h4 className="text-sm font-semibold text-slate-400 mb-3 uppercase tracking-wider">Notlar & Ayrıntılar</h4>
                <p className="text-slate-300 leading-relaxed whitespace-pre-wrap text-sm">{selectedTaskForInfo.details || "Not eklenmemiş."}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* --- DERS EKLEME --- */}
      <div className={`fixed inset-0 z-50 transition-all duration-300 ${isAddSlideOpen ? 'visible' : 'invisible'}`}>
        <div onClick={() => setIsAddSlideOpen(false)} className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${isAddSlideOpen ? 'opacity-100' : 'opacity-0'}`}></div>
        <div className={`absolute top-0 right-0 h-full w-full max-w-md bg-[#121824] border-l border-slate-700/50 shadow-2xl flex flex-col transform transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${isAddSlideOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="flex justify-between items-center p-6 border-b border-slate-700/50 bg-[#1E293B]/50">
            <h3 className="text-xl font-bold text-white flex items-center gap-2"><span className="text-[#10B981]">✦</span> Yeni Görev Ekle</h3>
            <button onClick={() => setIsAddSlideOpen(false)} className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-xl">X</button>
          </div>
          <div className="flex-1 overflow-y-auto p-6">
            <form id="addTaskForm" onSubmit={handleAddTask} className="space-y-5">
              <div><label className="block text-sm font-medium text-slate-400 mb-2">Gün</label><div className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-4 py-3 text-[#10B981] font-bold">{selectedDayForNewTask}</div></div>
              <div><label className="block text-sm font-medium text-slate-400 mb-2">Ders</label><input required placeholder="Matematik" value={newSubject} onChange={(e) => setNewSubject(e.target.value)} className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-[#8B5CF6]" /></div>
              <div><label className="block text-sm font-medium text-slate-400 mb-2">Konu</label><input required placeholder="Türev" value={newTopic} onChange={(e) => setNewTopic(e.target.value)} className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-[#8B5CF6]" /></div>
              <div><label className="block text-sm font-medium text-slate-400 mb-2">Süre (Dk)</label><input type="number" required placeholder="45" value={newDuration} onChange={(e) => setNewDuration(e.target.value)} className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-[#8B5CF6] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" /></div>
              <div><label className="block text-sm font-medium text-slate-400 mb-2">Notlar (İsteğe Bağlı)</label><textarea rows={3} placeholder="Detaylar..." value={newDetails} onChange={(e) => setNewDetails(e.target.value)} className="w-full bg-[#1E293B] border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-[#8B5CF6] resize-none" /></div>
            </form>
          </div>
          <div className="p-6 border-t border-slate-700/50"><button type="submit" form="addTaskForm" className="w-full bg-[#8B5CF6] hover:bg-[#7c4dff] text-white py-4 rounded-xl font-bold shadow-lg shadow-[#8B5CF6]/25">Görevi Oluştur</button></div>
        </div>
      </div>

    </div>
  );
}