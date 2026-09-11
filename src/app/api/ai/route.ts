import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/ai
 * AI Assistant endpoint — answers questions about hospital operations.
 * Uses OpenAI API if OPENAI_API_KEY is set, otherwise falls back to smart rule engine.
 */

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

// Smart rule-based fallback when OpenAI is not configured
function ruleBasedResponse(question: string, context: Record<string, any>): string {
  const q = question.toLowerCase();

  // Bed occupancy
  if (q.includes('bed') || q.includes('occupancy')) {
    const totalBeds = context.totalBeds || 108;
    const occupied = context.occupiedBeds || 76;
    const rate = Math.round((occupied / totalBeds) * 100);
    return `Current bed occupancy is ${rate}% (${occupied}/${totalBeds} beds). ${rate > 80 ? '⚠️ This is above the 80% threshold — consider expanding capacity or discharging stable patients.' : 'This is within normal operating range.'}`;
  }

  // Revenue
  if (q.includes('revenue') || q.includes('income') || q.includes('financial')) {
    const revenue = context.revenue || 9800;
    return `Current period revenue is $${revenue.toLocaleString()}. ${context.revenueChange ? `This is ${context.revenueChange > 0 ? 'up' : 'down'} ${Math.abs(context.revenueChange)}% from the previous period.` : 'Revenue trends can be analyzed in the Analytics dashboard.'}`;
  }

  // Patients
  if (q.includes('patient') || q.includes('how many')) {
    const patients = context.totalPatients || 5;
    return `There are currently ${patients} active patients in the system. ${patients > 20 ? 'Patient volume is high — ensure adequate staffing.' : 'Patient volume is manageable.'}`;
  }

  // Staff / doctors
  if (q.includes('doctor') || q.includes('staff') || q.includes('coverage')) {
    const doctors = context.doctorsOnDuty || 5;
    return `There are ${doctors} doctors currently on duty. ${doctors < 3 ? '⚠️ Low staffing — consider calling in additional doctors.' : 'Staffing levels are adequate for current patient volume.'}`;
  }

  // Scheduling
  if (q.includes('schedule') || q.includes('appointment')) {
    const appointments = context.totalAppointments || 7;
    const inProgress = context.inProgress || 1;
    return `There are ${appointments} appointments today, with ${inProgress} currently in progress. ${appointments > 10 ? 'Schedule is heavy — expect longer wait times.' : 'Schedule is manageable.'}`;
  }

  // Department
  if (q.includes('department') || q.includes('which')) {
    const departments = context.departments || ['Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 'General Medicine'];
    return `The hospital has ${departments.length} departments: ${departments.join(', ')}. For detailed department analytics, check the Analytics dashboard.`;
  }

  // General operations
  if (q.includes('operations') || q.includes('how') || q.includes('overview')) {
    return `Here's the current operations overview:\n• ${context.totalPatients || 5} active patients\n• ${context.doctorsOnDuty || 5} doctors on duty\n• ${context.occupiedBeds || 76}/${context.totalBeds || 108} beds occupied\n• $${(context.revenue || 9800).toLocaleString()} revenue\n\nFor detailed analytics, visit the Analytics dashboard.`;
  }

  // Default
  return `I can help you with information about:\n• Bed occupancy and capacity\n• Revenue and financial trends\n• Patient statistics\n• Staff and doctor coverage\n• Appointment scheduling\n• Department analytics\n\nTry asking something specific like "How is the bed occupancy?" or "What are the revenue trends?"`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, context } = body;

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    // Try OpenAI first if API key is configured
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      try {
        const systemPrompt = `You are MedPulse AI, a helpful assistant for a hospital operations dashboard. You have access to the following real-time data:
- Total patients: ${context?.totalPatients || 'unknown'}
- Doctors on duty: ${context?.doctorsOnDuty || 'unknown'}
- Bed occupancy: ${context?.occupiedBeds || '?'}/${context?.totalBeds || '?'}
- Revenue: $${context?.revenue || '?'}
- Active appointments: ${context?.totalAppointments || '?'}

Provide concise, helpful answers about hospital operations. Use the data above when relevant. Keep responses under 3 sentences unless more detail is needed.`;

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: message },
            ],
            max_tokens: 200,
            temperature: 0.7,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const reply = data.choices?.[0]?.message?.content;
          if (reply) {
            return NextResponse.json({ reply, source: 'openai' });
          }
        }
      } catch {
        // OpenAI failed — fall through to rule engine
      }
    }

    // Fall back to smart rule engine
    const reply = ruleBasedResponse(message, context || {});
    return NextResponse.json({ reply, source: 'rule-engine' });
  } catch {
    return NextResponse.json({ error: 'Failed to process request' }, { status: 500 });
  }
}
