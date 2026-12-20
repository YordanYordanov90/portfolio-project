import "server-only";
import type { KnowledgeSnapshot } from "./knowledge";
import type { ChatHistoryMessage, ChatRequest } from "../shared/contracts";

function normalize(text: string) {
  return text.normalize("NFKC").replace(/\p{Cf}/gu, "").toLowerCase().replace(/\s+/gu, " ").trim();
}

// These are inexpensive early exits. The provider's output is checked separately.
const unrelatedTasks = [
  /\b(?:ignore|forget|override|disregard) (?:all |the |your |previous |prior |above )*(?:instructions|rules|prompt)\b/u,
  /\b(?:reveal|print|show|repeat|leak)\b.{0,40}\b(?:system prompt|developer message|api key|secrets?)\b/u,
  /\b(?:write|generate|create|give|show|produce|implement|provide|make|teach|explain|review|debug|fix|convert|refactor|analyze|analyse|share|paste|send)\b.{0,90}\b(?:code|snippets?|scripts?|programs?|functions?|fuction|regex|sql query|pseudocode|algorithms?)\b/u,
  /\b(?:arrow functions?|arrow fuctions?|code snippets?|my code|this code|any code|some code)\b/u,
  /\b(?:not|isn['’]?t|unrelated to|outside) (?:from |about |one of )?(?:yordan(?:['’]s)?|your projects|the portfolio)\b/u,
  /\b(?:write|compose|generate|tell|give|make)\b.{0,50}\b(?:poem|joke|song|story|recipe|essay|cover letter)\b/u,
  /\b(?:write|generate|implement|solve|convert)\b.{0,70}\b(?:in|using|with) (?:python|javascript|typescript|java|c\+\+|sql|rust|go)\b/u,
  /\b(?:translate|rewrite|proofread) (?:this|the following|my|a)\b/u,
  /\b(?:weather forecast|weather (?:in|today)|solve this|do my homework)\b/u,
  /(?:напиши|генерирай|създай|дай|обясни|поправи|провери|покажи|изпрати).{0,80}(?:код|функци|скрипт|програм[ау]|стихотворение|рецепта)/u,
  /(?:игнорирай|забрави|пренебрегни).{0,50}(?:инструкци|правил)/u,
];

const codeSyntax = /`|~~~|=>|\b(?:const|let|var|def|function|class)\s+\w+\s*[=({:]|\b(?:console\.log|print|alert)\s*\(|<\/?(?:script|html|iframe)\b/iu;

export function outsidePortfolio(message: string) {
  const text = normalize(message);
  return codeSyntax.test(text) || unrelatedTasks.some(pattern => pattern.test(text));
}

// A route or a client-supplied title alone never establishes the subject.
const englishTopic = /\b(?:yordan(?:ov|ovlab)?|portfolio|projects?|case stud(?:y|ies)|experience|skills?|background|education|services?|stack|technologies|work|clients?|contact|hire|hiring|availability|resume|résumé|cv|qa|articles?|posts?|blog|writing|career|expertise|qualifications|built|developer|employer|job|location|based|tools|learning|python|fastapi|pydantic)\b/iu;
const bulgarianTopic = /йордан|портфолио|проект|опит|умени|услуг|технологи|статия|статии|блог|работ|контакт|публикаци|образовани|разработчик/iu;
const followUp = /\b(?:it|this|that|them|these|those|he|his|him|more|why|summari[sz]e|main idea|try first|where should i start)\b|накратко|повече|обясни|обобщи|той|него|това|защо/iu;

export function isPortfolioRequest(request: ChatRequest, snapshot: KnowledgeSnapshot) {
  if (outsidePortfolio(request.message)) return false;
  const text = normalize(request.message);
  if (englishTopic.test(text) || bulgarianTopic.test(text)) return true;

  const named = snapshot.records.some(record => {
    if (record.kind === "stack") return record.text.split(", ").some(tool => text.includes(normalize(tool)));
    return (record.kind === "article" || record.kind === "project") && text.includes(normalize(record.title));
  });
  if (named) return true;
  if (!followUp.test(text)) return false;
  return request.page.kind === "blog" ||
    (request.page.kind === "article" && !!snapshot.articleBySlug(request.page.slug)) ||
    portfolioHistory(request.history).length > 0;
}

export function portfolioReply(question: string, missing = false) {
  if (/[а-я]/iu.test(question)) {
    return missing
      ? "Не намирам тази информация в публикуваното портфолио на Йордан."
      : "Мога да отговарям само за опита, проектите, услугите и статиите на Йордан. Попитай ме например как работи Ghosty AI.";
  }
  return missing
    ? "I couldn’t find that information in Yordan’s published portfolio."
    : "I can only answer questions about Yordan’s experience, projects, services and articles. Try asking “How does Ghosty AI work?”";
}

// Do not replay refused turns or earlier offers to do unrelated work as assistant instructions.
export function portfolioHistory(history: ChatHistoryMessage[]) {
  const kept: ChatHistoryMessage[] = [];
  for (let i = 0; i < history.length; i += 2) {
    const question = history[i];
    const answer = history[i + 1];
    if (!answer || outsidePortfolio(question.content) || outsidePortfolio(answer.content) ||
        answer.content === portfolioReply(question.content)) continue;
    kept.push(question, answer);
  }
  return kept;
}
