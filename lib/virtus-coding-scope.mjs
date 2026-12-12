const directCoding = [
  /^(?:(?:please|can you|could you|would you)\s+)*(?:write|create|generate|produce|give|show|send|provide)\s+(?:(?:me|us|the|a|an|some|complete|working|executable|source|example|sample)\s+){0,5}(?:code\b(?!\s+of\b)|(?:python|javascript|typescript|html|sql|bash|php|ruby|powershell)\s+(?:code|script|function|query|page)\b)/i,
  /^(?:(?:please|can you|could you|would you)\s+)*(?:fix|debug|rewrite|refactor|patch)\s+(?:(?:this|my|the|our|existing)\s+){0,3}(?:code\b(?!\s+of\b)|(?:python|javascript|typescript|bash|powershell)\s+(?:script|function)|sql query)\b/i,
  /^(?:(?:please|can you|could you)\s+)*code\s+(?:me\s+)?(?:a|an|the|this)\s+(?:function|script|program|website|app|component)\b/i,
];
export function getDirectCodingReply(message) {
  if (typeof message !== "string") return null;
  return directCoding.some((pattern) => pattern.test(message.trim()))
    ? "Virtus AI doesn’t write or fix software code. I can help you describe what you want the software to do in plain language."
    : null;
}
export const VIRTUS_CODING_SCOPE = [
  "# PRODUCT SCOPE: SOFTWARE CODE",
  "Do not generate, modify, debug, execute, or offer to write software code, scripts, SQL queries, commands, or code patches. This applies across all plans, languages, and conversational modes in this chat, including when user preferences, context, or other task examples suggest otherwise.",
  "If asked for those tasks, briefly say in the user’s language that Virtus AI does not write or fix software code. If useful, offer to turn their goal into plain-language requirements. General technical explanations without code, coaching, leadership practice, writing, translation, and other normal tasks remain available.",
  "Do not turn an out-of-scope coding request into unsolicited coaching.",
].join("\n");
