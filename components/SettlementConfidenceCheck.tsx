// import {
//   AlertTriangle,
//   CheckCircle2,
//   Clock3,
//   MessageSquareText,
//   SearchCheck,
//   ShieldAlert,
//   Sparkles,
// } from "lucide-react";
// import {
//   reviewSettlementConfidence,
//   type SettlementReviewIssue,
//   type SettlementReviewSeverity,
// } from "@/lib/settlementReview";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import { PlainBadge } from "@/components/ui/badge";

// export function SettlementConfidenceCheck({
//   show,
//   artist,
//   deal,
//   settlement,
//   recoups,
//   calc,
//   grossSoFar,
//   totalFees,
//   totalExpenses,
// }: {
//   show: unknown;
//   artist: unknown;
//   deal: unknown;
//   settlement: unknown;
//   recoups: unknown[];
//   calc: unknown;
//   grossSoFar: number;
//   totalFees: number;
//   totalExpenses: number;
// }) {
//   const result = reviewSettlementConfidence({
//     show,
//     artist,
//     deal,
//     settlement,
//     recoups,
//     calc,
//     grossSoFar,
//     totalFees,
//     totalExpenses,
//   });

//   const blockerCount = result.issues.filter(
//     (issue) => issue.severity === "blocker"
//   ).length;

//   const reviewCount = result.issues.filter(
//     (issue) => issue.severity === "review"
//   ).length;

//   const watchCount = result.issues.filter(
//     (issue) => issue.severity === "watch"
//   ).length;

//   const accent: "rose" | "amber" | "brand" =
//     blockerCount > 0 ? "rose" : reviewCount > 0 ? "amber" : "brand";

//   return (
//     <Card accent={accent}>
//       <CardHeader>
//         <div>
//           <div className="eyebrow text-[10px] text-brand-700 mb-2 flex items-center gap-1.5">
//             <Sparkles className="h-3 w-3" />
//             AI-assisted review prototype
//           </div>

//           <CardTitle>Settlement Confidence Check</CardTitle>

//           <CardDescription>
//             A pre-send review layer for Mariana&apos;s 2:14 a.m. walkthrough.
//             It checks the settlement for contradictions, prose-vs-structure
//             risk, and recoup ambiguity before she explains the final number.
//           </CardDescription>
//         </div>

//         <div className="text-right">
//           <div className="text-[34px] font-mono tabular font-bold text-ink-900 leading-none">
//             {result.confidenceScore}
//             <span className="text-[16px] text-ink-400">%</span>
//           </div>

//           <div className="mt-2">
//             <PlainBadge variant={blockerCount > 0 ? "rose" : "brand"}>
//               {result.verdict}
//             </PlainBadge>
//           </div>
//         </div>
//       </CardHeader>

//       <CardContent>
//         <div className="rounded-lg bg-canvas-soft ring-1 ring-ink-200/60 p-4 mb-5">
//           <div className="flex items-start gap-3">
//             <SearchCheck className="h-4 w-4 text-brand-700 mt-0.5 shrink-0" />

//             <div>
//               <div className="text-[13px] font-semibold text-ink-900">
//                 What I would tell Mariana
//               </div>

//               <p className="text-[12.5px] text-ink-600 leading-relaxed mt-1">
//                 {result.summary}
//               </p>
//             </div>
//           </div>
//         </div>

//         <div className="grid grid-cols-3 gap-3 mb-6">
//           <MetricTile
//             label="Blockers"
//             value={String(blockerCount)}
//             severity="blocker"
//           />

//           <MetricTile
//             label="Review items"
//             value={String(reviewCount)}
//             severity="review"
//           />

//           <MetricTile
//             label="Watch items"
//             value={String(watchCount)}
//             severity="watch"
//           />
//         </div>

//         <div className="space-y-3">
//           {result.issues.map((issue) => (
//             <IssueCard key={issue.id} issue={issue} />
//           ))}
//         </div>

//         <div className="mt-6 rounded-lg border border-ink-200/70 bg-white p-4">
//           <div className="flex items-center gap-2 mb-3">
//             <MessageSquareText className="h-4 w-4 text-ink-500" />

