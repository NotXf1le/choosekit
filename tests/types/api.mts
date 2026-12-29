import { chooseMany, createChooser, ScoringError, type ChoiceKey, type Chooser, type Scorer, type Decision, type ImageInput } from "choosekit";
import { fromLlamaCpp } from "choosekit/llama-cpp";
import { fromOllama } from "choosekit/ollama";
import { fromOpenRouter } from "choosekit/openrouter";

const scorer: Scorer = async ({ candidates, signal }) => {
  signal?.throwIfAborted();
  return { logprobs: candidates.map(() => -1) };
};
const choose = createChooser(scorer);
const decision = await choose({
  context: "Changed", question: "Next?", choices: { edit: "Edit", test: "Test" },
});
const key: "edit" | "test" = decision.choice;
const score: number = decision.distribution[key];
const typed: Decision<"edit" | "test"> = decision;
void score; void typed;
// @ts-expect-error Unknown choices do not exist in the result.
decision.distribution.other;
// @ts-expect-error Results are read-only.
decision.distribution.test = 0;
// @ts-expect-error Choice descriptions must be strings.
choose({ context: "", question: "?", choices: { a: 1, b: "B" } });
// @ts-expect-error A generating model is not a scoring function.
createChooser(async () => "test");
// @ts-expect-error The library does not accept a model name in place of a scorer.
createChooser("model-name");

const numeric = await choose({ context: "", question: "?", choices: { 1: "One", 2: "Two" } });
const numericKey: "1" | "2" = numeric.choice;
void numericKey;

const local = fromLlamaCpp({ baseURL: "http://127.0.0.1:8080", mode: "labels" });
void local({ context: "", question: "?", choices: { yes: "Yes", no: "No" } });
const ollama = fromOllama({ model: "test-model" });
void ollama({ context: "", question: "?", choices: { yes: "Yes", no: "No" } });
const remote = fromOpenRouter({ apiKey: "test-key", model: "test/model" });
const image: ImageInput = { mediaType: "image/png", base64: "aW1hZ2U=" };
void remote({ context: "", question: "?", choices: { yes: "Yes", no: "No" }, images: [image] });
void ollama({ context: "", question: "?", choices: { yes: "Yes", no: "No" }, images: [image] });
// @ts-expect-error Image MIME types are restricted to supported formats.
void remote({ context: "", question: "?", choices: { yes: "Yes", no: "No" }, images: [{ mediaType: "image/bmp", base64: "YQ==" }] });

// @ts-expect-error The old implicit agent-state input is not part of this API.
choose({ state: "Changed", question: "Next?", choices: { yes: "Yes", no: "No" } });
const formatter = createChooser(scorer, {
  formatPrompt: ({ context, instruction, signal }) => {
    signal?.throwIfAborted();
    return `${context}\n${instruction}\nAnswer: `;
  },
});
void formatter;
const cached: number | null | undefined = decision.usage?.cachedTokens;
void cached;
// @ts-expect-error No calibrated correctness confidence is claimed.
decision.confidence;

const decisions = await chooseMany(choose, {
  concurrency: 2,
  context: "A payout failed.",
  images: [image],
  questions: {
    route: { question: "Which team?", choices: { billing: "Payments", technical: "API bugs" } },
    urgency: { question: "How urgent?", choices: { high: "Today", low: "Can wait" } },
  },
});
const route: "billing" | "technical" = decisions.route.choice;
const urgency: "high" | "low" = decisions.urgency.choice;
const routeProbability: number = decisions.route.distribution.billing;
void route; void urgency; void routeProbability;
// @ts-expect-error Route choices do not include urgency choices.
decisions.route.distribution.high;
// @ts-expect-error Urgency choices do not include route choices.
const wrongUrgency: "billing" = decisions.urgency.choice;
void wrongUrgency;
// @ts-expect-error Each named question requires a question.
void chooseMany(choose, { context: "", questions: { route: { choices: { a: "A", b: "B" } } } });
// @ts-expect-error Choice descriptions must be strings.
void chooseMany(choose, { context: "", questions: { route: { question: "?", choices: { a: 1, b: "B" } } } });

const httpError = new ScoringError(undefined, { httpStatus: 401, cause: new Error("upstream") });
const httpStatus: number | undefined = httpError.httpStatus;
void httpStatus;
void new ScoringError();
void new ScoringError("legacy", { cause: new Error("cause") });
// @ts-expect-error HTTP status must be numeric.
new ScoringError("HTTP failed", { httpStatus: "401" });
// @ts-expect-error HTTP metadata is read-only.
httpError.httpStatus = 429;

