'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sparkles, ArrowRight, Send, Bot, User, Loader2, Lightbulb } from 'lucide-react';
import { useAppData } from '@/providers/AppDataProvider';
import { useI18n } from '@/lib/i18n';

interface AssistantPanelProps {
  insights: string[];
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  context?: string;
}

function getSmartResponse(
  input: string,
  data: {
    patients: { length: number; active: number };
    doctors: { length: number; available: number };
    appointments: { length: number; scheduled: number; completed: number; inProgress: number };
    departments: { name: string; beds_total: number; beds_occupied: number; patient_count: number }[];
  }
): { answer: string; context: string } {
  const lower = input.toLowerCase();
  const totalBeds = data.departments.reduce((s, d) => s + d.beds_total, 0);
  const occupiedBeds = data.departments.reduce((s, d) => s + d.beds_occupied, 0);
  const occupancyPct = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

  // Staff / Nurse / Doctor queries
  if (lower.includes('staff') || lower.includes('nurse') || lower.includes('doctor') || lower.includes('physician')) {
    const available = data.doctors.available;
    const total = data.doctors.length;
    return {
      answer: `Currently ${available} of ${total} doctors are available. ${
        available < total * 0.5
          ? '⚠️ This is below the 50% threshold — consider contacting on-call physicians.'
          : '✅ Coverage looks healthy right now.'
      } Based on current patient volume (${data.patients.active} active patients), the recommended nurse-to-patient ratio is 1:6. ${total > 0 ? `Each doctor handles an average of ${Math.round(data.patients.active / total)} patients.` : ''}`,
      context: 'Based on real-time department data',
    };
  }

  // Revenue / Money
  if (lower.includes('revenue') || lower.includes('money') || lower.includes('income') || lower.includes('financial')) {
    return {
      answer: `Revenue analysis based on current data:\n\n📊 **Appointment Pipeline:** ${data.appointments.scheduled} scheduled, ${data.appointments.completed} completed, ${data.appointments.inProgress} in progress.\n\n💡 **Recommendations:**\n1. The ${data.departments[0]?.name || 'highest-volume'} department has the most patients (${data.departments[0]?.patient_count || 0}) — ensure billing is up to date.\n2. Completed appointments generate immediate revenue — follow up on pending ones.\n3. Consider upselling preventive care packages for follow-up appointments.`,
      context: 'Revenue estimated from appointment data',
    };
  }

  // Patient queries
  if (lower.includes('patient') || lower.includes('volume') || lower.includes('admission')) {
    const mostOccupiedDept = [...data.departments].sort((a, b) => b.beds_occupied / b.beds_total - a.beds_occupied / a.beds_total)[0];
    return {
      answer: `Patient Overview:\n\n👥 **Total:** ${data.patients.length} registered patients (${data.patients.active} active)\n📈 **Appointments:** ${data.appointments.length} total\n\n🏥 **Most Pressured Department:** ${mostOccupiedDept?.name || 'N/A'} — ${Math.round(((mostOccupiedDept?.beds_occupied || 0) / (mostOccupiedDept?.beds_total || 1)) * 100)}% bed occupancy.\n\n💡 **Recommendations:**\n1. Route new admissions to departments with lower occupancy.\n2. Consider early discharge protocols for stable patients.\n3. Peak hours are typically 10 AM — 2 PM; schedule non-urgent visits outside this window.`,
      context: 'Based on live patient and department data',
    };
  }

  // Bed / Capacity / Occupancy
  if (lower.includes('bed') || lower.includes('capacity') || lower.includes('occupancy')) {
    const deptBreakdown = data.departments
      .map((d) => `${d.name}: ${d.beds_occupied}/${d.beds_total} (${Math.round((d.beds_occupied / d.beds_total) * 100)}%)`)
      .join('\n');
    return {
      answer: `🛏️ **Bed Occupancy Report:** ${occupancyPct}% overall (${occupiedBeds}/${totalBeds} beds)\n\n${deptBreakdown}\n\n💡 **Action Items:**\n${data.departments
        .filter((d) => d.beds_occupied / d.beds_total > 0.8)
        .map((d) => `⚠️ ${d.name} is at ${Math.round((d.beds_occupied / d.beds_total) * 100)}% — consider overflow protocols`)
        .join('\n') || '✅ No departments are critically overloaded.'}`,
      context: 'Real-time bed occupancy data',
    };
  }

  // Schedule / Appointment
  if (lower.includes('schedule') || lower.includes('appointment') || lower.includes('booking')) {
    return {
      answer: `📅 **Appointment Summary:**\n\n• Scheduled: ${data.appointments.scheduled}\n• In Progress: ${data.appointments.inProgress}\n• Completed: ${data.appointments.completed}\n\n💡 **Optimization Tips:**\n1. Stagger appointment times to reduce wait times — aim for 15-min gaps.\n2. Block 2-hour windows for complex consultations.\n3. Use the booking form to pre-fill common fields and reduce no-shows by 25%.\n4. Consider automated reminders for tomorrow's ${data.appointments.scheduled} scheduled appointments.`,
      context: 'Based on current appointment data',
    };
  }

  // Department
  if (lower.includes('department') || lower.includes('dept') || lower.includes('unit')) {
    const sorted = [...data.departments].sort((a, b) => b.patient_count - a.patient_count);
    return {
      answer: `🏥 **Department Overview:**\n\n${sorted.map((d, i) => `${i + 1}. **${d.name}**: ${d.patient_count} patients, ${d.beds_occupied}/${d.beds_total} beds`).join('\n')}\n\n💡 **Insights:**\n• ${sorted[0]?.name} has the highest patient load — ensure staffing is adequate.\n• Total capacity: ${totalBeds} beds, ${occupiedBeds} occupied (${occupancyPct}%)\n• Consider inter-department transfers for load balancing.`,
      context: 'Department-by-department analysis',
    };
  }

  // Quick commands
  if (lower.includes('help') || lower.includes('what can you')) {
    return {
      answer: `I'm your MedPulse AI Assistant! I analyze real-time data to help you make decisions. Try asking about:\n\n🏥 **Departments** — overview and load balancing\n👥 **Patients** — volume and flow analysis\n👨‍⚕️ **Staff/Doctors** — availability and coverage\n🛏️ **Beds/Capacity** — occupancy reports\n💰 **Revenue** — financial insights\n📅 **Appointments** — scheduling optimization\n\nI use live data from your dashboard, so answers are always current!`,
      context: 'Assistant capabilities',
    };
  }

  // Default
  return {
    answer: `I understand you're asking about "${input}". Let me share what I can see from the current dashboard data:\n\n📊 **Quick Stats:**\n• ${data.patients.active} active patients out of ${data.patients.length} total\n• ${data.doctors.available}/${data.doctors.length} doctors available\n• ${occupancyPct}% bed occupancy across ${data.departments.length} departments\n• ${data.appointments.scheduled + data.appointments.inProgress} active appointments\n\n💡 **Try asking specifically about:**\n• "What's the bed occupancy?"\n• "How are the departments doing?"\n• "Staff availability"\n• "Revenue insights"\n• "Appointment optimization"`,
    context: 'Dashboard overview',
  };
}

