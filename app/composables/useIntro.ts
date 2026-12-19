export type IntroKind = 'hello' | 'week' | 'steps' | 'ai' | 'card' | 'criteria' | 'start'

export interface IntroSlide {
  kind: IntroKind
  title: string
  text: string
  hint?: string
  items: { label: string, text?: string }[]
  front?: string
  back?: string
}

/** The intro slides from the content repo. */
export function useIntro() {
  const query = useAsyncData('intro', () => queryCollection('intro').first(), { default: () => null })
  const slides = computed<IntroSlide[]>(() => toList<IntroSlide>(query.data.value?.slides)
    .map(slide => ({ ...slide, items: toList(slide.items) })))
  return { ready: query.then(() => undefined), slides }
}
