// The student finished the intro: remember it, so sign-in goes straight to Today.
export default defineEventHandler(async (event) => {
  const user = await requireUser(event, ['STUDENT'])
  await useDb().user.update({ where: { id: user.id }, data: { onboardedAt: new Date() } })
  const session = await getUserSession(event)
  await setUserSession(event, { user: { ...session.user!, onboarded: true } })
  setResponseStatus(event, 204)
})
