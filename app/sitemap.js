export default function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://virtusaiworld.com";

  return [
    "",
    "/install",
    "/resources",
    "/resources/how-to-respond-to-we-need-to-talk",
    "/resources/how-to-ask-your-manager-which-task-comes-first",
    "/resources/how-to-respond-to-vague-feedback-at-work",
    "/resources/how-to-ask-for-help-at-work-before-a-deadline-slips",
    "/resources/what-to-say-when-youre-interrupted-in-a-meeting",
    "/resources/what-to-say-when-you-dont-know-the-answer-in-a-meeting",
    "/resources/what-to-say-when-someone-takes-credit-for-your-work",
    "/resources/how-to-follow-up-when-a-coworker-doesnt-reply",
    "/resources/what-to-say-when-instructions-at-work-are-unclear",
    "/resources/what-to-say-when-you-change-your-mind-at-work",
    "/resources/what-to-say-when-a-coworker-makes-a-joke-at-your-expense",
    "/resources/what-to-say-when-you-receive-a-frustrating-work-email",
    "/pricing",
    "/privacy",
    "/terms",
    "/legal",
    "/support",
    "/login",
    "/upgrade",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));
}
