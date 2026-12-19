import type { IconName } from '~/utils/icons'

export interface NavTab { to: string, label: string, icon: IconName }

const STUDENT_TABS: NavTab[] = [
  { to: '/', label: 'Сьогодні', icon: 'today' },
  { to: '/weeks', label: 'Тижні', icon: 'weeks' },
  { to: '/glossary', label: 'Словник', icon: 'words' },
  { to: '/portfolio', label: 'Портфоліо', icon: 'portfolio' },
]

const MENTOR_TABS: NavTab[] = [
  { to: '/mentor', label: 'Огляд', icon: 'person' },
  { to: '/weeks', label: 'Тижні', icon: 'weeks' },
  { to: '/glossary', label: 'Словник', icon: 'words' },
  { to: '/portfolio', label: 'Портфоліо', icon: 'portfolio' },
]

/** Navigation items for the signed-in role, shared by the tab bar and the sidebar. */
export function useNavTabs() {
  const { user } = useUserSession()
  const route = useRoute()

  const tabs = computed(() => (user.value?.role === 'MENTOR' ? MENTOR_TABS : STUDENT_TABS))

  function isCurrent(to: string) {
    return to === '/' ? route.path === '/' : route.path === to || route.path.startsWith(`${to}/`)
  }

  return { tabs, isCurrent }
}