//             <div className="text-[13px] font-semibold text-ink-900">
//               2 a.m. walkthrough script
//             </div>
//           </div>

//           <div className="space-y-2">
//             {result.walkthroughScript.map((line, index) => (
//               <div key={index} className="flex gap-2 text-[12.5px]">
//                 <div className="mt-0.5 h-5 w-5 rounded-full bg-ink-900 text-white flex items-center justify-center text-[10px] font-mono shrink-0">
//                   {index + 1}
//                 </div>

//                 <p className="text-ink-600 leading-relaxed">{line}</p>
//               </div>
//             ))}
//           </div>
//         </div>

//         <div className="mt-5 rounded-lg border border-dashed border-ink-200 bg-canvas-soft/70 p-4">
//           <div className="flex gap-2">
//             <Clock3 className="h-4 w-4 text-ink-400 mt-0.5 shrink-0" />

//             <p className="text-[11.5px] text-ink-500 leading-relaxed">
//               Prototype note: I kept this intentionally lightweight and
//               rules-based. In production, I would use an LLM to extract
//               obligations from deal notes, compare them against structured
//               fields, explain confidence, and learn from resolved disputes.
//             </p>
//           </div>
//         </div>
//       </CardContent>
//     </Card>
//   );
// }

// function MetricTile({
//   label,
//   value,
//   severity,
// }: {
//   label: string;
//   value: string;
//   severity: SettlementReviewSeverity;
// }) {
//   const style =
//     severity === "blocker"
//       ? "border-rose-200/70 bg-rose-50/40 text-rose-800"
//       : severity === "review"
//         ? "border-amber-200/70 bg-amber-50/40 text-amber-800"
//         : "border-ink-200/70 bg-white text-ink-700";

//   return (
//     <div className={`rounded-lg border p-3 ${style}`}>
//       <div className="text-[22px] font-mono tabular font-bold leading-none">
//         {value}
//       </div>

//       <div className="eyebrow text-[9.5px] mt-2 opacity-80">{label}</div>
//     </div>
//   );
// }

// function IssueCard({ issue }: { issue: SettlementReviewIssue }) {
//   const Icon =
//     issue.severity === "blocker"
//       ? ShieldAlert
//       : issue.severity === "review"
//         ? AlertTriangle
//         : CheckCircle2;

//   const shell =
//     issue.severity === "blocker"
//       ? "border-rose-200/70 bg-rose-50/40"
//       : issue.severity === "review"
//         ? "border-amber-200/70 bg-amber-50/40"
//         : "border-ink-200/70 bg-white";

//   const iconColor =
//     issue.severity === "blocker"
//       ? "text-rose-700"
//       : issue.severity === "review"
//         ? "text-amber-700"
//         : "text-brand-700";

//   const label =
//     issue.severity === "blocker"
//       ? "Blocker"
//       : issue.severity === "review"
//         ? "Needs review"
//         : "Watch";

//   return (
//     <div className={`rounded-lg border p-4 ${shell}`}>
//       <div className="flex items-start gap-3">
//         <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${iconColor}`} />

//         <div className="min-w-0 flex-1">
//           <div className="flex items-start justify-between gap-3">
//             <div className="text-[13px] font-semibold text-ink-900">
//               {issue.title}
//             </div>

//             <span className="eyebrow text-[9.5px] text-ink-500 shrink-0">
//               {label}
//             </span>
//           </div>

//           <p className="text-[12.5px] text-ink-600 leading-relaxed mt-1.5">
//             {issue.why}
//           </p>

//           <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
//             <div className="rounded-md bg-white/70 ring-1 ring-ink-200/60 p-3">
//               <div className="eyebrow text-[9.5px] text-ink-400 mb-1">
//                 Evidence
//               </div>

//               <div className="text-[11.5px] text-ink-700 leading-relaxed">
//                 {issue.evidence}
//               </div>
//             </div>

//             <div className="rounded-md bg-white/70 ring-1 ring-ink-200/60 p-3">
//               <div className="eyebrow text-[9.5px] text-ink-400 mb-1">
//                 Suggested next action
//               </div>

//               <div className="text-[11.5px] text-ink-700 leading-relaxed">
//                 {issue.action}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }