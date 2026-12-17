import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Calendar, Clock, Users, User, CheckCircle, XCircle, AlertCircle,
  MessageSquare, Paperclip, Mic, Square, Send, Award, Gift,
  LogOut, Plus, Trash2, ShieldCheck, BookOpen, Sparkles, Phone,
  Mail, FileText, Image as ImageIcon, Volume2, ChevronRight, Lock,
  Instagram, ArrowRight, CheckCircle2, GraduationCap, Target,
  CalendarClock, UserPlus, ExternalLink, CreditCard, Receipt, FileCheck,
  ScrollText, Copy, Check, Ban, RefreshCw, Upload, FolderOpen, Search,
  Download, UserCheck, UserX
} from 'lucide-react';
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, doc, setDoc, onSnapshot } from 'firebase/firestore';

// ============================================================================
// CONFIGURAÇÃO DO FIREBASE (CHAVES DO PROJETO CONECTADAS)
// ============================================================================
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCBDRfpKpCABtw12HoqCTda5QyqFpVi8sY",
  authDomain: "istefany-lima-tutor.firebaseapp.com",
  projectId: "istefany-lima-tutor",
  storageBucket: "istefany-lima-tutor.firebasestorage.app",
  messagingSenderId: "917155285176",
  appId: "1:917155285176:web:ddc7efced062e10a414c4d"
};

const isFirebaseConfigured = FIREBASE_CONFIG.apiKey !== "COLE_SUA_API_KEY_AQUI";
let db = null;
if (isFirebaseConfigured) {
  try {
    const app = getApps().length === 0 ? initializeApp(FIREBASE_CONFIG) : getApps()[0];
    db = getFirestore(app);
  } catch (err) {
    console.error('Erro ao inicializar Firebase:', err);
    db = null;
  }
}

// --- PALETA EDITORIAL ---
// Azul Marinho Profundo: #162A45
// Bordô / Vinho:         #5E1B28
// Marrom Café Escuro:    #2B1D16
// Creme Alabastro:       #F8F5F1

const ADMIN_PHONE = '75983364557';
const ADMIN_PIN = '2026';

const INITIAL_USERS = [
  {
    id: 'admin-istefany',
    role: 'admin',
    name: 'Istefany Lima',
    phone: ADMIN_PHONE,
    pin: ADMIN_PIN,
    email: 'limaistefany2@gmail.com',
    birthDate: '1998-05-14',
    modality: 'admin',
    groupMembers: [],
    credits: 999,
    bonusCredits: 0,
    cycleStart: '2026-01-01',
    cycleEnd: '2035-12-31',
    policyAcceptedAt: '2026-01-01T08:00:00Z'
  }
];

const INITIAL_SLOTS = [];
const INITIAL_BOOKINGS = [];
const INITIAL_INVOICES = [];
const INITIAL_MESSAGES = [];
const INITIAL_LIBRARY = [];

const POLICIES_LIST = [
  {
    title: '1. Antecedência de Agendamento e Contingência',
    text: 'Os alunos podem solicitar horários disponíveis com no mínimo 24 horas de antecedência. Toda solicitação entra em status de Contingência e reserva o crédito correspondente até a confirmação final da professora. Agendamentos para o mesmo dia são realizados exclusivamente pela professora.'
  },
  {
    title: '2. Validade dos Créditos (Ciclo Data a Data)',
    text: 'Cada mensalidade libera créditos válidos estritamente por 30 dias corridos, contados data a data entre um vencimento e outro (ex.: de 10/01 a 10/02). Créditos não utilizados dentro do ciclo vigente expiram automaticamente na virada do período.'
  },
  {
    title: '3. Plano Mensal Individual e Reposição Gratuita',
    text: 'O Plano Mensal Individual (R$ 185,00) concede 4 créditos regulares + 1 crédito bônus de reposição gratuita por ciclo. Em caso de falta ou imprevisto avisado, a professora poderá liberar a reposição dentro do mesmo ciclo de 30 dias.'
  },
  {
    title: '4. Regras para Aulas em Grupo (Sem Reposição Individual)',
    text: 'Quando um integrante solicita um horário, a aula aparece para todos os membros do grupo confirmarem participação. Caso um ou mais integrantes marquem "Não vou participar" ou faltem, a aula acontece normalmente com os demais e o crédito do ciclo é consumido para todos. Aulas em grupo não possuem reposição individual gratuita; caso o aluno ausente deseje repor o conteúdo separadamente, deverá contratar uma Aula Avulsa Individual (R$ 50,00).'
  },
  {
    title: '5. Mensalidades e Bloqueio Automático',
    text: 'O pagamento deve ser realizado até a data de vencimento via boleto ou Pix. Caso o vencimento ultrapasse o prazo sem baixa confirmada ou o saldo de créditos chegue a zero, o sistema bloqueia automaticamente novos agendamentos até a regularização.'
  }
];

// --- UTILITÁRIOS ---
const cleanPhone = (p) => String(p || '').replace(/\D/g, '');

const formatPhone = (p) => {
  const digits = cleanPhone(p);
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  return p;
};

const formatDateBR = (dateStr) => {
  if (!dateStr) return '--/--/----';
  const parts = dateStr.split('T')[0].split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
};

const getAmericanGrade = (score) => {
  const n = Number(score);
  if (isNaN(n)) return { letter: '-', label: 'Sem nota', color: 'bg-stone-100 text-stone-700' };
  if (n >= 9.7) return { letter: 'A+', label: 'Exceptional', color: 'bg-emerald-100 text-emerald-900 border-emerald-300' };
  if (n >= 9.3) return { letter: 'A', label: 'Excellent', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
  if (n >= 9.0) return { letter: 'A-', label: 'Great Work', color: 'bg-teal-100 text-teal-900 border-teal-200' };
  if (n >= 8.7) return { letter: 'B+', label: 'Very Good', color: 'bg-sky-100 text-sky-900 border-sky-200' };
  if (n >= 8.3) return { letter: 'B', label: 'Good', color: 'bg-sky-100 text-sky-800 border-sky-200' };
  if (n >= 8.0) return { letter: 'B-', label: 'Above Average', color: 'bg-indigo-100 text-indigo-900 border-indigo-200' };
  if (n >= 7.0) return { letter: 'C', label: 'Satisfactory', color: 'bg-amber-100 text-amber-900 border-amber-200' };
  if (n >= 6.0) return { letter: 'D', label: 'Needs Practice', color: 'bg-orange-100 text-orange-900 border-orange-200' };
  return { letter: 'F', label: 'Review Required', color: 'bg-rose-100 text-rose-900 border-rose-200' };
};

const isMoreThan24HoursAway = (dateStr, timeStr) => {
  const target = new Date(`${dateStr}T${timeStr}:00`);
  const diffMs = target.getTime() - Date.now();
  return diffMs >= 24 * 60 * 60 * 1000;
};

const addOneMonth = (dateStr) => {
  const d = new Date(`${dateStr}T12:00:00`);
  d.setMonth(d.getMonth() + 1);
  return d.toISOString().slice(0, 10);
};

const getFutureDate = (daysAhead = 1) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
};

const copyToClipboard = (text) => {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  try {
    document.execCommand('copy');
  } catch (err) {
    console.error('Erro ao copiar texto:', err);
  }
  document.body.removeChild(textarea);
};

