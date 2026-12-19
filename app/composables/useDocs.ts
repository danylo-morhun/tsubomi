import type { DocStage } from '#shared/utils/portfolio'

/** Each week's document: its stage, newest version and criteria ticks. Feeds weeks and portfolio. */
export function useDocs() {
  const { days, weeks } = useCourse()
  const { submissions } = useSubmissions()
  const { meetings } = useCycle()

  const docs = computed(() => new Map(weeks.value.map((week) => {
    const draftDay = days.value.find(day => day.week === week.number && day.handIn !== 'none')
    const works = draftDay ? submissions.value.filter(item => item.dayId === draftDay.dayId) : []
    const latest = newest(works)
    const rubric = week.artifact?.rubric ?? []
    const stage: DocStage = docStage(works, meetings.value.get(week.number))
    return [week.number, { week, draftDay, latest, rubric, stage, ticks: criteriaTicks(rubric, latest?.checks ?? []) }] as const
  })))

  return { docs }
}
