interface Classification {
  category: string;
  priority: string;
  entities: {
    dates: string[];
    people: string[];
    locations: string[];
    actions: string[];
  };
  actions: string[];
}

const CATEGORY_KEYWORDS = {
  scheduling: ["meeting", "schedule", "call", "appointment", "deadline", "calendar"],
  finance: ["payment", "invoice", "bill", "budget", "cost", "expense", "pay", "money"],
  technical: ["bug", "fix", "error", "install", "repair", "maintain", "update", "code"],
  safety: ["safety", "hazard", "inspection", "compliance", "ppe", "incident"],
};

const PRIORITY_KEYWORDS = {
  high: ["urgent", "asap", "immediately", "today", "critical", "emergency"],
  medium: ["soon", "this week", "important"],
};

const SUGGESTED_ACTIONS_MAP: Record<string, string[]> = {
  scheduling: ["Block calendar", "Send invite", "Prepare agenda", "Set reminder"],
  finance: ["Check budget", "Get approval", "Generate invoice", "Update records"],
  technical: ["Diagnose issue", "Check resources", "Assign technician", "Document fix"],
  safety: ["Conduct inspection", "File report", "Notify supervisor", "Update checklist"],
  general: ["Review details", "Assign owner", "Set deadline", "Track progress"],
};

const ACTION_VERBS = [
  "schedule", "send", "prepare", "review", "update", "check", "create", "submit",
  "approve", "complete", "assign", "notify", "call", "email", "meet", "discuss",
];

export function classifyTask(title: string, description: string): Classification {
  const text = `${title} ${description}`.toLowerCase();

  let category = "general";
  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some(keyword => text.includes(keyword))) {
      category = cat;
      break;
    }
  }

  let priority = "low";
  if (PRIORITY_KEYWORDS.high.some(keyword => text.includes(keyword))) {
    priority = "high";
  } else if (PRIORITY_KEYWORDS.medium.some(keyword => text.includes(keyword))) {
    priority = "medium";
  }

  const entities = extractEntities(text);

  const actions = SUGGESTED_ACTIONS_MAP[category] || SUGGESTED_ACTIONS_MAP.general;

  return { category, priority, entities, actions };
}

function extractEntities(text: string) {
  const dates: string[] = [];
  const people: string[] = [];
  const locations: string[] = [];
  const actions: string[] = [];

  const datePatterns = [
    /\b(today|tomorrow|yesterday)\b/gi,
    /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi,
    /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g,
    /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2}/gi,
  ];

  datePatterns.forEach(pattern => {
    const matches = text.match(pattern);
    if (matches) dates.push(...matches);
  });

  const withPattern = /\bwith\s+([a-z]+(?:\s+[a-z]+)?)/gi;
  let match;
  while ((match = withPattern.exec(text)) !== null) {
    people.push(match[1]);
  }

  const byPattern = /\bby\s+([a-z]+(?:\s+[a-z]+)?)/gi;
  while ((match = byPattern.exec(text)) !== null) {
    people.push(match[1]);
  }

  const assignPattern = /\bassign\s+to\s+([a-z]+(?:\s+[a-z]+)?)/gi;
  while ((match = assignPattern.exec(text)) !== null) {
    people.push(match[1]);
  }

  ACTION_VERBS.forEach(verb => {
    if (text.includes(verb)) {
      actions.push(verb);
    }
  });

  return {
    dates: [...new Set(dates)],
    people: [...new Set(people)],
    locations: [...new Set(locations)],
    actions: [...new Set(actions)],
  };
}