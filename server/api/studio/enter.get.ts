// The mentor opens the content editor: our session stands in for Studio's own sign-in.
export default defineEventHandler(async (event) => {
  const user = await requireUser(event, ['MENTOR'])
  await setStudioUserSession(event, { name: user.name, email: user.email })
  return sendRedirect(event, '/_studio')
})
