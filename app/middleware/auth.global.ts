export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn, user } = useUserSession()

  if (to.path === '/login') {
    if (loggedIn.value && user.value) return navigateTo(homePath(user.value.role))
    return
  }

  if (!loggedIn.value || !user.value) return navigateTo('/login')

  if (isMentorPath(to.path) && user.value.role !== 'MENTOR') return navigateTo('/')
  if (to.path === '/' && user.value.role === 'MENTOR') return navigateTo('/mentor')
})