export default function App() {
  const loadState = (key, fallback) => {
    try {
      const saved = localStorage.getItem(`istefany_prod_${key}`);
      return saved ? JSON.parse(saved) : fallback;
    } catch {
      return fallback;
    }
  };

  const [users, setUsers] = useState(() => loadState('users', INITIAL_USERS));
  const [slots, setSlots] = useState(() => loadState('slots', INITIAL_SLOTS));
  const [bookings, setBookings] = useState(() => loadState('bookings', INITIAL_BOOKINGS));
  const [invoices, setInvoices] = useState(() => loadState('invoices', INITIAL_INVOICES));
  const [messages, setMessages] = useState(() => loadState('messages', INITIAL_MESSAGES));
  const [library, setLibrary] = useState(() => loadState('library', INITIAL_LIBRARY));

  const syncToCloud = async (collectionKey, data) => {
    localStorage.setItem(`istefany_prod_${collectionKey}`, JSON.stringify(data));
    if (db) {
      try {
        await setDoc(doc(db, 'istefany_tutor_app', collectionKey), { items: data });
      } catch (err) {
        console.error('Erro ao sincronizar com nuvem:', err);
      }
    }
  };

  useEffect(() => {
    if (!db) return;
    const keys = [
      ['users', setUsers],
      ['slots', setSlots],
      ['bookings', setBookings],
      ['invoices', setInvoices],
      ['messages', setMessages],
      ['library', setLibrary]
    ];
    const unsubs = keys.map(([key, setter]) =>
      onSnapshot(
        doc(db, 'istefany_tutor_app', key),
        (snap) => {
          if (snap.exists() && Array.isArray(snap.data().items)) {
            setter(snap.data().items);
            localStorage.setItem(`istefany_prod_${key}`, JSON.stringify(snap.data().items));
          }
        },
        (error) => {
          console.error(`Erro no listener Firestore (${key}):`, error);
        }
      )
    );
    return () => unsubs.forEach((u) => u());
  }, []);

  useEffect(() => { syncToCloud('users', users); }, [users]);
  useEffect(() => { syncToCloud('slots', slots); }, [slots]);
  useEffect(() => { syncToCloud('bookings', bookings); }, [bookings]);
  useEffect(() => { syncToCloud('invoices', invoices); }, [invoices]);
  useEffect(() => { syncToCloud('messages', messages); }, [messages]);
  useEffect(() => { syncToCloud('library', library); }, [library]);

  // Navegação principal: 'landing' | 'auth' | 'portal'
  const [viewMode, setViewMode] = useState('landing');
  const [currentUserId, setCurrentUserId] = useState(null);
  const [activeTab, setActiveTab] = useState('agenda');
  const [toast, setToast] = useState(null);

  // Estados da Landing Page
  const [groupCount, setGroupCount] = useState(3);
  const [promoModalOpen, setPromoModalOpen] = useState(false);
  const [promoAgreed, setPromoAgreed] = useState(false);

  // Estados de Login / Cadastro
  const [authMode, setAuthMode] = useState('login');
  const [loginPhone, setLoginPhone] = useState('');
  const [loginPin, setLoginPin] = useState('');
  const [regForm, setRegForm] = useState({
    name: '',
    birthDate: '',
    email: '',
    phone: '',
    pin: '',
    modality: 'mensal_individual',
    groupMembers: [
      { name: '', phone: '' },
      { name: '', phone: '' },
      { name: '', phone: '' }
    ]
  });

  // Estados da Agenda (Admin)
  const [newSlotDate, setNewSlotDate] = useState(getFutureDate(1));
  const [newSlotTime, setNewSlotTime] = useState('15:00');
  const [newSlotDuration, setNewSlotDuration] = useState(60);
  const [adminDirectStudentPhone, setAdminDirectStudentPhone] = useState('');

  // Estados de Edição de Nome (Perfil)
  const [isEditingName, setIsEditingName] = useState(false);
  const [editNameValue, setEditNameValue] = useState('');

  // Estados do Financeiro (Admin)
  const [newInvoice, setNewInvoice] = useState({
    studentId: '',
    planType: 'mensal_individual',
    amount: '185.00',
    dueDate: new Date().toISOString().slice(0, 10),
    pixCode: '00020126360014BR.GOV.BCB.PIX0114759833645575204000053039865802BR',
    boletoName: ''
  });
  const [copiedPixId, setCopiedPixId] = useState(null);

  // Estados do Direct Message
  const [selectedThreadPhone, setSelectedThreadPhone] = useState('');
  const [msgText, setMsgText] = useState('');
  const [msgAttachment, setMsgAttachment] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [gradingMsgId, setGradingMsgId] = useState(null);
  const [gradeValue, setGradeValue] = useState('9.0');
  const [gradeFeedback, setGradeFeedback] = useState('');

  // Estados da Biblioteca
  const [libFilter, setLibFilter] = useState('all');
  const [libSearch, setLibSearch] = useState('');
  const [newLibItem, setNewLibItem] = useState({
    title: '',
    description: '',
    fileName: '',
    fileType: 'pdf',
    targetType: 'all',
    targetPhone: ''
  });

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) || null,
    [users, currentUserId]
  );

  const studentStatusInfo = useMemo(() => {
    if (!currentUser || currentUser.role === 'admin') {
      return { blocked: false, reason: '', totalCredits: 999 };
    }
    const today = new Date().toISOString().slice(0, 10);
    const overdueInvoice = invoices.find(
      (inv) => inv.studentId === currentUser.id && inv.status !== 'paid' && inv.dueDate < today
    );
    const cycleExpired = currentUser.cycleEnd && currentUser.cycleEnd < today;
    const totalCredits = (currentUser.credits || 0) + (currentUser.bonusCredits || 0);

    if (!currentUser.policyAcceptedAt) {
      return {
        blocked: true,
        reason: 'Você precisa ler e aceitar as Políticas & Regras das aulas antes de agendar.',
        totalCredits
      };
    }
    if (overdueInvoice) {
      return {
        blocked: true,
        reason: `Mensalidade vencida em ${formatDateBR(overdueInvoice.dueDate)} aguardando pagamento/confirmação.`,
        totalCredits
      };
    }
    if (cycleExpired || totalCredits <= 0) {
      return {
        blocked: true,
        reason: 'Seus créditos deste ciclo terminaram ou o período de 30 dias encerrou. Regularize na aba Mensalidades.',
        totalCredits: 0
      };
    }
    return { blocked: false, reason: '', totalCredits };
  }, [currentUser, invoices]);

  // --- AÇÕES DE AUTENTICAÇÃO ---
  const handleLogin = (e) => {
    e.preventDefault();
    const cleaned = cleanPhone(loginPhone);
    const found = users.find((u) => cleanPhone(u.phone) === cleaned && u.pin === loginPin);
    if (!found) {
      showToast('Número de celular ou PIN incorreto.', 'error');
      return;
    }
    setCurrentUserId(found.id);
    if (found.role === 'student') {
      setSelectedThreadPhone(cleanPhone(found.phone));
    }
    setActiveTab('agenda');
    setViewMode('portal');
    showToast(`Bem-vindo(a), ${found.name}!`);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    const cleaned = cleanPhone(regForm.phone);
    if (!regForm.name || !cleaned || !regForm.pin || !regForm.birthDate) {
      showToast('Preencha todos os campos obrigatórios.', 'error');
      return;
    }
    if (users.some((u) => cleanPhone(u.phone) === cleaned)) {
      showToast('Este número de celular já possui cadastro.', 'error');
      return;
    }

    const validGroup =
      regForm.modality === 'mensal_grupo'
        ? [
            { name: regForm.name.trim(), phone: cleaned },
            ...regForm.groupMembers
              .filter((m) => m.name.trim() && cleanPhone(m.phone))
              .map((m) => ({ name: m.name.trim(), phone: cleanPhone(m.phone) }))
          ].slice(0, 4)
        : [];

    const today = new Date().toISOString().slice(0, 10);
    const newUser = {
      id: `user-${Date.now()}`,
      role: 'student',
      name: regForm.name.trim(),
      birthDate: regForm.birthDate,
      email: regForm.email.trim(),
      phone: cleaned,
      pin: regForm.pin,
      modality: regForm.modality,
      groupMembers: validGroup,
      credits: 0,
      bonusCredits: 0,
      cycleStart: today,
      cycleEnd: addOneMonth(today),
      policyAcceptedAt: null
    };

    setUsers((prev) => [...prev, newUser]);
    setCurrentUserId(newUser.id);
    setSelectedThreadPhone(cleaned);
    setActiveTab('policies');
    setViewMode('portal');
    showToast('Cadastro realizado! Leia e aceite as políticas para liberar sua agenda.');
  };

  // --- AÇÕES DE PERFIL (EDITAR NOME) & EXCLUSÃO DE COBRANÇA ---
  const handleUpdateUserName = (e) => {
    e.preventDefault();
    const trimmed = editNameValue.trim();
    if (!trimmed) {
      showToast('Digite um nome válido.', 'error');
      return;
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, name: trimmed } : u))
    );
    setBookings((prev) =>
      prev.map((b) =>
        b.studentId === currentUser.id ? { ...b, studentName: trimmed } : b
      )
    );
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.studentId === currentUser.id ? { ...inv, studentName: trimmed } : inv
      )
    );
    setIsEditingName(false);
    showToast('Seu nome foi atualizado com sucesso!');
  };

  const handleDeleteInvoice = (invId) => {
    setInvoices((prev) => prev.filter((i) => i.id !== invId));
    showToast('Cobrança removida.');
  };

  // --- AÇÕES DE AGENDA & GRUPO SINCRONIZADO ---
  const consumeCreditsForBooking = (booking) => {
    if (booking.isGroup && booking.groupResponses?.length) {
      const memberPhones = booking.groupResponses.map((m) => cleanPhone(m.phone));
      setUsers((prev) =>
        prev.map((u) => {
          if (!memberPhones.includes(cleanPhone(u.phone))) return u;
          if (u.credits > 0) return { ...u, credits: u.credits - 1 };
          if (u.bonusCredits > 0) return { ...u, bonusCredits: u.bonusCredits - 1 };
          return u;
        })
      );
    } else {
      setUsers((prev) =>
        prev.map((u) => {
          if (cleanPhone(u.phone) !== cleanPhone(booking.studentPhone)) return u;
          if (u.credits > 0) return { ...u, credits: u.credits - 1 };
          if (u.bonusCredits > 0) return { ...u, bonusCredits: u.bonusCredits - 1 };
          return u;
        })
      );
    }
  };

  const refundCreditsForBooking = (booking) => {
    if (booking.isGroup && booking.groupResponses?.length) {
      const memberPhones = booking.groupResponses.map((m) => cleanPhone(m.phone));
      setUsers((prev) =>
        prev.map((u) =>
          memberPhones.includes(cleanPhone(u.phone)) ? { ...u, credits: (u.credits || 0) + 1 } : u
        )
      );
    } else {
      setUsers((prev) =>
        prev.map((u) =>
          cleanPhone(u.phone) === cleanPhone(booking.studentPhone)
            ? { ...u, credits: (u.credits || 0) + 1 }
            : u
        )
      );
    }
  };

  const handleCreateSlot = (e) => {
    e.preventDefault();
    if (!newSlotDate || !newSlotTime) return;
    const slotId = `slot-${Date.now()}`;
    const isDirect = Boolean(adminDirectStudentPhone);

    const newSlot = {
      id: slotId,
      date: newSlotDate,
      time: newSlotTime,
      duration: Number(newSlotDuration),
      status: isDirect ? 'confirmed' : 'available'
    };
    setSlots((prev) => [...prev, newSlot]);

    if (isDirect) {
      const targetStudent = users.find((u) => cleanPhone(u.phone) === cleanPhone(adminDirectStudentPhone));
      if (targetStudent) {
        const isGroup = targetStudent.modality === 'mensal_grupo' && targetStudent.groupMembers?.length > 1;
        const groupResponses = isGroup
          ? targetStudent.groupMembers.map((m) => ({
              phone: cleanPhone(m.phone),
              name: m.name,
              response: 'confirmed'
            }))
          : [];

        const newBooking = {
          id: `book-${Date.now()}`,
          slotId,
          date: newSlotDate,
          time: newSlotTime,
          duration: Number(newSlotDuration),
          studentId: targetStudent.id,
          studentName: targetStudent.name,
          studentPhone: cleanPhone(targetStudent.phone),
          isGroup,
          groupResponses,
          status: 'confirmed',
          attendance: 'scheduled',
          createdAt: new Date().toISOString()
        };
        setBookings((prev) => [...prev, newBooking]);
        consumeCreditsForBooking(newBooking);
        showToast(`Aula agendada e trancada diretamente para ${targetStudent.name}!`);
      }
      setAdminDirectStudentPhone('');
    } else {
      showToast('Horário liberado na agenda!');
    }
  };

  const handleDeleteSlot = (slotId) => {
    setSlots((prev) => prev.filter((s) => s.id !== slotId));
    setBookings((prev) => prev.filter((b) => b.slotId !== slotId));
    showToast('Horário removido da agenda.');
  };

  const handleRequestSlot = (slot) => {
    if (!currentUser) return;
    if (studentStatusInfo.blocked) {
      showToast(studentStatusInfo.reason, 'error');
      return;
    }
    if (!isMoreThan24HoursAway(slot.date, slot.time)) {
      showToast('Agendamentos pelo aluno exigem no mínimo 24h de antecedência.', 'error');
      return;
    }

    const isGroup = currentUser.modality === 'mensal_grupo' && currentUser.groupMembers?.length > 1;
    const groupResponses = isGroup
      ? currentUser.groupMembers.map((m) => ({
          phone: cleanPhone(m.phone),
          name: m.name,
          response: cleanPhone(m.phone) === cleanPhone(currentUser.phone) ? 'confirmed' : 'pending'
        }))
      : [];

    const newBooking = {
      id: `book-${Date.now()}`,
      slotId: slot.id,
      date: slot.date,
      time: slot.time,
      duration: slot.duration,
      studentId: currentUser.id,
      studentName: currentUser.name,
      studentPhone: cleanPhone(currentUser.phone),
      isGroup,
      groupResponses,
      status: 'pending',
      attendance: 'scheduled',
      createdAt: new Date().toISOString()
    };

    setSlots((prev) => prev.map((s) => (s.id === slot.id ? { ...s, status: 'pending' } : s)));
    setBookings((prev) => [...prev, newBooking]);
    consumeCreditsForBooking(newBooking);

    showToast(
      isGroup
        ? 'Solicitação enviada! Todos os integrantes do grupo já podem confirmar participação no painel.'
        : 'Horário reservado em contingência! Aguarde a confirmação da professora.'
    );
  };

  const handleGroupMemberResponse = (bookingId, responseValue) => {
    if (!currentUser) return;
    const myPhone = cleanPhone(currentUser.phone);
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id !== bookingId) return b;
        return {
          ...b,
          groupResponses: b.groupResponses.map((gr) =>
            cleanPhone(gr.phone) === myPhone ? { ...gr, response: responseValue } : gr
          )
        };
      })
    );
    showToast(
      responseValue === 'confirmed'
        ? 'Sua participação na aula em grupo foi confirmada!'
        : 'Ausência registrada. Lembre-se: aulas em grupo não possuem reposição individual.'
    );
  };

  const handleAdminConfirmBooking = (booking) => {
    setBookings((prev) => prev.map((b) => (b.id === booking.id ? { ...b, status: 'confirmed' } : b)));
    setSlots((prev) => prev.map((s) => (s.id === booking.slotId ? { ...s, status: 'confirmed' } : s)));
    showToast('Aula confirmada e trancada na agenda!');
  };

  const handleAdminRejectBooking = (booking) => {
    refundCreditsForBooking(booking);
    setBookings((prev) => prev.filter((b) => b.id !== booking.id));
    setSlots((prev) => prev.map((s) => (s.id === booking.slotId ? { ...s, status: 'available' } : s)));
    showToast('Solicitação recusada. Horário liberado e créditos devolvidos.');
  };

  const handleAttendanceAction = (booking, actionType) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === booking.id ? { ...b, attendance: actionType } : b))
    );
    if (actionType === 'absent_free_reschedule') {
      setUsers((prev) =>
        prev.map((u) =>
          cleanPhone(u.phone) === cleanPhone(booking.studentPhone)
            ? { ...u, bonusCredits: (u.bonusCredits || 0) + 1 }
            : u
        )
      );
      showToast('Falta registrada com 1 crédito de reposição gratuita devolvido ao aluno.');
    } else if (actionType === 'absent_no_reschedule') {
      showToast('Falta registrada sem reposição (crédito consumido).');
    } else {
      showToast('Aula concluída e marcada como realizada!');
    }
  };

  // --- AÇÕES DE MENSALIDADES & CRÉDITOS ---
  const handleCreateInvoice = (e) => {
    e.preventDefault();
    const student = users.find((u) => u.id === newInvoice.studentId);
    if (!student) {
      showToast('Selecione um aluno.', 'error');
      return;
    }
    const cycleStart = newInvoice.dueDate;
    const cycleEnd = addOneMonth(cycleStart);

    const inv = {
      id: `inv-${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      planType: newInvoice.planType,
      amount: Number(newInvoice.amount),
      dueDate: newInvoice.dueDate,
      cycleStart,
      cycleEnd,
      status: 'pending',
      pixCode: newInvoice.pixCode,
      boletoName: newInvoice.boletoName || `boleto_${student.name.toLowerCase().replace(/\s+/g, '_')}.pdf`,
      receiptSubmitted: false
    };

    setInvoices((prev) => [inv, ...prev]);
    showToast(`Cobrança lançada para ${student.name} (Ciclo ${formatDateBR(cycleStart)} a ${formatDateBR(cycleEnd)}).`);
  };

  const handleConfirmInvoicePaid = (inv) => {
    setInvoices((prev) => prev.map((i) => (i.id === inv.id ? { ...i, status: 'paid' } : i)));

    let creditsToAdd = 1;
    let bonusToAdd = 0;
    if (inv.planType === 'mensal_individual') {
      creditsToAdd = 4;
      bonusToAdd = 1;
    } else if (inv.planType === 'mensal_grupo') {
      creditsToAdd = 4;
      bonusToAdd = 0;
    }

    setUsers((prev) =>
      prev.map((u) =>
        u.id === inv.studentId
          ? {
              ...u,
              credits: creditsToAdd,
              bonusCredits: bonusToAdd,
              cycleStart: inv.cycleStart,
              cycleEnd: inv.cycleEnd
            }
          : u
      )
    );
    showToast(
      `Pagamento confirmado! ${creditsToAdd} crédito(s)${bonusToAdd ? ' + 1 reposição' : ''} liberados até ${formatDateBR(inv.cycleEnd)}.`
    );
  };

  const handleStudentSendReceipt = (invId) => {
    setInvoices((prev) => prev.map((i) => (i.id === invId ? { ...i, receiptSubmitted: true } : i)));
    showToast('Aviso de pagamento enviado para a professora confirmar!');
  };

  // --- AÇÕES DE POLÍTICAS ---
  const handleAcceptPolicies = () => {
    if (!currentUser) return;
    const now = new Date().toISOString();
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, policyAcceptedAt: now } : u))
    );
    showToast('Políticas e diretrizes confirmadas! Sua agenda está liberada.');
  };

  // --- AÇÕES DE DIRECT MESSAGE & BIBLIOTECA ---
  const handleFileAttach = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase();
    let type = 'pdf';
    if (['doc', 'docx'].includes(ext)) type = 'word';
    else if (['png', 'jpg', 'jpeg', 'webp'].includes(ext)) type = 'image';
    else if (['mp3', 'wav', 'ogg', 'm4a'].includes(ext)) type = 'audio';

    setMsgAttachment({
      name: file.name,
      type,
      url: URL.createObjectURL(file)
    });
  };

  const handleToggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      setMsgAttachment({
        name: `Audio_Pronuncia_${new Date().toLocaleTimeString('pt-BR').replace(/:/g, '-')}.mp3`,
        type: 'audio',
        url: '#'
      });
      showToast('Áudio gravado e anexado!');
    } else {
      setIsRecording(true);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!msgText.trim() && !msgAttachment) return;

    const targetPhone =
      currentUser.role === 'admin' ? selectedThreadPhone : cleanPhone(currentUser.phone);

    const newMsg = {
      id: `msg-${Date.now()}`,
      threadPhone: targetPhone,
      senderRole: currentUser.role,
      senderName: currentUser.name,
      text: msgText.trim(),
      attachment: msgAttachment,
      grade: null,
      feedback: '',
      createdAt: new Date().toISOString()
    };

    setMessages((prev) => [...prev, newMsg]);

    if (currentUser.role === 'admin' && msgAttachment) {
      const targetStudent = users.find((u) => cleanPhone(u.phone) === targetPhone);
      setLibrary((prev) => [
        {
          id: `lib-${Date.now()}`,
          title: msgAttachment.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' '),
          description: msgText.trim() || 'Material enviado via Direct Message.',
          fileName: msgAttachment.name,
          fileType: msgAttachment.type,
          targetType: 'individual',
          targetPhone,
          targetLabel: targetStudent ? targetStudent.name : formatPhone(targetPhone),
          uploadedAt: new Date().toISOString().slice(0, 10)
        },
        ...prev
      ]);
    }

    setMsgText('');
    setMsgAttachment(null);
  };

  const handleSaveGrade = (msgId) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId ? { ...m, grade: Number(gradeValue), feedback: gradeFeedback } : m
      )
    );
    setGradingMsgId(null);
    setGradeFeedback('');
    showToast('Nota e feedback salvos na escala americana!');
  };

  const handleAddLibraryMaterial = (e) => {
    e.preventDefault();
    if (!newLibItem.title || !newLibItem.fileName) {
      showToast('Informe o título e selecione o arquivo.', 'error');
      return;
    }
    const targetStudent = users.find((u) => cleanPhone(u.phone) === cleanPhone(newLibItem.targetPhone));
    let targetLabel = 'Todos os Alunos';
    if (newLibItem.targetType === 'individual' && targetStudent) {
      targetLabel = targetStudent.name;
    } else if (newLibItem.targetType === 'group' && targetStudent) {
      targetLabel = `Grupo de ${targetStudent.name}`;
    }

    setLibrary((prev) => [
      {
        id: `lib-${Date.now()}`,
        title: newLibItem.title,
        description: newLibItem.description,
        fileName: newLibItem.fileName,
        fileType: newLibItem.fileType,
        targetType: newLibItem.targetType,
        targetPhone: cleanPhone(newLibItem.targetPhone),
        targetLabel,
        uploadedAt: new Date().toISOString().slice(0, 10)
      },
      ...prev
    ]);

    setNewLibItem({
      title: '',
      description: '',
      fileName: '',
      fileType: 'pdf',
      targetType: 'all',
      targetPhone: ''
    });
    showToast('Material adicionado à Biblioteca!');
  };

  // --- DADOS FILTRADOS PARA EXIBIÇÃO ---
  const studentsList = useMemo(() => users.filter((u) => u.role === 'student'), [users]);

  const financialSummary = useMemo(() => {
    const totalPaid = invoices
      .filter((inv) => inv.status === 'paid')
      .reduce((sum, inv) => sum + Number(inv.amount || 0), 0);
    const totalPending = invoices
      .filter((inv) => inv.status !== 'paid')
      .reduce((sum, inv) => sum + Number(inv.amount || 0), 0);
    const paidCount = invoices.filter((inv) => inv.status === 'paid').length;
    return { totalPaid, totalPending, paidCount };
  }, [invoices]);

  const myBookings = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'admin') return bookings;
    const myPhone = cleanPhone(currentUser.phone);
    return bookings.filter(
      (b) =>
        cleanPhone(b.studentPhone) === myPhone ||
        (b.isGroup && b.groupResponses?.some((gr) => cleanPhone(gr.phone) === myPhone))
    );
  }, [bookings, currentUser]);

  const upcomingBirthdays = useMemo(() => {
    const today = new Date();
    const currentMonth = today.getMonth() + 1;
    const currentDay = today.getDate();
    return studentsList
      .filter((s) => s.birthDate)
      .map((s) => {
        const [, m, d] = s.birthDate.split('-').map(Number);
        const isToday = m === currentMonth && d === currentDay;
        const isThisMonth = m === currentMonth;
        return { ...s, birthMonth: m, birthDay: d, isToday, isThisMonth };
      })
      .sort((a, b) => (a.isToday === b.isToday ? a.birthDay - b.birthDay : a.isToday ? -1 : 1));
  }, [studentsList]);

  const visibleLibrary = useMemo(() => {
    return library.filter((item) => {
      const matchesType = libFilter === 'all' || item.fileType === libFilter;
      const matchesSearch =
        !libSearch.trim() ||
        item.title.toLowerCase().includes(libSearch.toLowerCase()) ||
        item.fileName.toLowerCase().includes(libSearch.toLowerCase());

      if (!matchesType || !matchesSearch) return false;
      if (!currentUser || currentUser.role === 'admin') return true;

      const myPhone = cleanPhone(currentUser.phone);
      const myGroupPhones = (currentUser.groupMembers || []).map((m) => cleanPhone(m.phone));

      if (item.targetType === 'all') return true;
      if (item.targetType === 'individual' && cleanPhone(item.targetPhone) === myPhone) return true;
      if (item.targetType === 'group' && myGroupPhones.includes(cleanPhone(item.targetPhone))) return true;
      return false;
    });
  }, [library, libFilter, libSearch, currentUser]);

  const groupTotalAmount = 185 + (groupCount - 1) * 115;
  const groupSplitAmount = (groupTotalAmount / groupCount).toFixed(2).replace('.', ',');

  // ============================================================================
  // 1. PÁGINA DE FRENTE INSTITUCIONAL (LANDING PAGE)
  // ============================================================================
  if (viewMode === 'landing') {
    return (
      <div className="min-h-screen bg-[#F8F5F1] text-[#2B1D16] font-sans selection:bg-[#5E1B28] selection:text-white">
        <header className="sticky top-0 z-40 bg-[#F8F5F1]/95 backdrop-blur border-b border-[#2B1D16]/10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#162A45] text-[#F8F5F1] flex items-center justify-center font-serif font-bold text-lg shadow-sm">
                IL
              </div>
              <div>
                <h1 className="font-serif text-lg sm:text-xl font-bold tracking-tight text-[#162A45]">
                  Istefany Lima
                </h1>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#5E1B28] font-semibold">
                  English Tutor
                </p>
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#2B1D16]/80">
              <a href="#metodologia" className="hover:text-[#5E1B28] transition">Metodologia</a>
              <a href="#valores" className="hover:text-[#5E1B28] transition">Modalidades & Valores</a>
              <a href="#contato" className="hover:text-[#5E1B28] transition">Contato</a>
            </nav>

            <button
              onClick={() => setViewMode(currentUser ? 'portal' : 'auth')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#162A45] hover:bg-[#5E1B28] text-[#F8F5F1] text-sm font-semibold transition shadow-sm"
            >
              <Lock className="w-4 h-4" />
              {currentUser ? 'Abrir Meu Painel' : 'Já sou aluno / Entrar'}
            </button>
          </div>
        </header>

        <section className="relative overflow-hidden py-14 sm:py-20 border-b border-[#2B1D16]/10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#5E1B28]/10 text-[#5E1B28] text-xs font-bold uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5" /> Aulas de Inglês Online Personalizadas
              </span>
              <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-[#162A45] leading-[1.12]">
                Inglês adaptado ao seu ritmo, seu objetivo e seu jeito de aprender.
              </h2>
              <p className="text-base sm:text-lg text-[#2B1D16]/80 leading-relaxed max-w-2xl">
                Aulas particulares online com foco em acompanhamento individual, resolução guiada de atividades e um portal exclusivo para gerenciar seus horários, materiais e evolução.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#valores"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#5E1B28] hover:bg-[#47131D] text-white font-semibold text-sm transition shadow-md"
                >
                  Conhecer Planos e Valores <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="https://wa.me/5575983364557?text=Ol%C3%A1%20Istefany!%20Gostaria%20de%20saber%20mais%20sobre%20as%20aulas%20de%20ingl%C3%AAs."
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#162A45]/30 hover:border-[#162A45] text-[#162A45] font-semibold text-sm transition bg-white/70"
                >
                  <Phone className="w-4 h-4" /> Falar no WhatsApp
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-[#162A45]">
                <img
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80"
                  alt="Aula de inglês online"
                  className="w-full h-[380px] object-cover opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#162A45] via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 bg-[#F8F5F1]/95 backdrop-blur p-4 rounded-2xl shadow-lg border border-[#2B1D16]/10">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#5E1B28]">
                        Portal Exclusivo do Aluno
                      </p>
                      <p className="text-sm font-semibold text-[#162A45]">
                        Agenda, Biblioteca de PDFs, Áudios e Notas
                      </p>
                    </div>
                    <GraduationCap className="w-8 h-8 text-[#162A45]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="metodologia" className="py-16 sm:py-24 bg-white border-b border-[#2B1D16]/10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#5E1B28]">
                Como Funcionam as Aulas
              </p>
              <h3 className="font-serif text-3xl sm:text-4xl font-bold text-[#162A45]">
                Metodologia sob medida para cada aluno
              </h3>
              <p className="text-sm sm:text-base text-[#2B1D16]/75">
                Nada de fórmulas engessadas. Cada encontro é planejado de acordo com a sua facilidade de absorção e metas reais.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="p-7 rounded-3xl bg-[#F8F5F1] border border-[#2B1D16]/10 space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#162A45] text-white flex items-center justify-center">
                  <Target className="w-6 h-6" />
                </div>
                <h4 className="font-serif text-xl font-bold text-[#162A45]">
                  Adaptada ao Seu Estilo
                </h4>
                <p className="text-sm text-[#2B1D16]/80 leading-relaxed">
                  Identificamos se você aprende melhor de forma visual, auditiva, estrutural ou por conversação ativa para construir aulas leves e eficientes.
                </p>
              </div>

              <div className="p-7 rounded-3xl bg-[#F8F5F1] border border-[#2B1D16]/10 space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#5E1B28] text-white flex items-center justify-center">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h4 className="font-serif text-xl font-bold text-[#162A45]">
                  Resolução de Atividades
                </h4>
                <p className="text-sm text-[#2B1D16]/80 leading-relaxed">
                  Apoio direcionado na resolução de exercícios, tarefas escolares, preparatórios e prática escrita com correção comentada e nota na escala americana.
                </p>
              </div>

              <div className="p-7 rounded-3xl bg-[#F8F5F1] border border-[#2B1D16]/10 space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#2B1D16] text-white flex items-center justify-center">
                  <FolderOpen className="w-6 h-6" />
                </div>
                <h4 className="font-serif text-xl font-bold text-[#162A45]">
                  Biblioteca & Direct Exclusivo
                </h4>
                <p className="text-sm text-[#2B1D16]/80 leading-relaxed">
                  Todos os PDFs, arquivos Word e áudios de pronúncia ficam salvos na sua Biblioteca do aluno, além de chat direto para tirar dúvidas entre as aulas.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="valores" className="py-16 sm:py-24 bg-[#F8F5F1] border-b border-[#2B1D16]/10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#5E1B28]">
                Investimento & Formatos
              </p>
              <h3 className="font-serif text-3xl sm:text-4xl font-bold text-[#162A45]">
                Escolha a modalidade ideal para você
              </h3>
              <p className="text-sm text-[#2B1D16]/75">
                Nosso foco principal é o atendimento individualizado, mas estamos com turmas em grupo abertas por tempo limitado.
              </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8 items-stretch">
              <div className="rounded-3xl bg-white p-8 border border-[#2B1D16]/10 shadow-sm flex flex-col justify-between">
                <div className="space-y-5">
                  <span className="inline-block px-3 py-1 rounded-full bg-[#162A45]/10 text-[#162A45] text-xs font-bold uppercase tracking-wider">
                    Pontual
                  </span>
                  <h4 className="font-serif text-2xl font-bold text-[#162A45]">
                    Aula Avulsa Individual
                  </h4>
                  <div className="flex items-baseline gap-1">
                    <span className="text-sm font-semibold text-[#2B1D16]/60">R$</span>
                    <span className="font-serif text-4xl font-bold text-[#162A45]">50,00</span>
                    <span className="text-xs text-[#2B1D16]/60">/ aula</span>
                  </div>
                  <p className="text-sm text-[#2B1D16]/75">
                    Ideal para tirar dúvidas específicas, revisar provas ou resolver atividades pontuais.
                  </p>
                  <ul className="space-y-3 text-sm text-[#2B1D16]/85 pt-2 border-t border-[#2B1D16]/10">
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#5E1B28] shrink-0" />
                      Gera 1 crédito de aula individual
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#5E1B28] shrink-0" />
                      Atendimento 100% focado em você
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#5E1B28] shrink-0" />
                      Acesso ao Direct e Biblioteca
                    </li>
                  </ul>
                </div>

                <a
                  href="https://wa.me/5575983364557?text=Ol%C3%A1%20Istefany!%20Tenho%20interesse%20na%20Aula%20Avulsa%20Individual%20(R%24%2050%2C00)."
                  target="_blank"
                  rel="noreferrer"
                  className="mt-8 w-full py-3.5 rounded-full border-2 border-[#162A45] text-[#162A45] hover:bg-[#162A45] hover:text-white font-semibold text-sm text-center transition"
                >
                  Agendar Aula Avulsa
                </a>
              </div>

              <div className="rounded-3xl bg-[#162A45] text-[#F8F5F1] p-8 shadow-xl relative flex flex-col justify-between ring-4 ring-[#5E1B28]/30">
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#5E1B28] text-white text-xs font-bold uppercase tracking-wider">
                      Foco Principal • Mais Escolhido
                    </span>
                  </div>
                  <h4 className="font-serif text-2xl font-bold text-white">
                    Plano Mensal Individual
                  </h4>
                  <div className="flex items-baseline gap-1">
                    <span className="text-sm font-semibold text-white/70">R$</span>
                    <span className="font-serif text-4xl font-bold text-white">185,00</span>
                    <span className="text-xs text-white/70">/ mês (30 dias)</span>
                  </div>
                  <p className="text-sm text-white/80">
                    Acompanhamento contínuo e personalizado para evolução acelerada no idioma.
                  </p>
                  <ul className="space-y-3 text-sm text-white/90 pt-2 border-t border-white/15">
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <strong>4 créditos de aula</strong> no ciclo de 30 dias
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <strong>+ 1 reposição gratuita</strong> garantida no ciclo
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      Plano de estudo adaptado ao seu ritmo
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      Correção de atividades e áudios no Direct
                    </li>
                  </ul>
                </div>

                <a
                  href="https://wa.me/5575983364557?text=Ol%C3%A1%20Istefany!%20Quero%20come%C3%A7ar%20o%20Plano%20Mensal%20Individual%20(R%24%20185%2C00)."
                  target="_blank"
                  rel="noreferrer"
                  className="mt-8 w-full py-3.5 rounded-full bg-[#5E1B28] hover:bg-[#742232] text-white font-semibold text-sm text-center transition shadow-md"
                >
                  Quero o Plano Individual
                </a>
              </div>

              <div className="rounded-3xl bg-white p-8 border-2 border-[#5E1B28]/40 shadow-sm flex flex-col justify-between">
                <div className="space-y-4">
                  <span className="inline-block px-3 py-1 rounded-full bg-[#5E1B28]/10 text-[#5E1B28] text-xs font-bold uppercase tracking-wider">
                    Promoção Temporária de Lançamento
                  </span>
                  <h4 className="font-serif text-2xl font-bold text-[#162A45]">
                    Plano Mensal em Grupo
                  </h4>
                  <div className="space-y-1">
                    <div className="flex items-baseline gap-1">
                      <span className="text-sm font-semibold text-[#2B1D16]/60">R$</span>
                      <span className="font-serif text-3xl font-bold text-[#162A45]">185,00</span>
                      <span className="text-xs text-[#2B1D16]/70">1ª pessoa</span>
                    </div>
                    <p className="text-sm font-bold text-[#5E1B28]">
                      + R$ 115,00 por pessoa adicional (até 4 pessoas)
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F8F5F1] border border-[#2B1D16]/10 space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#162A45]">
                      <span>Simular rateio do grupo:</span>
                      <div className="flex gap-1">
                        {[2, 3, 4].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setGroupCount(num)}
                            className={`px-2.5 py-1 rounded-lg font-bold transition ${
                              groupCount === num
                                ? 'bg-[#162A45] text-white'
                                : 'bg-white text-[#2B1D16] border border-[#2B1D16]/15'
                            }`}
                          >
                            {num}p
                          </button>
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-[#2B1D16]/80">
                      Total do grupo: <strong>R$ {groupTotalAmount},00</strong> • Se rateado igualmente:{' '}
                      <strong className="text-[#5E1B28]">R$ {groupSplitAmount} / cada</strong>
                    </p>
                  </div>

                  <ul className="space-y-2.5 text-sm text-[#2B1D16]/85 pt-2 border-t border-[#2B1D16]/10">
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#5E1B28] shrink-0" />
                      4 aulas mensais para o grupo fechado
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#5E1B28] shrink-0" />
                      Vagas temporárias (foco principal é individual)
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setPromoAgreed(false);
                    setPromoModalOpen(true);
                  }}
                  className="mt-6 w-full py-3.5 rounded-full bg-[#2B1D16] hover:bg-[#5E1B28] text-white font-semibold text-sm transition"
                >
                  Ver Condições & Contratar Grupo
                </button>
              </div>
            </div>
          </div>
        </section>

        {promoModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-[#2B1D16]/15 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#5E1B28]">
                    Regras da Promoção de Lançamento
                  </span>
                  <h4 className="font-serif text-2xl font-bold text-[#162A45] mt-1">
                    Condições para Aulas em Grupo
                  </h4>
                </div>
                <button
                  onClick={() => setPromoModalOpen(false)}
                  className="p-2 rounded-full hover:bg-stone-100 text-stone-500"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-[#F8F5F1] border border-[#5E1B28]/20 space-y-3 text-sm text-[#2B1D16]/90">
                <p>
                  • <strong>Mesmo Nível e Plano de Estudo:</strong> Todos os integrantes do grupo (máximo 4 pessoas) devem estar no <strong>mesmo nível de inglês</strong> e seguir o <strong>mesmo plano de estudo</strong>.
                </p>
                <p>
                  • <strong>Promoção Temporária:</strong> As turmas em grupo estão abertas temporariamente como promoção de lançamento, pois o foco principal do atendimento é individual.
                </p>
                <p>
                  • <strong>Ausências:</strong> Aulas em grupo não possuem reposição individual gratuita caso um integrante falte.
                </p>
              </div>

              <label className="flex items-start gap-3 cursor-pointer p-3 rounded-xl border border-[#2B1D16]/15 hover:bg-stone-50">
                <input
                  type="checkbox"
                  checked={promoAgreed}
                  onChange={(e) => setPromoAgreed(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-[#5E1B28]"
                />
                <span className="text-xs sm:text-sm font-medium text-[#162A45]">
                  Confirmo que nosso grupo possui até 4 pessoas, estamos no mesmo nível de inglês e seguiremos o mesmo plano de estudo.
                </span>
              </label>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setPromoModalOpen(false)}
                  className="flex-1 py-3 rounded-full border border-stone-300 text-sm font-semibold text-stone-700"
                >
                  Cancelar
                </button>
                <a
                  href={
                    promoAgreed
                      ? `https://wa.me/5575983364557?text=${encodeURIComponent(
                          `Olá Istefany! Lemos e concordamos com as condições da promoção de grupo (${groupCount} pessoas - mesmo nível e plano de estudo). Gostaríamos de fechar o Plano Mensal em Grupo!`
                        )}`
                      : undefined
                  }
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => {
                    if (!promoAgreed) {
                      e.preventDefault();
                      showToast('Marque a caixa confirmando as condições da promoção.', 'error');
                    }
                  }}
                  className={`flex-1 py-3 rounded-full text-center text-sm font-semibold transition ${
                    promoAgreed
                      ? 'bg-[#5E1B28] hover:bg-[#47131D] text-white'
                      : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                  }`}
                >
                  Continuar no WhatsApp
                </a>
              </div>
            </div>
          </div>
        )}

        <footer id="contato" className="bg-[#162A45] text-[#F8F5F1] py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid md:grid-cols-2 gap-10 items-center">
            <div className="space-y-4">
              <h4 className="font-serif text-3xl font-bold text-white">
                Pronto(a) para destravar seu inglês?
              </h4>
              <p className="text-sm text-white/80 max-w-md leading-relaxed">
                Entre em contato para alinharmos seu nível atual, objetivos e disponibilidade de horários.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href="https://wa.me/5575983364557"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#5E1B28] hover:bg-[#732131] text-white text-sm font-semibold transition"
                >
                  <Phone className="w-4 h-4" /> (75) 98336-4557
                </a>
                <a
                  href="https://instagram.com/istee_lima"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition"
                >
                  <Instagram className="w-4 h-4" /> @istee_lima
                </a>
                <a
                  href="mailto:limaistefany2@gmail.com"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition"
                >
                  <Mail className="w-4 h-4" /> limaistefany2@gmail.com
                </a>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8 space-y-4">
              <p className="text-xs uppercase tracking-widest text-white/60 font-bold">
                Acesso Rápido
              </p>
              <p className="text-sm text-white/90">
                Já está matriculado(a)? Acesse o portal com seu número de celular e PIN para agendar aulas, baixar materiais e enviar atividades.
              </p>
              <button
                onClick={() => setViewMode(currentUser ? 'portal' : 'auth')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F8F5F1] text-[#162A45] font-bold text-sm hover:bg-white transition"
              >
                Acessar Portal do Aluno <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-12 pt-6 border-t border-white/10 text-xs text-white/50 flex flex-wrap justify-between gap-2">
            <span>© {new Date().getFullYear()} Istefany Lima - English Tutor. Todos os direitos reservados.</span>
            <span>Atendimento Online • Individual & Grupos</span>
          </div>
        </footer>
      </div>
    );
  }

  // ============================================================================
  // 2. TELA DE LOGIN / CADASTRO
  // ============================================================================
  if (viewMode === 'auth' || !currentUser) {
    return (
      <div className="min-h-screen bg-[#F8F5F1] text-[#2B1D16] flex flex-col justify-center items-center p-4">
        {toast && (
          <div
            className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-2xl shadow-lg text-sm font-semibold text-white ${
              toast.type === 'error' ? 'bg-[#5E1B28]' : 'bg-[#162A45]'
            }`}
          >
            {toast.msg}
          </div>
        )}

        <div className="w-full max-w-lg mb-4">
          <button
            onClick={() => setViewMode('landing')}
            className="text-sm font-semibold text-[#162A45] hover:text-[#5E1B28] inline-flex items-center gap-1"
          >
            ← Voltar para o Site Principal
          </button>
        </div>

        <div className="w-full max-w-lg bg-white rounded-3xl shadow-xl border border-[#2B1D16]/10 overflow-hidden">
          <div className="bg-[#162A45] text-[#F8F5F1] p-7 text-center">
            <h2 className="font-serif text-2xl font-bold">Istefany Lima - English Tutor</h2>
            <p className="text-xs uppercase tracking-[0.2em] text-white/75 mt-1">
              Portal de Agendamento & Estudos
            </p>
          </div>

          <div className="flex border-b border-[#2B1D16]/10">
            <button
              onClick={() => setAuthMode('login')}
              className={`flex-1 py-3.5 text-sm font-bold transition ${
                authMode === 'login'
                  ? 'text-[#5E1B28] border-b-2 border-[#5E1B28] bg-[#F8F5F1]/60'
                  : 'text-[#2B1D16]/60'
              }`}
            >
              Entrar com Celular
            </button>
            <button
              onClick={() => setAuthMode('register')}
              className={`flex-1 py-3.5 text-sm font-bold transition ${
                authMode === 'register'
                  ? 'text-[#5E1B28] border-b-2 border-[#5E1B28] bg-[#F8F5F1]/60'
                  : 'text-[#2B1D16]/60'
              }`}
            >
              Novo Cadastro
            </button>
          </div>

          {authMode === 'login' ? (
            <form onSubmit={handleLogin} className="p-7 space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#162A45] mb-1.5">
                  Número de Celular (com DDD)
                </label>
                <input
                  type="tel"
                  name="login_phone"
                  autoComplete="tel"
                  required
                  placeholder="Ex: 75991112222"
                  value={loginPhone}
                  onChange={(e) => setLoginPhone(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#2B1D16]/20 focus:outline-none focus:border-[#162A45] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#162A45] mb-1.5">
                  PIN de Acesso (4 dígitos)
                </label>
                <input
                  type="password"
                  name="login_pin"
                  autoComplete="current-password"
                  required
                  maxLength={6}
                  placeholder="••••"
                  value={loginPin}
                  onChange={(e) => setLoginPin(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#2B1D16]/20 focus:outline-none focus:border-[#162A45] text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-[#162A45] hover:bg-[#5E1B28] text-white font-bold text-sm transition shadow-md"
              >
                Acessar Portal
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="p-7 space-y-4 max-h-[75vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-bold uppercase text-[#162A45] mb-1">Nome Completo *</label>
                <input
                  type="text"
                  name="student_full_name"
                  autoComplete="name"
                  placeholder="Ex: Maria Clara Souza"
                  required
                  value={regForm.name}
                  onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#2B1D16]/20 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-[#162A45] mb-1">Nascimento *</label>
                  <input
                    type="date"
                    name="student_birth_date"
                    autoComplete="bday"
                    required
                    value={regForm.birthDate}
                    onChange={(e) => setRegForm({ ...regForm, birthDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#2B1D16]/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[#162A45] mb-1">Celular (DDD) *</label>
                  <input
                    type="tel"
                    name="student_phone"
                    autoComplete="tel"
                    required
                    placeholder="75999999999"
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#2B1D16]/20 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-[#162A45] mb-1">E-mail</label>
                  <input
                    type="email"
                    name="student_email"
                    autoComplete="email"
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#2B1D16]/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-[#162A45] mb-1">Crie seu PIN *</label>
                  <input
                    type="password"
                    name="student_new_pin"
                    autoComplete="new-password"
                    required
                    maxLength={6}
                    placeholder="4 dígitos"
                    value={regForm.pin}
                    onChange={(e) => setRegForm({ ...regForm, pin: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#2B1D16]/20 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#162A45] mb-1">Modalidade *</label>
                <select
                  value={regForm.modality}
                  onChange={(e) => setRegForm({ ...regForm, modality: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#2B1D16]/20 text-sm bg-white"
                >
                  <option value="mensal_individual">Plano Mensal Individual (R$ 185,00)</option>
                  <option value="avulsa_individual">Aula Avulsa Individual (R$ 50,00)</option>
                  <option value="mensal_grupo">Plano Mensal em Grupo (até 4 pessoas)</option>
                </select>
              </div>

              {regForm.modality === 'mensal_grupo' && (
                <div className="p-4 rounded-2xl bg-[#F8F5F1] border border-[#5E1B28]/25 space-y-3">
                  <p className="text-xs font-bold text-[#5E1B28]">
                    Integrantes do Grupo (máx. 4 pessoas contando com você):
                  </p>
                  {regForm.groupMembers.map((member, idx) => (
                    <div key={idx} className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder={`Nome colega ${idx + 1}`}
                        value={member.name}
                        onChange={(e) => {
                          const updated = [...regForm.groupMembers];
                          updated[idx].name = e.target.value;
                          setRegForm({ ...regForm, groupMembers: updated });
                        }}
                        className="px-3 py-2 rounded-lg border border-[#2B1D16]/15 text-xs bg-white"
                      />
                      <input
                        type="tel"
                        placeholder="Celular com DDD"
                        value={member.phone}
                        onChange={(e) => {
                          const updated = [...regForm.groupMembers];
                          updated[idx].phone = e.target.value;
                          setRegForm({ ...regForm, groupMembers: updated });
                        }}
                        className="px-3 py-2 rounded-lg border border-[#2B1D16]/15 text-xs bg-white"
                      />
                    </div>
                  ))}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-[#5E1B28] hover:bg-[#47131D] text-white font-bold text-sm transition"
              >
                Concluir Cadastro
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // 3. PORTAL LOGADO (PROFESSORA & ALUNOS)
  // ============================================================================
  const isAdmin = currentUser.role === 'admin';
  const pendingBookingsCount = bookings.filter((b) => b.status === 'pending').length;

  const navTabs = [
    { id: 'agenda', label: 'Agenda & Horários', icon: Calendar, badge: isAdmin ? pendingBookingsCount : 0 },
    { id: 'upcoming', label: 'Aulas a Seguir', icon: CalendarClock },
    { id: 'finance', label: 'Mensalidades & Créditos', icon: CreditCard },
    { id: 'library', label: 'Biblioteca', icon: FolderOpen },
    { id: 'direct', label: 'Direct & Atividades', icon: MessageSquare },
    ...(isAdmin ? [{ id: 'birthdays', label: 'Aniversários', icon: Gift }] : []),
    { id: 'policies', label: 'Políticas & Regras', icon: ScrollText }
  ];

  return (
    <div className="min-h-screen bg-[#F8F5F1] text-[#2B1D16] flex flex-col">
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-2xl shadow-xl text-sm font-semibold text-white max-w-md ${
            toast.type === 'error' ? 'bg-[#5E1B28]' : 'bg-[#162A45]'
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* TOPBAR */}
      <header className="bg-[#162A45] text-[#F8F5F1] sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setViewMode('landing')}
              className="w-9 h-9 rounded-xl bg-[#5E1B28] text-white font-serif font-bold flex items-center justify-center"
              title="Ver Página Inicial"
            >
              IL
            </button>
            <div>
              <h1 className="font-serif font-bold text-base sm:text-lg leading-tight">
                Istefany Lima - English Tutor
              </h1>
              <div className="flex items-center gap-2 text-[11px] text-white/70">
                <span>
                  {isAdmin ? `Painel Administrativo • ${currentUser.name}` : `Área do Aluno • ${currentUser.name}`}
                </span>
                <button
                  onClick={() => {
                    setEditNameValue(currentUser.name);
                    setIsEditingName(true);
                  }}
                  className="underline hover:text-white transition"
                >
                  Editar nome
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!isAdmin && (
              <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-xs font-semibold">
                <span>Créditos: <strong>{currentUser.credits || 0}</strong></span>
                {currentUser.bonusCredits > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200">
                    +{currentUser.bonusCredits} reposição
                  </span>
                )}
              </div>
            )}

            <button
              onClick={() => setViewMode('landing')}
              className="text-xs px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 transition"
            >
              Site
            </button>

            <button
              onClick={() => {
                setCurrentUserId(null);
                setViewMode('landing');
              }}
              className="inline-flex items-center gap-1.5 text-xs px-3.5 py-1.5 rounded-full bg-[#5E1B28] hover:bg-[#752232] font-semibold transition"
            >
              <LogOut className="w-3.5 h-3.5" /> Sair
            </button>
          </div>
        </div>

        {/* BARRA DE NAVEGAÇÃO POR ABAS */}
        <div className="bg-[#112136] border-t border-white/10 overflow-x-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-1">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 transition ${
                    active
                      ? 'border-[#F8F5F1] text-white bg-white/5'
                      : 'border-transparent text-white/65 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                  {tab.badge > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#5E1B28] text-white text-[10px] font-bold">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* ALERTA DE BLOQUEIO PARA O ALUNO */}
      {!isAdmin && studentStatusInfo.blocked && (
        <div className="bg-[#5E1B28] text-white px-4 py-3 text-xs sm:text-sm">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-medium">
              <Ban className="w-4 h-4 shrink-0" />
              <span>{studentStatusInfo.reason}</span>
            </div>
            <button
              onClick={() => setActiveTab(!currentUser.policyAcceptedAt ? 'policies' : 'finance')}
              className="px-3 py-1 rounded-full bg-white text-[#5E1B28] font-bold text-xs"
            >
              Resolver Agora
            </button>
          </div>
        </div>
      )}

      {/* CONTEÚDO PRINCIPAL */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {isEditingName && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <form
              onSubmit={handleUpdateUserName}
              className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-[#2B1D16]/15 space-y-4"
            >
              <h3 className="font-serif text-xl font-bold text-[#162A45]">Editar seu nome</h3>
              <input
                type="text"
                required
                value={editNameValue}
                onChange={(e) => setEditNameValue(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#2B1D16]/20 text-sm"
                placeholder="Seu nome completo"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingName(false)}
                  className="flex-1 py-2.5 rounded-full border border-stone-300 text-xs font-bold text-stone-600"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-[#162A45] hover:bg-[#5E1B28] text-white text-xs font-bold transition"
                >
                  Salvar Nome
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ====================================================================
            ABA 1: AGENDA & CONTINGÊNCIA
           ==================================================================== */}
        {activeTab === 'agenda' && (
          <div className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 space-y-6">
              {isAdmin ? (
                <form
                  onSubmit={handleCreateSlot}
                  className="bg-white p-6 rounded-3xl border border-[#2B1D16]/10 shadow-sm space-y-4"
                >
                  <div className="flex items-center gap-2 text-[#162A45]">
                    <Plus className="w-5 h-5 text-[#5E1B28]" />
                    <h2 className="font-serif text-xl font-bold">Liberar / Agendar Horário</h2>
                  </div>
                  <p className="text-xs text-[#2B1D16]/70">
                    Escolha a data, horário e duração. Para agendar no mesmo dia para um aluno, selecione-o abaixo.
                  </p>

                  <div>
                    <label className="block text-xs font-bold uppercase text-[#162A45] mb-1">Data</label>
                    <input
                      type="date"
                      required
                      value={newSlotDate}
                      onChange={(e) => setNewSlotDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#2B1D16]/20 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-[#162A45] mb-1">Horário</label>
                      <input
                        type="time"
                        required
                        value={newSlotTime}
                        onChange={(e) => setNewSlotTime(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#2B1D16]/20 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-[#162A45] mb-1">Duração</label>
                      <select
                        value={newSlotDuration}
                        onChange={(e) => setNewSlotDuration(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#2B1D16]/20 text-sm bg-white"
                      >
                        <option value={30}>30 min</option>
                        <option value={45}>45 min</option>
                        <option value={50}>50 min</option>
                        <option value={60}>60 min (1h)</option>
                        <option value={90}>90 min (1h30)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-[#162A45] mb-1">
                      Agendamento Direto (Opcional / Mesmo dia)
                    </label>
                    <select
                      value={adminDirectStudentPhone}
                      onChange={(e) => setAdminDirectStudentPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#2B1D16]/20 text-sm bg-white"
                    >
                      <option value="">Deixar disponível para alunos</option>
                      {studentsList.map((st) => (
                        <option key={st.id} value={st.phone}>
                          Trancar direto para: {st.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-full bg-[#162A45] hover:bg-[#5E1B28] text-white font-bold text-sm transition"
                  >
                    {adminDirectStudentPhone ? 'Confirmar & Trancar Direto' : 'Disponibilizar na Agenda'}
                  </button>
                </form>
              ) : (
                <div className="bg-white p-6 rounded-3xl border border-[#2B1D16]/10 shadow-sm space-y-4">
                  <h2 className="font-serif text-xl font-bold text-[#162A45]">Seu Ciclo Atual</h2>
                  <div className="p-4 rounded-2xl bg-[#F8F5F1] space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#2B1D16]/70">Créditos de Aula:</span>
                      <strong className="text-[#162A45]">{currentUser.credits || 0}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#2B1D16]/70">Reposição Gratuita:</span>
                      <strong className="text-emerald-700">{currentUser.bonusCredits || 0}</strong>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-[#2B1D16]/10 text-xs">
                      <span className="text-[#2B1D16]/70">Vigência do Ciclo:</span>
                      <strong>
                        {formatDateBR(currentUser.cycleStart)} até {formatDateBR(currentUser.cycleEnd)}
                      </strong>
                    </div>
                  </div>
                  <p className="text-xs text-[#2B1D16]/70 leading-relaxed">
                    • Solicitações exigem <strong>24h de antecedência</strong> e entram em contingência até aprovação da professora.
                  </p>
                  {currentUser.modality === 'mensal_grupo' && (
                    <div className="p-3 rounded-xl bg-[#5E1B28]/10 text-[#5E1B28] text-xs font-medium">
                      Modo Grupo ativo: Quando qualquer integrante solicitar um horário, ele aparecerá para todos confirmarem participação.
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="lg:col-span-8 space-y-8">
              <section className="space-y-4">
                <h3 className="font-serif text-2xl font-bold text-[#162A45] flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-[#5E1B28]" />
                  {isAdmin ? 'Solicitações em Contingência' : 'Aulas Pendentes / Confirmação de Grupo'}
                </h3>

                {myBookings.filter((b) => b.status === 'pending').length === 0 ? (
                  <div className="bg-white p-6 rounded-2xl border border-[#2B1D16]/10 text-sm text-[#2B1D16]/60">
                    Nenhuma solicitação em contingência no momento.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {myBookings
                      .filter((b) => b.status === 'pending')
                      .map((booking) => {
                        const myPhone = cleanPhone(currentUser.phone);
                        const myGroupEntry = booking.groupResponses?.find(
                          (gr) => cleanPhone(gr.phone) === myPhone
                        );

                        return (
                          <div
                            key={booking.id}
                            className="bg-white p-5 rounded-3xl border-2 border-[#5E1B28]/30 shadow-sm space-y-4"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                                    Em Contingência
                                  </span>
                                  {booking.isGroup && (
                                    <span className="px-2.5 py-0.5 rounded-full bg-[#162A45] text-white text-xs font-bold">
                                      Aula em Grupo
                                    </span>
                                  )}
                                </div>
                                <h4 className="font-serif text-lg font-bold text-[#162A45] mt-1">
                                  {formatDateBR(booking.date)} às {booking.time} ({booking.duration} min)
                                </h4>
                                <p className="text-xs text-[#2B1D16]/70">
                                  Solicitado por: <strong>{booking.studentName}</strong>
                                </p>
                              </div>

                              {isAdmin && (
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleAdminConfirmBooking(booking)}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition"
                                  >
                                    <CheckCircle className="w-4 h-4" /> Confirmar & Trancar
                                  </button>
                                  <button
                                    onClick={() => handleAdminRejectBooking(booking)}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#5E1B28] hover:bg-[#46121C] text-white text-xs font-bold transition"
                                  >
                                    <XCircle className="w-4 h-4" /> Recusar
                                  </button>
                                </div>
                              )}
                            </div>

                            {booking.isGroup && booking.groupResponses?.length > 0 && (
                              <div className="p-4 rounded-2xl bg-[#F8F5F1] border border-[#2B1D16]/10 space-y-3">
                                <p className="text-xs font-bold uppercase tracking-wider text-[#162A45]">
                                  Confirmação dos Integrantes do Grupo:
                                </p>
                                <div className="grid sm:grid-cols-2 gap-2">
                                  {booking.groupResponses.map((gr) => (
                                    <div
                                      key={gr.phone}
                                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-white border border-[#2B1D16]/10 text-xs"
                                    >
                                      <span className="font-semibold">{gr.name}</span>
                                      {gr.response === 'confirmed' && (
                                        <span className="text-emerald-700 font-bold flex items-center gap-1">
                                          <UserCheck className="w-3.5 h-3.5" /> Confirmado
                                        </span>
                                      )}
                                      {gr.response === 'declined' && (
                                        <span className="text-[#5E1B28] font-bold flex items-center gap-1">
                                          <UserX className="w-3.5 h-3.5" /> Não vai participar
                                        </span>
                                      )}
                                      {gr.response === 'pending' && (
                                        <span className="text-amber-700 font-semibold">Aguardando...</span>
                                      )}
                                    </div>
                                  ))}
                                </div>

                                {!isAdmin && myGroupEntry && (
                                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#2B1D16]/10">
                                    <span className="text-xs text-[#2B1D16]/75">
                                      Sua resposta para esta aula:
                                    </span>
                                    <div className="flex gap-2">
                                      <button
                                        onClick={() => handleGroupMemberResponse(booking.id, 'confirmed')}
                                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                                          myGroupEntry.response === 'confirmed'
                                            ? 'bg-emerald-700 text-white'
                                            : 'bg-white border border-emerald-700 text-emerald-700'
                                        }`}
                                      >
                                        Confirmar Participação
                                      </button>
                                      <button
                                        onClick={() => handleGroupMemberResponse(booking.id, 'declined')}
                                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                                          myGroupEntry.response === 'declined'
                                            ? 'bg-[#5E1B28] text-white'
                                            : 'bg-white border border-[#5E1B28] text-[#5E1B28]'
                                        }`}
                                      >
                                        Não Vou Participar
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                )}
              </section>

              <section className="space-y-4">
                <h3 className="font-serif text-2xl font-bold text-[#162A45]">
                  Horários Disponíveis na Agenda
                </h3>

                <div className="grid sm:grid-cols-2 gap-4">
                  {slots.map((slot) => {
                    const valid24h = isMoreThan24HoursAway(slot.date, slot.time);
                    return (
                      <div
                        key={slot.id}
                        className="bg-white p-5 rounded-3xl border border-[#2B1D16]/10 shadow-sm flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-serif font-bold text-lg text-[#162A45]">
                              {formatDateBR(slot.date)}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-[#F8F5F1] text-xs font-bold text-[#5E1B28]">
                              {slot.time}
                            </span>
                          </div>
                          <p className="text-xs text-[#2B1D16]/70 mt-1">
                            Duração: {slot.duration} minutos •{' '}
                            {slot.status === 'available'
                              ? 'Livre'
                              : slot.status === 'pending'
                              ? 'Em Contingência'
                              : 'Trancado'}
                          </p>
                        </div>

                        {isAdmin ? (
                          <button
                            onClick={() => handleDeleteSlot(slot.id)}
                            className="p-2.5 rounded-full text-stone-400 hover:text-[#5E1B28] hover:bg-[#5E1B28]/10 transition"
                            title="Remover horário"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        ) : slot.status === 'available' ? (
                          <button
                            disabled={studentStatusInfo.blocked || !valid24h}
                            onClick={() => handleRequestSlot(slot)}
                            className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                              studentStatusInfo.blocked || !valid24h
                                ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                                : 'bg-[#162A45] hover:bg-[#5E1B28] text-white'
                            }`}
                          >
                            {!valid24h ? '< 24h' : 'Solicitar'}
                          </button>
                        ) : (
                          <span className="px-3 py-1 rounded-full bg-stone-100 text-stone-500 text-xs font-semibold">
                            Indisponível
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          </div>
        )}

        {/* ====================================================================
            ABA 2: AULAS A SEGUIR & HISTÓRICO DE AULAS REALIZADAS
           ==================================================================== */}
        {activeTab === 'upcoming' && (
          <div className="space-y-8">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#162A45]">Aulas Confirmadas & Histórico</h2>
              <p className="text-sm text-[#2B1D16]/70">
                Acompanhe suas próximas aulas trancadas e o histórico de aulas realizadas.
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="font-serif text-xl font-bold text-[#162A45]">Próximas Aulas Confirmadas</h3>
              {myBookings.filter((b) => b.status === 'confirmed' && b.attendance === 'scheduled').length === 0 ? (
                <div className="bg-white p-6 rounded-3xl border border-[#2B1D16]/10 text-center text-sm text-[#2B1D16]/60">
                  Nenhuma aula futura agendada no momento.
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-5">
                  {myBookings
                    .filter((b) => b.status === 'confirmed' && b.attendance === 'scheduled')
                    .map((b) => (
                      <div
                        key={b.id}
                        className="bg-white p-6 rounded-3xl border border-[#2B1D16]/10 shadow-sm space-y-4"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold">
                              Confirmada & Trancada
                            </span>
                            <h3 className="font-serif text-xl font-bold text-[#162A45] mt-2">
                              {formatDateBR(b.date)} • {b.time}
                            </h3>
                            <p className="text-xs text-[#2B1D16]/75 mt-1">
                              Aluno(a): <strong>{b.studentName}</strong> ({b.duration} min)
                              {b.isGroup && ' • Turma em Grupo'}
                            </p>
                          </div>

                          <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#F8F5F1] text-[#2B1D16]">
                            Agendada
                          </span>
                        </div>

                        {isAdmin && (
                          <div className="pt-3 border-t border-[#2B1D16]/10 space-y-2">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#2B1D16]/60">
                              Registrar Frequência da Aula:
                            </p>
                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={() => handleAttendanceAction(b, 'attended')}
                                className="px-3 py-1.5 rounded-full bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800"
                              >
                                Aula Realizada
                              </button>
                              <button
                                onClick={() => handleAttendanceAction(b, 'absent_free_reschedule')}
                                className="px-3 py-1.5 rounded-full bg-[#162A45] text-white text-xs font-bold hover:bg-[#223e66]"
                              >
                                Falta: 1 Reposição Gratuita
                              </button>
                              <button
                                onClick={() => handleAttendanceAction(b, 'absent_no_reschedule')}
                                className="px-3 py-1.5 rounded-full bg-[#5E1B28] text-white text-xs font-bold hover:bg-[#47131D]"
                              >
                                Falta: Sem Reposição
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <h3 className="font-serif text-xl font-bold text-[#162A45]">Histórico de Aulas Realizadas & Faltas</h3>
              {myBookings.filter((b) => b.status === 'confirmed' && b.attendance !== 'scheduled').length === 0 ? (
                <div className="bg-white p-6 rounded-3xl border border-[#2B1D16]/10 text-center text-sm text-[#2B1D16]/60">
                  Nenhuma aula concluída no histórico ainda.
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-5">
                  {myBookings
                    .filter((b) => b.status === 'confirmed' && b.attendance !== 'scheduled')
                    .map((b) => (
                      <div
                        key={b.id}
                        className="bg-white/80 p-5 rounded-3xl border border-[#2B1D16]/10 flex items-center justify-between gap-3"
                      >
                        <div>
                          <h4 className="font-serif text-lg font-bold text-[#162A45]">
                            {formatDateBR(b.date)} • {b.time}
                          </h4>
                          <p className="text-xs text-[#2B1D16]/75 mt-0.5">
                            Aluno(a): <strong>{b.studentName}</strong> ({b.duration} min)
                          </p>
                        </div>
                        <span
                          className={`text-xs font-bold px-3 py-1 rounded-full ${
                            b.attendance === 'attended'
                              ? 'bg-emerald-100 text-emerald-900'
                              : b.attendance === 'absent_free_reschedule'
                              ? 'bg-sky-100 text-sky-900'
                              : 'bg-rose-100 text-rose-900'
                          }`}
                        >
                          {b.attendance === 'attended' && 'Realizada'}
                          {b.attendance === 'absent_free_reschedule' && 'Falta (Reposição)'}
                          {b.attendance === 'absent_no_reschedule' && 'Falta (S/ Reposição)'}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ====================================================================
            ABA 3: MENSALIDADES, BOLETOS, RENDIMENTOS & CRÉDITOS
           ==================================================================== */}
        {activeTab === 'finance' && (
          <div className="grid lg:grid-cols-12 gap-8">
            {isAdmin && (
              <div className="lg:col-span-4">
                <form
                  onSubmit={handleCreateInvoice}
                  className="bg-white p-6 rounded-3xl border border-[#2B1D16]/10 shadow-sm space-y-4"
                >
                  <h2 className="font-serif text-xl font-bold text-[#162A45]">Lançar Mensalidade / Boleto</h2>
                  <p className="text-xs text-[#2B1D16]/70">
                    O ciclo de 30 dias será calculado automaticamente data a data a partir do vencimento.
                  </p>

                  <div>
                    <label className="block text-xs font-bold uppercase text-[#162A45] mb-1">Aluno(a)</label>
                    <select
                      required
                      value={newInvoice.studentId}
                      onChange={(e) => setNewInvoice({ ...newInvoice, studentId: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#2B1D16]/20 text-sm bg-white"
                    >
                      <option value="">Selecione...</option>
                      {studentsList.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-[#162A45] mb-1">Plano / Créditos</label>
                    <select
                      value={newInvoice.planType}
                      onChange={(e) => {
                        const val = e.target.value;
                        const defaultAmount =
                          val === 'avulsa_individual'
                            ? '50.00'
                            : val === 'mensal_grupo'
                            ? '115.00'
                            : '185.00';
                        setNewInvoice({ ...newInvoice, planType: val, amount: defaultAmount });
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#2B1D16]/20 text-sm bg-white"
                    >
                      <option value="mensal_individual">Mensal Individual (4 créditos + 1 reposição)</option>
                      <option value="avulsa_individual">Aula Avulsa Individual (1 crédito)</option>
                      <option value="mensal_grupo">Mensal em Grupo (4 créditos)</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-[#162A45] mb-1">Valor (R$)</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={newInvoice.amount}
                        onChange={(e) => setNewInvoice({ ...newInvoice, amount: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#2B1D16]/20 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-[#162A45] mb-1">Vencimento</label>
                      <input
                        type="date"
                        required
                        value={newInvoice.dueDate}
                        onChange={(e) => setNewInvoice({ ...newInvoice, dueDate: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#2B1D16]/20 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-[#162A45] mb-1">
                      Anexar PDF do Boleto (Opcional)
                    </label>
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={(e) =>
                        setNewInvoice({
                          ...newInvoice,
                          boletoName: e.target.files?.[0]?.name || ''
                        })
                      }
                      className="w-full text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-[#162A45] mb-1">
                      Chave / Código Pix Copia e Cola
                    </label>
                    <input
                      type="text"
                      value={newInvoice.pixCode}
                      onChange={(e) => setNewInvoice({ ...newInvoice, pixCode: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#2B1D16]/20 text-xs"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-full bg-[#5E1B28] hover:bg-[#47131D] text-white font-bold text-sm transition"
                  >
                    Gerar Cobrança
                  </button>
                </form>
              </div>
            )}

            <div className={isAdmin ? 'lg:col-span-8 space-y-4' : 'lg:col-span-12 space-y-4'}>
              {isAdmin && (
                <div className="grid sm:grid-cols-2 gap-4 mb-2">
                  <div className="bg-[#162A45] text-white p-5 rounded-3xl shadow-sm">
                    <p className="text-xs uppercase tracking-wider text-white/70 font-bold">
                      Ganhos Confirmados (Pagos)
                    </p>
                    <p className="font-serif text-3xl font-bold mt-1">
                      R$ {financialSummary.totalPaid.toFixed(2).replace('.', ',')}
                    </p>
                    <p className="text-[11px] text-emerald-300 mt-1">
                      {financialSummary.paidCount} pagamento(s) confirmado(s)
                    </p>
                  </div>
                  <div className="bg-white border border-[#2B1D16]/10 p-5 rounded-3xl shadow-sm">
                    <p className="text-xs uppercase tracking-wider text-[#5E1B28] font-bold">
                      A Receber (Pendente)
                    </p>
                    <p className="font-serif text-3xl font-bold text-[#162A45] mt-1">
                      R$ {financialSummary.totalPending.toFixed(2).replace('.', ',')}
                    </p>
                    <p className="text-[11px] text-[#2B1D16]/60 mt-1">
                      Soma automática dos boletos em aberto
                    </p>
                  </div>
                </div>
              )}

              <h2 className="font-serif text-2xl font-bold text-[#162A45]">
                {isAdmin ? 'Controle de Mensalidades & Baixa de Pagamentos' : 'Minhas Mensalidades & Boletos'}
              </h2>

              <div className="space-y-4">
                {invoices
                  .filter((inv) => isAdmin || inv.studentId === currentUser.id)
                  .map((inv) => (
                    <div
                      key={inv.id}
                      className="bg-white p-6 rounded-3xl border border-[#2B1D16]/10 shadow-sm flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              inv.status === 'paid'
                                ? 'bg-emerald-100 text-emerald-900'
                                : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            {inv.status === 'paid' ? 'Pago & Créditos Liberados' : 'Aguardando Pagamento'}
                          </span>
                          {inv.receiptSubmitted && inv.status !== 'paid' && (
                            <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-900 text-xs font-bold">
                              Aluno informou pagamento
                            </span>
                          )}
                        </div>
                        <h3 className="font-serif text-lg font-bold text-[#162A45]">
                          {inv.studentName} — R$ {Number(inv.amount).toFixed(2).replace('.', ',')}
                        </h3>
                        <p className="text-xs text-[#2B1D16]/75">
                          Vencimento: <strong>{formatDateBR(inv.dueDate)}</strong> • Ciclo:{' '}
                          <strong>
                            {formatDateBR(inv.cycleStart)} a {formatDateBR(inv.cycleEnd)}
                          </strong>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {inv.pixCode && (
                          <button
                            onClick={() => {
                              copyToClipboard(inv.pixCode);
                              setCopiedPixId(inv.id);
                              showToast('Código Pix copiado!');
                              setTimeout(() => setCopiedPixId(null), 2500);
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F8F5F1] border border-[#2B1D16]/15 text-xs font-bold text-[#162A45]"
                          >
                            {copiedPixId === inv.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            Copiar Pix
                          </button>
                        )}

                        {inv.boletoName && (
                          <button
                            onClick={() => showToast(`Baixando ${inv.boletoName}...`)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F8F5F1] border border-[#2B1D16]/15 text-xs font-bold text-[#162A45]"
                          >
                            <Receipt className="w-3.5 h-3.5" /> Boleto PDF
                          </button>
                        )}

                        {isAdmin && inv.status !== 'paid' && (
                          <button
                            onClick={() => handleConfirmInvoicePaid(inv)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition"
                          >
                            <FileCheck className="w-4 h-4" /> Confirmar Pagamento
                          </button>
                        )}

                        {isAdmin && (
                          <button
                            onClick={() => handleDeleteInvoice(inv.id)}
                            className="p-2 rounded-full text-stone-400 hover:text-[#5E1B28] hover:bg-[#5E1B28]/10 transition"
                            title="Apagar cobrança"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}

                        {!isAdmin && inv.status !== 'paid' && !inv.receiptSubmitted && (
                          <button
                            onClick={() => handleStudentSendReceipt(inv.id)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#5E1B28] text-white text-xs font-bold"
                          >
                            Já Paguei (Avisar)
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            ABA 4: BIBLIOTECA DE DOCUMENTOS & MATERIAIS
           ==================================================================== */}
        {activeTab === 'library' && (
          <div className="grid lg:grid-cols-12 gap-8">
            {isAdmin && (
              <div className="lg:col-span-4">
                <form
                  onSubmit={handleAddLibraryMaterial}
                  className="bg-white p-6 rounded-3xl border border-[#2B1D16]/10 shadow-sm space-y-4"
                >
                  <h2 className="font-serif text-xl font-bold text-[#162A45]">Publicar na Biblioteca</h2>
                  <p className="text-xs text-[#2B1D16]/70">
                    Envie PDFs, documentos Word (.doc/.docx), imagens ou áudios para todos ou para um aluno/grupo específico.
                  </p>

                  <div>
                    <label className="block text-xs font-bold uppercase text-[#162A45] mb-1">Título do Material</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Apostila Simple Past"
                      value={newLibItem.title}
                      onChange={(e) => setNewLibItem({ ...newLibItem, title: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#2B1D16]/20 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-[#162A45] mb-1">Descrição</label>
                    <textarea
                      rows={2}
                      placeholder="Breve resumo do conteúdo..."
                      value={newLibItem.description}
                      onChange={(e) => setNewLibItem({ ...newLibItem, description: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#2B1D16]/20 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-[#162A45] mb-1">
                      Arquivo (PDF, Word, Imagem, Áudio)
                    </label>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.mp3,.wav"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const ext = f.name.split('.').pop()?.toLowerCase();
                        let ft = 'pdf';
                        if (['doc', 'docx'].includes(ext)) ft = 'word';
                        else if (['png', 'jpg', 'jpeg'].includes(ext)) ft = 'image';
                        else if (['mp3', 'wav'].includes(ext)) ft = 'audio';
                        setNewLibItem({ ...newLibItem, fileName: f.name, fileType: ft });
                      }}
                      className="w-full text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-[#162A45] mb-1">Destinatário</label>
                    <select
                      value={newLibItem.targetType}
                      onChange={(e) => setNewLibItem({ ...newLibItem, targetType: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#2B1D16]/20 text-sm bg-white"
                    >
                      <option value="all">Todos os Alunos (Geral)</option>
                      <option value="individual">Aluno Individual Específico</option>
                      <option value="group">Turma em Grupo</option>
                    </select>
                  </div>

                  {newLibItem.targetType !== 'all' && (
                    <div>
                      <label className="block text-xs font-bold uppercase text-[#162A45] mb-1">Selecionar Aluno</label>
                      <select
                        required
                        value={newLibItem.targetPhone}
                        onChange={(e) => setNewLibItem({ ...newLibItem, targetPhone: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#2B1D16]/20 text-sm bg-white"
                      >
                        <option value="">Escolha...</option>
                        {studentsList.map((st) => (
                          <option key={st.id} value={st.phone}>
                            {st.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3 rounded-full bg-[#162A45] hover:bg-[#5E1B28] text-white font-bold text-sm transition"
                  >
                    Salvar na Biblioteca
                  </button>
                </form>
              </div>
            )}

            <div className={isAdmin ? 'lg:col-span-8 space-y-5' : 'lg:col-span-12 space-y-5'}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-[#162A45]">
                    Biblioteca de Documentos & Materiais
                  </h2>
                  <p className="text-xs text-[#2B1D16]/70">
                    Todos os materiais enviados pela professora ficam organizados aqui por formato.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-2.5 text-stone-400" />
                    <input
                      type="text"
                      placeholder="Buscar material..."
                      value={libSearch}
                      onChange={(e) => setLibSearch(e.target.value)}
                      className="pl-9 pr-3 py-2 rounded-full border border-[#2B1D16]/15 bg-white text-xs"
                    />
                  </div>
                  {['all', 'pdf', 'word', 'image', 'audio'].map((t) => (
                    <button
                      key={t}
                      onClick={() => setLibFilter(t)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase transition ${
                        libFilter === t
                          ? 'bg-[#162A45] text-white'
                          : 'bg-white text-[#2B1D16] border border-[#2B1D16]/15'
                      }`}
                    >
                      {t === 'all' ? 'Todos' : t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {visibleLibrary.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white p-5 rounded-3xl border border-[#2B1D16]/10 shadow-sm flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#5E1B28]/10 text-[#5E1B28] text-[11px] font-bold uppercase">
                          {item.fileType}
                        </span>
                        <span className="text-[11px] text-[#2B1D16]/50">{formatDateBR(item.uploadedAt)}</span>
                      </div>
                      <h3 className="font-serif text-lg font-bold text-[#162A45]">{item.title}</h3>
                      {item.description && (
                        <p className="text-xs text-[#2B1D16]/75 leading-relaxed">{item.description}</p>
                      )}
                      <p className="text-[11px] font-semibold text-[#162A45]/80">
                        Acesso: {item.targetLabel}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#2B1D16]/10">
                      <span className="text-xs font-medium text-[#2B1D16]/70 truncate max-w-[180px]">
                        {item.fileName}
                      </span>
                      <button
                        onClick={() => showToast(`Baixando ${item.fileName}...`)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#162A45] hover:bg-[#5E1B28] text-white text-xs font-bold transition"
                      >
                        <Download className="w-3.5 h-3.5" /> Baixar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            ABA 5: DIRECT MESSAGE, UPLOAD DE ATIVIDADES & ESCALA AMERICANA
           ==================================================================== */}
        {activeTab === 'direct' && (
          <div className="grid lg:grid-cols-12 gap-6">
            {isAdmin && (
              <div className="lg:col-span-4 bg-white p-5 rounded-3xl border border-[#2B1D16]/10 shadow-sm space-y-3 h-fit">
                <h3 className="font-serif text-lg font-bold text-[#162A45]">Conversas com Alunos</h3>
                <div className="space-y-2">
                  {studentsList.map((st) => {
                    const active = cleanPhone(st.phone) === cleanPhone(selectedThreadPhone);
                    return (
                      <button
                        key={st.id}
                        onClick={() => setSelectedThreadPhone(cleanPhone(st.phone))}
                        className={`w-full text-left p-3.5 rounded-2xl transition flex items-center justify-between ${
                          active
                            ? 'bg-[#162A45] text-white'
                            : 'bg-[#F8F5F1] hover:bg-[#162A45]/10 text-[#2B1D16]'
                        }`}
                      >
                        <div>
                          <p className="font-bold text-sm">{st.name}</p>
                          <p className={`text-xs ${active ? 'text-white/70' : 'text-[#2B1D16]/60'}`}>
                            {formatPhone(st.phone)}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className={isAdmin ? 'lg:col-span-8' : 'lg:col-span-12'}>
              <div className="bg-white rounded-3xl border border-[#2B1D16]/10 shadow-sm overflow-hidden flex flex-col h-[600px]">
                <div className="p-4 bg-[#162A45] text-white flex items-center justify-between">
                  <div>
                    <h3 className="font-serif font-bold">
                      {isAdmin
                        ? `Direct: ${
                            studentsList.find((s) => cleanPhone(s.phone) === cleanPhone(selectedThreadPhone))?.name ||
                            'Aluno'
                          }`
                        : 'Direct com Istefany Lima'}
                    </h3>
                    <p className="text-[11px] text-white/70">
                      Envie PDFs, imagens, áudios de pronúncia e acompanhe suas notas (Escala Americana).
                    </p>
                  </div>
                </div>

                <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#F8F5F1]/60">
                  {messages
                    .filter((m) => {
                      const target = isAdmin ? selectedThreadPhone : cleanPhone(currentUser.phone);
                      return cleanPhone(m.threadPhone) === cleanPhone(target);
                    })
                    .map((m) => {
                      const isMine = m.senderRole === currentUser.role;
                      const american = m.grade !== null ? getAmericanGrade(m.grade) : null;

                      return (
                        <div
                          key={m.id}
                          className={`flex flex-col max-w-[82%] ${
                            isMine ? 'ml-auto items-end' : 'mr-auto items-start'
                          }`}
                        >
                          <span className="text-[11px] font-semibold text-[#2B1D16]/60 mb-1">
                            {m.senderName}
                          </span>
                          <div
                            className={`p-4 rounded-2xl shadow-sm space-y-2.5 ${
                              isMine
                                ? 'bg-[#162A45] text-white rounded-tr-none'
                                : 'bg-white text-[#2B1D16] border border-[#2B1D16]/10 rounded-tl-none'
                            }`}
                          >
                            {m.text && <p className="text-sm leading-relaxed">{m.text}</p>}

                            {m.attachment && (
                              <div
                                className={`flex items-center gap-2.5 p-2.5 rounded-xl text-xs font-semibold ${
                                  isMine ? 'bg-white/10 text-white' : 'bg-[#F8F5F1] text-[#162A45]'
                                }`}
                              >
                                {m.attachment.type === 'audio' ? (
                                  <Volume2 className="w-4 h-4 shrink-0" />
                                ) : m.attachment.type === 'image' ? (
                                  <ImageIcon className="w-4 h-4 shrink-0" />
                                ) : (
                                  <FileText className="w-4 h-4 shrink-0" />
                                )}
                                <span className="truncate">{m.attachment.name}</span>
                              </div>
                            )}

                            {m.grade !== null && american && (
                              <div className="p-3 rounded-xl bg-white text-[#2B1D16] border border-[#2B1D16]/15 space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-[#162A45]">
                                    Nota: {Number(m.grade).toFixed(1)} / 10
                                  </span>
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${american.color}`}
                                  >
                                    US Grade: {american.letter} ({american.label})
                                  </span>
                                </div>
                                {m.feedback && (
                                  <p className="text-xs text-[#2B1D16]/80 pt-1">{m.feedback}</p>
                                )}
                              </div>
                            )}

                            {isAdmin && m.senderRole === 'student' && (
                              <div className="pt-1">
                                {gradingMsgId === m.id ? (
                                  <div className="p-3 rounded-xl bg-[#F8F5F1] text-[#2B1D16] space-y-2 mt-2">
                                    <div className="flex items-center gap-2">
                                      <label className="text-xs font-bold">Nota (0-10):</label>
                                      <input
                                        type="number"
                                        step="0.1"
                                        min="0"
                                        max="10"
                                        value={gradeValue}
                                        onChange={(e) => setGradeValue(e.target.value)}
                                        className="w-20 px-2 py-1 rounded border text-xs"
                                      />
                                      <span className="text-xs font-bold text-[#5E1B28]">
                                        = {getAmericanGrade(gradeValue).letter}
                                      </span>
                                    </div>
                                    <input
                                      type="text"
                                      placeholder="Observação / feedback..."
                                      value={gradeFeedback}
                                      onChange={(e) => setGradeFeedback(e.target.value)}
                                      className="w-full px-2.5 py-1.5 rounded border text-xs"
                                    />
                                    <div className="flex gap-2">
                                      <button
                                        onClick={() => handleSaveGrade(m.id)}
                                        className="px-3 py-1 rounded bg-[#5E1B28] text-white text-xs font-bold"
                                      >
                                        Salvar Nota
                                      </button>
                                      <button
                                        onClick={() => setGradingMsgId(null)}
                                        className="px-3 py-1 rounded bg-stone-200 text-xs"
                                      >
                                        Cancelar
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => {
                                      setGradingMsgId(m.id);
                                      setGradeValue(m.grade !== null ? String(m.grade) : '9.5');
                                      setGradeFeedback(m.feedback || '');
                                    }}
                                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5E1B28] hover:underline"
                                  >
                                    <Award className="w-3.5 h-3.5" />
                                    {m.grade !== null ? 'Editar Nota / Feedback' : 'Avaliar Atividade (Nota 0-10)'}
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>

                <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-[#2B1D16]/10 space-y-2">
                  {msgAttachment && (
                    <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#F8F5F1] text-xs font-semibold text-[#162A45]">
                      <span>Anexo: {msgAttachment.name}</span>
                      <button
                        type="button"
                        onClick={() => setMsgAttachment(null)}
                        className="text-[#5E1B28] font-bold"
                      >
                        Remover
                      </button>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <label className="p-2.5 rounded-full bg-[#F8F5F1] hover:bg-stone-200 text-[#162A45] cursor-pointer transition">
                      <Paperclip className="w-4 h-4" />
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.mp3,.wav"
                        onChange={handleFileAttach}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={handleToggleRecording}
                      className={`p-2.5 rounded-full transition ${
                        isRecording
                          ? 'bg-[#5E1B28] text-white animate-pulse'
                          : 'bg-[#F8F5F1] hover:bg-stone-200 text-[#162A45]'
                      }`}
                      title={isRecording ? 'Parar gravação' : 'Gravar áudio'}
                    >
                      {isRecording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </button>

                    <input
                      type="text"
                      placeholder="Escreva sua mensagem ou observação..."
                      value={msgText}
                      onChange={(e) => setMsgText(e.target.value)}
                      className="flex-1 px-4 py-2.5 rounded-full bg-[#F8F5F1] text-sm focus:outline-none"
                    />

                    <button
                      type="submit"
                      className="p-2.5 rounded-full bg-[#162A45] hover:bg-[#5E1B28] text-white transition"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            ABA 6: PAINEL DE ANIVERSÁRIOS (EXCLUSIVO PROFESSORA)
           ==================================================================== */}
        {activeTab === 'birthdays' && isAdmin && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#162A45]">Painel de Aniversariantes</h2>
              <p className="text-sm text-[#2B1D16]/70">
                Acompanhe os aniversários dos alunos para enviar uma mensagem especial.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {upcomingBirthdays.map((st) => (
                <div
                  key={st.id}
                  className={`p-6 rounded-3xl border shadow-sm space-y-3 ${
                    st.isToday
                      ? 'bg-[#162A45] text-white border-[#5E1B28]'
                      : 'bg-white text-[#2B1D16] border-[#2B1D16]/10'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        st.isToday
                          ? 'bg-[#5E1B28] text-white'
                          : st.isThisMonth
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-[#F8F5F1] text-[#2B1D16]/70'
                      }`}
                    >
                      {st.isToday
                        ? '🎉 Aniversariante de Hoje!'
                        : `Dia ${String(st.birthDay).padStart(2, '0')}/${String(st.birthMonth).padStart(2, '0')}`}
                    </span>
                    <Gift className={`w-5 h-5 ${st.isToday ? 'text-amber-300' : 'text-[#5E1B28]'}`} />
                  </div>

                  <div>
                    <h3 className="font-serif text-xl font-bold">{st.name}</h3>
                    <p className={`text-xs ${st.isToday ? 'text-white/75' : 'text-[#2B1D16]/60'}`}>
                      {formatPhone(st.phone)}
                    </p>
                  </div>

                  {isAdmin && (
                    <a
                      href={`https://wa.me/55${cleanPhone(st.phone)}?text=${encodeURIComponent(
                        `Happy Birthday, ${st.name.split(' ')[0]}! 🎉 Desejo um novo ciclo incrível, cheio de conquistas e muito inglês! — Teacher Istefany Lima`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition ${
                        st.isToday
                          ? 'bg-white text-[#162A45] hover:bg-stone-100'
                          : 'bg-[#5E1B28] text-white hover:bg-[#47131D]'
                      }`}
                    >
                      Enviar Parabéns no WhatsApp <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ====================================================================
            ABA 7: POLÍTICAS, DIRETRIZES & REGISTRO DE ACEITE
           ==================================================================== */}
        {activeTab === 'policies' && (
          <div className="grid lg:grid-cols-12 gap-8">
            <div className={isAdmin ? 'lg:col-span-7 space-y-5' : 'lg:col-span-12 max-w-4xl space-y-5'}>
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#162A45]">
                  Diretrizes, Políticas de Cancelamento & Créditos
                </h2>
                <p className="text-sm text-[#2B1D16]/70">
                  Consulte a qualquer momento as regras de funcionamento das aulas individuais e em grupo.
                </p>
              </div>

              <div className="space-y-4">
                {POLICIES_LIST.map((pol, i) => (
                  <div
                    key={i}
                    className="bg-white p-6 rounded-3xl border border-[#2B1D16]/10 shadow-sm space-y-2"
                  >
                    <h3 className="font-serif text-lg font-bold text-[#5E1B28]">{pol.title}</h3>
                    <p className="text-sm text-[#2B1D16]/85 leading-relaxed">{pol.text}</p>
                  </div>
                ))}
              </div>

              {!isAdmin && (
                <div className="bg-white p-6 rounded-3xl border-2 border-[#162A45]/20 flex flex-wrap items-center justify-between gap-4">
                  {currentUser.policyAcceptedAt ? (
                    <div className="flex items-center gap-2.5 text-emerald-800 text-sm font-bold">
                      <CheckCircle className="w-5 h-5" />
                      <span>
                        Você leu e concordou com estas políticas em{' '}
                        {new Date(currentUser.policyAcceptedAt).toLocaleString('pt-BR')}.
                      </span>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm font-medium text-[#162A45]">
                        Para liberar seus agendamentos, confirme que leu e concorda com as diretrizes acima.
                      </p>
                      <button
                        onClick={handleAcceptPolicies}
                        className="px-6 py-3 rounded-full bg-[#5E1B28] hover:bg-[#47131D] text-white text-sm font-bold transition"
                      >
                        Li e Concordo com as Políticas
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {isAdmin && (
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-white p-6 rounded-3xl border border-[#2B1D16]/10 shadow-sm space-y-4">
                  <h3 className="font-serif text-xl font-bold text-[#162A45] flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-[#5E1B28]" />
                    Registro de Aceite dos Alunos
                  </h3>
                  <p className="text-xs text-[#2B1D16]/70">
                    Acompanhe quem já leu e confirmou as diretrizes das aulas.
                  </p>

                  <div className="space-y-3">
                    {studentsList.map((st) => (
                      <div
                        key={st.id}
                        className="p-3.5 rounded-2xl bg-[#F8F5F1] border border-[#2B1D16]/10 flex items-center justify-between gap-2"
                      >
                        <div>
                          <p className="font-bold text-sm text-[#162A45]">{st.name}</p>
                          <p className="text-xs text-[#2B1D16]/60">{formatPhone(st.phone)}</p>
                        </div>

                        {st.policyAcceptedAt ? (
                          <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold text-right">
                            Aceito em {formatDateBR(st.policyAcceptedAt)}
                          </span>
                        ) : (
                          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                            Aguardando Aceite
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
