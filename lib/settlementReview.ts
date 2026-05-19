// export type SettlementReviewSeverity = "blocker" | "review" | "watch";

// export type SettlementReviewIssue = {
//   id: string;
//   severity: SettlementReviewSeverity;
//   title: string;
//   why: string;
//   evidence: string;
//   action: string;
// };

// export type SettlementConfidenceResult = {
//   verdict: "Needs human review" | "Use caution" | "Ready to explain";
//   confidenceScore: number;
//   summary: string;
//   issues: SettlementReviewIssue[];
//   walkthroughScript: string[];
// };

// type AnyObject = Record<string, unknown>;

// function asObject(value: unknown): AnyObject {
//   if (value && typeof value === "object") {
//     return value as AnyObject;
//   }

//   return {};
// }

// function readString(value: unknown, keys: string[]): string {
//   const object = asObject(value);

//   for (const key of keys) {
//     const raw = object[key];

//     if (typeof raw === "string") {
//       return raw;
//     }

//     if (raw !== null && raw !== undefined) {
//       return String(raw);
//     }
//   }

//   return "";
// }

// function readNumber(value: unknown, keys: string[]): number | null {
//   const object = asObject(value);

//   for (const key of keys) {
//     const raw = object[key];

//     if (typeof raw === "number" && Number.isFinite(raw)) {
//       return raw;
//     }

//     if (typeof raw === "string") {
//       const parsed = Number(raw);

//       if (Number.isFinite(parsed)) {
//         return parsed;
//       }
//     }
//   }

//   return null;
// }

// function hasValue(value: unknown, key: string): boolean {
//   const object = asObject(value);
//   return object[key] !== null && object[key] !== undefined;
// }

// function containsAny(text: string, phrases: string[]): boolean {
//   const normalized = text.toLowerCase();

//   return phrases.some((phrase) => normalized.includes(phrase.toLowerCase()));
// }

// function money(value: number | null | undefined): string {
//   if (value === null || value === undefined || !Number.isFinite(value)) {
//     return "unknown";
//   }

//   return new Intl.NumberFormat("en-US", {
//     style: "currency",
//     currency: "USD",
//     maximumFractionDigits: 0,
//   }).format(value);
// }

// function dealTypeLabel(dealType: string): string {
//   const labels: Record<string, string> = {
//     flat: "Flat guarantee",
//     percentage_of_gross: "% of gross",
//     percentage_of_net: "% of net",
//     vs: "Vs deal",
//     door: "Door deal",
//   };

//   return labels[dealType] ?? dealType ?? "Unknown deal";
// }

// function shortEvidence(text: string, fallback: string): string {
//   const clean = text.trim();

//   if (!clean) {
//     return fallback;
//   }

//   if (clean.length <= 220) {
//     return clean;
//   }

//   return `${clean.slice(0, 220)}...`;
// }

// export function reviewSettlementConfidence(input: {
//   show?: unknown;
//   artist?: unknown;
//   deal?: unknown;
//   settlement?: unknown;
//   recoups?: unknown[];
//   calc?: unknown;
//   grossSoFar?: number;
//   totalFees?: number;
//   totalExpenses?: number;
// }): SettlementConfidenceResult {
//   const issues: SettlementReviewIssue[] = [];

//   const dealType = readString(input.deal, ["dealType", "deal_type"]);
//   const dealNotes = readString(input.deal, [
//     "dealNotesFreetext",
//     "deal_notes_freetext",
//     "notesFreetext",
//   ]);

//   const settlementStatus = readString(input.settlement, ["status"]);
//   const signoffText = readString(input.settlement, [
//     "signoffText",
//     "signoff_text",
//   ]);
//   const settlementNotes = readString(input.settlement, ["notes"]);

//   const totalToArtist = readNumber(input.settlement, [
//     "totalToArtist",
//     "total_to_artist",
//   ]);

//   const calcObject = asObject(input.calc);
//   const calcSupported = calcObject.supported === true;
//   const calcUnsupported = calcObject.supported === false;

//   const recoupObjects = (input.recoups ?? []).map(asObject);

//   const disputedRecoups = recoupObjects.filter(
//     (recoup) => readString(recoup, ["status"]) === "disputed"
//   );

//   const withdrawnRecoups = recoupObjects.filter(
//     (recoup) => readString(recoup, ["status"]) === "withdrawn"
//   );

//   const marketingRecoups = recoupObjects.filter(
//     (recoup) => readString(recoup, ["category"]) === "marketing"
//   );

//   const isDisputedStatus =
//     settlementStatus === "disputed" ||
//     settlementStatus === "revised" ||
//     hasValue(input.settlement, "disputedAt") ||
//     hasValue(input.settlement, "disputed_at");

