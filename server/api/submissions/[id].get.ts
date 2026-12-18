// One hand-in, for its student or the mentor.
export default defineEventHandler(async (event) => {
  const submission = await findReadableSubmission(event)
  return submission
})
