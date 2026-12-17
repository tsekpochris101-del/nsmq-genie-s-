import { NsmqQuestion } from '../types/nsmq';

function normalizeString(value: string): string {
  return value
    .replace(/\$/g, '')
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\,/g, ' ')
    .replace(/\^\{([^}]*)\}/g, '^$1')
    .replace(/[_\\{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function checkQuestionAnswer(question: NsmqQuestion, userInput: string): boolean {
  const cleanedInput = normalizeString(userInput);
  if (!cleanedInput) return false;

  if (cleanedInput === normalizeString(question.officialAnswer)) {
    return true;
  }

  for (const alias of question.acceptedAliases) {
    if (cleanedInput === normalizeString(alias)) {
      return true;
    }
  }

  // If user selected one of the options directly (which may contain LaTeX)
  if (question.options) {
    const firstOptionNumber = cleanedInput.match(/^-?\d+(\.\d+)?/)?.[0];
    const officialNumber = normalizeString(question.officialAnswer).match(/^-?\d+(\.\d+)?/)?.[0];
    if (
      firstOptionNumber &&
      officialNumber &&
      firstOptionNumber === officialNumber &&
      normalizeString(question.officialAnswer).length <= 12
    ) {
      return true;
    }
  }

  return false;
}