//   const isFinalState =
//     settlementStatus === "signed" ||
//     settlementStatus === "finalized" ||
//     settlementStatus === "paid";

//   const positiveSignoff =
//     signoffText.length > 0 &&
//     containsAny(signoffText, [
//       "looks good",
//       "approved",
//       "good to go",
//       "ok to pay",
//       "okay to pay",
//       "signed off",
//       "works for us",
//     ]);

//   if (isDisputedStatus && positiveSignoff) {
//     issues.push({
//       id: "status-signoff-mismatch",
//       severity: "blocker",
//       title: "Status and sign-off language disagree",
//       why:
//         "The structured lifecycle suggests this settlement is disputed, but the artist or agent language sounds positive. This is the exact kind of mismatch that creates follow-up and trust issues.",
//       evidence: shortEvidence(
//         signoffText,
//         "Settlement status is disputed or revised, but sign-off language appears positive."
//       ),
//       action:
//         "Before sending this settlement, I would ask Mariana to confirm whether the dispute is still active, resolved, or simply mislabeled.",
//     });
//   }

//   const unsupportedDealTypes = ["vs", "percentage_of_net", "door"];

//   if (calcUnsupported || unsupportedDealTypes.includes(dealType)) {
//     issues.push({
//       id: "unsupported-deal-shape",
//       severity: "review",
//       title: `${dealTypeLabel(dealType)} likely requires off-platform math`,
//       why:
//         "The current settlement tool supports only part of the deal universe. Vs, percentage-of-net, and door deals often push Mariana back into spreadsheets.",
//       evidence: shortEvidence(
//         dealNotes,
//         `${dealTypeLabel(dealType)} detected. Current calculator support: ${
//           calcSupported ? "supported" : "not supported"
//         }.`
//       ),
//       action:
//         "Keep the free-text deal notes next to the calculation and verify the spreadsheet formula before the walkthrough.",
//     });
//   }

//   if (
//     containsAny(dealNotes, [
//       "walkout",
//       "tier",
//       "ratchet",
//       "whichever is greater",
//       "recoup",
//       "marketing",
//       "cap",
//       "bonus",
//     ])
//   ) {
//     issues.push({
//       id: "deal-prose-needs-interpretation",
//       severity: "review",
//       title: "Deal notes contain negotiated prose that needs interpretation",
//       why:
//         "The case brief says free-text deal notes are often more trustworthy than structured fields. This deal includes language that may not be fully captured by the structured deal fields.",
//       evidence: shortEvidence(dealNotes, "Deal notes contain negotiated prose."),
//       action:
//         "I would make Mariana confirm the interpretation of these notes before relying on the structured calculation.",
//     });
//   }

//   if (disputedRecoups.length > 0) {
//     const disputedValue = disputedRecoups.reduce((sum, recoup) => {
//       const amount = readNumber(recoup, ["amount"]) ?? 0;
//       return sum + amount;
//     }, 0);

//     const labels = disputedRecoups
//       .map((recoup) => readString(recoup, ["label"]))
//       .filter(Boolean)
//       .join(", ");

//     issues.push({
//       id: "disputed-recoups",
//       severity: "blocker",
//       title: `${disputedRecoups.length} disputed recoup line item${
//         disputedRecoups.length === 1 ? "" : "s"
//       }`,
//       why:
//         "Recoups are taken off the top before artist payment, so disagreement here directly changes the amount the artist sees.",
//       evidence: `${labels || "Disputed recoup lines"} · ${money(
//         disputedValue
//       )} contested`,
//       action:
//         "Do not present this as clean. Resolve the disputed recoup or explicitly show the disputed amount in the walkthrough.",
//     });
//   }

//   if (withdrawnRecoups.length > 0) {
//     issues.push({
//       id: "withdrawn-recoups",
//       severity: "watch",
//       title: "Withdrawn recoup lines should stay visible",
//       why:
//         "A withdrawn item may no longer affect the payout, but hiding it removes useful audit-trail context.",
//       evidence: `${withdrawnRecoups.length} withdrawn recoup line item${
//         withdrawnRecoups.length === 1 ? "" : "s"
//       } found`,
//       action:
//         "Keep withdrawn items visible with the reason they were withdrawn.",
//     });
//   }

//   const mentionsMarketingRecoup = containsAny(`${dealNotes} ${settlementNotes}`, [
//     "marketing recoup",
//     "marketing",
//     "promo",
//     "advertising",
//     "ad spend",
//   ]);