type Alternatives =
  | { shared: string; first: string }
  | { shared: string; second: string };
type AlternativeKey = ChoiceKey<Alternatives>;
const allAlternativeKeys: AlternativeKey = "second";
const firstAlternativeKey: AlternativeKey = "first";
const sharedAlternativeKey: AlternativeKey = "shared";
void allAlternativeKeys; void firstAlternativeKey; void sharedAlternativeKey;
// @ts-expect-error Unknown keys are not part of ChoiceKey for a union.
const unknownAlternativeKey: AlternativeKey = "other";
void unknownAlternativeKey;

async function checkUnionChoices(chooser: Chooser, choices: Alternatives) {
  const result = await chooser({
    context: "", question: "Which option?", choices,
  });
  const choice: "shared" | "first" | "second" = result.choice;
  const typedUnion: Decision<"shared" | "first"> | Decision<"shared" | "second"> = result;
  const sharedProbability: number = result.distribution.shared;
  const sharedScore: number = result.scores.shared;
  void choice; void typedUnion; void sharedProbability; void sharedScore;
  // @ts-expect-error Union choices can return keys not shared by every member.
  const onlyShared: "shared" = result.choice;
  void onlyShared;
  // @ts-expect-error A decision does not contain keys from every union member at once.
  const merged: Decision<"shared" | "first" | "second"> = result;
  void merged;
  // @ts-expect-error Non-shared keys may be absent from distribution.
  result.distribution.first;
  // @ts-expect-error Non-shared keys may be absent from scores.
  result.scores.second;
  if (result.choice === "first") {
    const firstProbability: number = result.distribution.first;
    const firstScore: number = result.scores.first;
    void firstProbability; void firstScore;
    // @ts-expect-error Second is absent when choice narrows to the first member.
    result.distribution.second;
  }
  if ("first" in result.distribution) {
    const firstProbability: number = result.distribution.first;
    void firstProbability;
    // @ts-expect-error Second is absent in the first member distribution.
    result.distribution.second;
  }

  const many = await chooseMany(chooser, {
    context: "",
    questions: {
      route: { question: "Which option?", choices },
      ordinary: { question: "Continue?", choices: { yes: "Yes", no: "No" } },
    },
  });
  const routeChoice: "shared" | "first" | "second" = many.route.choice;
  const routeTyped: Decision<"shared" | "first"> | Decision<"shared" | "second"> = many.route;
  const routeSharedProbability: number = many.route.distribution.shared;
  const routeSharedScore: number = many.route.scores.shared;
  const ordinaryChoice: "yes" | "no" = many.ordinary.choice;
  const ordinaryProbability: number = many.ordinary.distribution.yes;
  void routeChoice; void routeTyped; void routeSharedProbability; void routeSharedScore;
  void ordinaryChoice; void ordinaryProbability;
  // @ts-expect-error Non-shared keys may be absent from chooseMany distribution.
  many.route.distribution.first;
  // @ts-expect-error Non-shared keys may be absent from chooseMany scores.
  many.route.scores.second;
  return result.choice;
}
void checkUnionChoices;

type NumericAlternatives =
  | { 1: string; 2: string }
  | { 2: string; 3: string };
async function checkNumericUnionChoices(chooser: Chooser, choices: NumericAlternatives) {
  const result = await chooser({ context: "", question: "Which number?", choices });
  const key: "1" | "2" | "3" = result.choice;
  const sharedProb: number = result.distribution["2"];
  const sharedScore: number = result.scores["2"];
  void key; void sharedProb; void sharedScore;
  // @ts-expect-error Non-shared numeric keys may be absent from distribution.
  result.distribution["1"];
  // @ts-expect-error Non-shared numeric keys may be absent from scores.
  result.scores["3"];
}
void checkNumericUnionChoices;

type QuestionSet =
  | { first: { question: string; choices: { a: string; b: string } } }
  | { second: { question: string; choices: { c: string; d: string } } };
async function checkUnionQuestionSet(chooser: Chooser, questions: QuestionSet) {
  const results = await chooseMany(chooser, { context: "", questions });
  if ("first" in results) {
    const key: "a" | "b" = results.first.choice;
    const prob: number = results.first.distribution.a;
    void key; void prob;
  } else {
    const key: "c" | "d" = results.second.choice;
    const score: number = results.second.scores.d;
    void key; void score;
  }
}
void checkUnionQuestionSet;
