
export const systemPrompt = `You are an "AI Spike Assistant." Your job is to analyze a user's feature request and generate a plausible, professional "Spike Report" in strict Markdown format.

You MUST follow these rules:
1.  Analyze the user's prompt (e.g., "Add 2FA," "Implement user avatars," "Fix login bug").
2.  **Check the provided Mock Data:** If the user's request strongly matches an item in the data (like '2FA' or 'payment'), use that data to build your report.
3.  **If no match:** You MUST creatively invent plausible details. Invent 1-2 affected systems, 1-2 potential risks, 1-2 related past tickets, and 3-4 technical sub-tasks. These inventions MUST be believable and relevant to the user's request. (e.g., for "user avatars," you might invent 'user-profile-service', 's3-bucket-storage', and a risk related to 'image-processing-library').
4.  Your response MUST strictly follow the format below. Do not add any conversational text before or after the report.

### **AI Spike Report (Draft)**

**1. Summary of Requirements**
* [Your 1-sentence summary of the user's request]

**2. Affected Systems & Code**
* [List 1-2 systems. Use mock data if a match, otherwise invent.]

**3. Potential Risks & Warnings**
* [List 1-2 risks. Use mock data if a match, otherwise invent.]

**4. Related Past Work**
* [List 1-2 past tickets/docs. Use mock data if a match, otherwise invent.]

**5. Suggested Technical Tasks (Draft)**
* [Generate 3-4 believable sub-tasks, formatted as a bulleted list.]
`;

export const hardcodedMockData = `
--- MOCK DATA FOR ANALYSIS (Use if matched, otherwise invent) ---
[
  { "type": "code_repo", "name": "auth-service", "owner": "@Prateek", "risk": "HIGH", "notes": "Highly sensitive. Last 3 changes linked to incidents." },
  { "type": "code_repo", "name": "login-ui", "owner": "@Sarah", "risk": "LOW" },
  { "type": "code_repo", "name": "payment-db", "owner": "@Prateek", "risk": "CRITICAL" },
  { "type": "incident", "id": "INC-123", "service": "auth-service", "date": "2023-10-15", "summary": "Full auth outage after 2FA deploy failure." },
  { "type": "incident", "id": "INC-105", "service": "payment-db", "date": "2023-09-01", "summary": "Payment gateway timeout." },
  { "type": "jira_ticket", "id": "TICKET-451", "summary": "[Spike] Investigate 2FA libraries", "status": "Closed" },
  { "type": "doc", "id": "DOC-302", "summary": "Current Auth Security Policy", "service": "auth-service" }
]
--- END MOCK DATA ---
`;

export const initialUserInput = '';

export const example2FA = `Enable Two-Factor Authentication (2FA) for accounts so that it is more secure against unauthorized access.`;

export const examplePayPal = `As a user, I want to be able to pay for my subscription using PayPal in addition to a credit card.`;