export function AssistantPanel({ insights }: AssistantPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showInsights, setShowInsights] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { patients, doctors, appointments, departments } = useAppData();
  const { t } = useI18n();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const contextData = {
    patients: {
      length: patients.length,
      active: patients.filter((p) => p.status === 'active').length,
    },
    doctors: {
      length: doctors.length,
      available: doctors.filter((d) => d.status === 'available').length,
    },
    appointments: {
      length: appointments.length,
      scheduled: appointments.filter((a) => a.status === 'scheduled').length,
      completed: appointments.filter((a) => a.status === 'completed').length,
      inProgress: appointments.filter((a) => a.status === 'in-progress').length,
    },
    departments: departments.map((d) => ({
      name: d.name,
      beds_total: d.beds_total,
      beds_occupied: d.beds_occupied,
      patient_count: d.patient_count,
    })),
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: input.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);
    setShowInsights(false);

    // Try API first, fall back to local rule engine
    let answer: string;
    let contextStr: string;
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input.trim(), context: {
          totalPatients: contextData.patients.active,
          doctorsOnDuty: contextData.doctors.available,
          occupiedBeds: contextData.departments.reduce((s, d) => s + d.beds_occupied, 0),
          totalBeds: contextData.departments.reduce((s, d) => s + d.beds_total, 0),
          revenue: 9800,
          totalAppointments: contextData.appointments.length,
          inProgress: contextData.appointments.inProgress,
          departments: contextData.departments.map(d => d.name),
        }}),
      });
      const data = await res.json();
      answer = data.reply || 'I could not process that request.';
      contextStr = data.source === 'openai' ? 'Powered by OpenAI' : 'Based on live dashboard data';
    } catch {
      const local = getSmartResponse(input, contextData);
      answer = local.answer;
      contextStr = local.context;
    }

    const assistantMessage: Message = {
      id: `msg-${Date.now() + 1}`,
      role: 'assistant',
      content: answer,
      context: contextStr,
    };

    setMessages((prev) => [...prev, assistantMessage]);
    setIsTyping(false);
  };

  return (
    <Card className="backdrop-blur-sm bg-blue-50/80 dark:bg-slate-900/60 border-slate-200/50 dark:border-slate-700/50 shadow-lg flex flex-col h-[480px]">
      <div className="p-4 border-b border-blue-100/70 dark:border-blue-800/40">
        <div className="flex items-center gap-2 text-blue-700 dark:text-blue-200">
          <Sparkles className="h-5 w-5" />
          <h3 className="text-lg font-semibold">{t.aiAssistant}</h3>
          <span className="ml-auto flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            {t.contextAware}
          </span>
        </div>
      </div>

      {/* Messages / Insights area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <AnimatePresence mode="wait">
          {showInsights && messages.length === 0 && (
            <motion.div
              key="insights"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-2"
            >
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Smart Suggestions
              </p>
              {insights.map((insight, index) => (
                <motion.div
                  key={`insight-${index}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="rounded-lg border border-blue-100/70 dark:border-blue-800/40 bg-white/70 dark:bg-slate-900/40 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors flex items-start gap-2"
                  onClick={() => {
                    setInput(insight);
                    setShowInsights(false);
                  }}
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />
                  {insight}
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {messages.map((message) => (
          <motion.div
            key={message.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex gap-2 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.role === 'assistant' && (
              <div className="h-7 w-7 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center shrink-0">
                <Bot className="w-3.5 h-3.5 text-blue-600 dark:text-blue-300" />
              </div>
            )}
            <div className="max-w-[80%] space-y-1">
              <div
                className={`rounded-xl px-3 py-2 text-sm whitespace-pre-line ${
                  message.role === 'user'
                    ? 'bg-primary text-white'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {message.content}
              </div>
              {message.context && (
                <p className="text-[10px] text-slate-400 dark:text-slate-500 italic pl-1">
                  ℹ️ {message.context}
                </p>
              )}
            </div>
            {message.role === 'user' && (
              <div className="h-7 w-7 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center shrink-0">
                <User className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
              </div>
            )}
          </motion.div>
        ))}

        {isTyping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-2"
          >
            <div className="h-7 w-7 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center shrink-0">
              <Bot className="w-3.5 h-3.5 text-blue-600 dark:text-blue-300" />
            </div>
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 flex items-center gap-1">
              <Loader2 className="w-3.5 h-3.5 text-blue-500 animate-spin" />
              <span className="text-xs text-slate-500">{t.analyzingData}</span>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="p-3 border-t border-blue-100/70 dark:border-blue-800/40">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex gap-2"
        >
          <Input
            placeholder={t.askAboutOps}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="bg-white/80 dark:bg-slate-800/80 border-blue-100 dark:border-blue-800/40"
            disabled={isTyping}
          />
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || isTyping}
            className="shrink-0"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </Card>
  );
}
