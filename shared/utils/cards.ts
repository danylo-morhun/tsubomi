// The two sides of a warm-up card, from the week content it belongs to.

export interface CardWeek {
  terms?: { id: string, term: string, definition: string }[]
  coreQuestions?: { id: string, question: string, answer: string }[]
  quiz?: { id: string, type: string, question: string, options?: string[], answer?: number, explanation?: string }[]
}

export interface CardSides {
  front: string
  back: string
}

/** Term: "what is X?" and its definition. Core question: as written. Test question: the right option and why. */
export function cardSides(weeks: CardWeek[], cardId: string): CardSides | null {
  for (const week of weeks) {
    const term = week.terms?.find(t => t.id === cardId)
    if (term) return { front: `Що таке ${term.term}?`, back: term.definition }
    const core = week.coreQuestions?.find(q => q.id === cardId)
    if (core) return { front: core.question, back: core.answer }
    const quiz = week.quiz?.find(q => q.id === cardId)
    if (quiz) {
      const right = quiz.options?.[quiz.answer ?? -1]
      return { front: quiz.question, back: [right, quiz.explanation].filter(Boolean).join('. ') }
    }
  }
  return null
}