//   if (mentionsMarketingRecoup && marketingRecoups.length === 0) {
//     issues.push({
//       id: "marketing-recoup-prose-no-structured-line",
//       severity: "review",
//       title: "Marketing recoup appears in prose but not as a structured recoup",
//       why:
//         "This is similar to the Coastal Spell-style ambiguity: the agreement may mention a marketing recoup, but the structured settlement may not carry a clean line item.",
//       evidence: shortEvidence(
//         `${dealNotes} ${settlementNotes}`,
//         "Marketing-related language found, but no marketing recoup line exists."
//       ),
//       action:
//         "Ask whether this should be a formal recoup line, absorbed by the venue, or excluded from settlement.",
//     });
//   }

//   if (isFinalState && !signoffText) {
//     issues.push({
//       id: "final-state-missing-signoff",
//       severity: "review",
//       title: "Final settlement state is missing visible sign-off text",
//       why:
//         "A settlement can look complete in the lifecycle while still lacking the human evidence Mariana needs if the agent questions it later.",
//       evidence: `Status is ${settlementStatus}, but no artist/team sign-off text is visible.`,
//       action:
//         "Add or surface the sign-off note next to the final payout so Mariana has a complete audit trail.",
//     });
//   }

//   if (isFinalState && issues.some((issue) => issue.severity === "blocker")) {
//     issues.push({
//       id: "final-state-with-blockers",
//       severity: "blocker",
//       title: "Settlement is final-looking but still has blocker-level risk",
//       why:
//         "This is risky because a user may trust the lifecycle badge and miss the underlying contradiction.",
//       evidence: `Status is ${settlementStatus}; blocker issues are still present.`,
//       action:
//         "Show this as a pre-send blocker, not a passive warning.",
//     });
//   }

//   if (!input.settlement) {
//     issues.push({
//       id: "no-settlement-yet",
//       severity: "watch",
//       title: "No settlement record exists yet",
//       why:
//         "There is no final settlement state to audit yet. This can still guide what Mariana should prepare before drafting settlement.",
//       evidence: "Settlement record is not present yet.",
//       action:
//         "Use this as a preflight checklist before drafting the final settlement.",
//     });
//   }

//   if (issues.length === 0) {
//     issues.push({
//       id: "no-obvious-risk",
//       severity: "watch",
//       title: "No obvious blocker found in this pass",
//       why:
//         "The record looks internally consistent based on the available structured data and notes. This does not mean the deal is guaranteed correct.",
//       evidence:
//         "No disputed recoups, no obvious status/sign-off mismatch, and no unsupported calculation warning found.",
//       action:
//         "Mariana should still review the deal notes before sending the final settlement.",
//     });
//   }

//   const blockerCount = issues.filter((issue) => issue.severity === "blocker")
//     .length;
//   const reviewCount = issues.filter((issue) => issue.severity === "review")
//     .length;
//   const watchCount = issues.filter((issue) => issue.severity === "watch").length;

//   const rawScore = 92 - blockerCount * 28 - reviewCount * 12 - watchCount * 5;
//   const confidenceScore = Math.max(18, Math.min(95, rawScore));

//   const verdict =
//     blockerCount > 0
//       ? "Needs human review"
//       : reviewCount > 0
//         ? "Use caution"
//         : "Ready to explain";

//   const artistName = readString(input.artist, ["name"]) || "the artist";
//   const dealLabel = dealTypeLabel(dealType);

//   const summary =
//     blockerCount > 0
//       ? `I would not let Mariana treat this as clean yet. I found ${blockerCount} blocker-level issue${
//           blockerCount === 1 ? "" : "s"
//         } that could affect trust, payout explanation, or dispute handling.`
//       : reviewCount > 0
//         ? `This settlement can move forward, but I would make Mariana review ${reviewCount} interpretation-sensitive item${
//             reviewCount === 1 ? "" : "s"
//           } before she explains it to the artist team.`
//         : "This settlement looks explainable based on the current data, but I would still keep the deal notes visible during the walkthrough.";

//   const topIssueTitles = issues
//     .filter((issue) => issue.severity !== "watch")
//     .slice(0, 2)
//     .map((issue) => issue.title);

//   const walkthroughScript = [
//     `I would start by saying: this is ${artistName}'s ${dealLabel} settlement, with ${money(
//       input.grossSoFar
//     )} gross box office, ${money(input.totalFees)} fees, and ${money(
//       input.totalExpenses
//     )} passed-through expenses.`,
//     topIssueTitles.length > 0
//       ? `Before I send this, I need to resolve: ${topIssueTitles.join("; ")}.`
//       : "I do not see a blocker in this pass, so I can focus the walkthrough on explaining the payout math.",
//     totalToArtist !== null
//       ? `The logged artist payout is ${money(
//           totalToArtist
//         )}. I would show the evidence behind this number, not just the final number.`
//       : "The artist payout is not yet finalized, so I would use this as a preflight checklist before sending.",
//   ];

//   return {
//     verdict,
//     confidenceScore,
//     summary,
//     issues,
//     walkthroughScript,
//   };
// }