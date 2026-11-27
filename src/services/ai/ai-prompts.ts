export function buildPrivateSummaryPrompt(noteContent: string, contextNotes: string[]): string {
  const packedContext =
    contextNotes.length > 0
      ? `Recent private context:\n${contextNotes.slice(0, 3).join('\n---\n')}\n\n`
      : '';

  return `${packedContext}Analyze this personal wedding note and extract a concise summary, preferences, priorities, and budget or planning constraints.
Return ONLY valid JSON with keys: summary (string), preferences (string[]), priorities (string[]), constraints (string[]).

Note:
${noteContent}`;
}

export function buildPrivateChatPrompt(
  userMessage: string,
  recentHistory: Array<{ role: 'user' | 'assistant'; content: string }>
): string {
  const historyBlock = recentHistory
    .slice(-4)
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
    .join('\n');

  return `You are a private, on-device wedding planning assistant. Keep answers concise, warm, and practical.
${historyBlock ? `\nConversation context:\n${historyBlock}\n` : ''}
User: ${userMessage}
Assistant:`;
}

export function buildSharedBudgetPrompt(input: {
  totalBudget: number;
  totalAllocated: number;
  totalSpent: number;
  guestTarget: number;
  categories: Array<{ name: string; allocated: number; spent: number }>;
}): string {
  return `You are a collaborative wedding budget advisor. Use ONLY the shared figures provided below. Do not invent vendor prices or external numbers.
Return ONLY valid JSON matching:
{
  "summary": string,
  "total_budget": number,
  "total_allocated": number,
  "remaining": number,
  "recommendations": [{ "category": string, "action": string }],
  "warnings": string[],
  "next_actions": string[]
}

Shared Wedding Data (IDR):
- Total Budget: ${input.totalBudget}
- Total Allocated: ${input.totalAllocated}
- Total Spent: ${input.totalSpent}
- Guest Target: ${input.guestTarget}
- Categories: ${JSON.stringify(input.categories)}`;
}

export function buildVendorComparisonPrompt(input: {
  guestTarget: number;
  vendors: Array<{
    name: string;
    category: string;
    packageName: string;
    price: number;
    additionalCosts: number;
    features: string[];
    notes: string;
  }>;
}): string {
  return `Compare ONLY the wedding vendor quotations provided below. Do NOT invent vendor ratings, reviews, or availability.
Return ONLY valid JSON matching:
{
  "summary": string,
  "trade_offs": string[],
  "questions_for_vendors": string[],
  "next_actions": string[]
}

Guest Target: ${input.guestTarget}
Vendors: ${JSON.stringify(input.vendors)}`;
}
