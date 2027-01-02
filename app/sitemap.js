export default function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://virtusaiworld.com";

  // Each entry is [path, date the page content last changed]. Update the date when
  // you change a page. When you publish an article, also update "/resources".
  return [
    ["/", "2026-12-22"],
    ["/install", "2026-11-05"],
    ["/resources", "2027-01-02"],
    ["/resources/how-to-respond-to-we-need-to-talk", "2026-12-10"],
    ["/resources/how-to-ask-your-manager-which-task-comes-first", "2026-12-14"],
    ["/resources/how-to-respond-to-vague-feedback-at-work", "2026-12-15"],
    ["/resources/how-to-ask-for-help-at-work-before-a-deadline-slips", "2026-12-16"],
    ["/resources/what-to-say-when-youre-interrupted-in-a-meeting", "2026-12-17"],
    ["/resources/what-to-say-when-you-dont-know-the-answer-in-a-meeting", "2026-12-18"],
    ["/resources/what-to-say-when-someone-takes-credit-for-your-work", "2026-12-19"],
    ["/resources/how-to-follow-up-when-a-coworker-doesnt-reply", "2026-12-20"],
    ["/resources/what-to-say-when-instructions-at-work-are-unclear", "2026-12-21"],
    ["/resources/what-to-say-when-you-change-your-mind-at-work", "2026-12-22"],
    ["/resources/what-to-say-when-a-coworker-makes-a-joke-at-your-expense", "2026-12-23"],
    ["/resources/what-to-say-when-you-receive-a-frustrating-work-email", "2026-12-24"],
    ["/resources/what-to-say-when-a-coworker-asks-you-to-take-on-extra-work", "2026-12-25"],
    ["/resources/what-to-say-when-someone-corrects-you-in-a-meeting", "2026-12-26"],
    ["/resources/what-to-say-after-you-speak-sharply-to-a-coworker", "2026-12-27"],
    ["/resources/what-to-say-when-you-realize-you-made-a-mistake-at-work", "2026-12-30"],
    ["/resources/what-to-say-when-someone-disagrees-with-your-idea-at-work", "2026-12-30"],
    ["/resources/how-to-disagree-with-your-manager-respectfully", "2026-12-30"],
    ["/resources/what-to-say-when-a-coworker-keeps-venting", "2026-12-31"],
    ["/resources/what-to-say-when-a-meeting-ends-without-a-clear-decision", "2027-01-01"],
    ["/resources/what-to-say-when-youre-left-out-of-a-meeting-at-work", "2027-01-02"],
    ["/organizations", "2026-11-08"],
    ["/pricing", "2026-11-05"],
    ["/privacy", "2026-11-01"],
    ["/terms", "2026-10-28"],
    ["/legal", "2026-10-28"],
    ["/support", "2026-10-28"],
  ].map(([route, lastModified]) => ({
    url: `${baseUrl}${route}`,
    lastModified,
  }));
}
