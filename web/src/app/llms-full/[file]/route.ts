import { getTopicFiles, renderTopicFile } from '@/lib/agentFiles'

export const dynamic = 'force-static'
export const dynamicParams = false

export const generateStaticParams = () =>
  getTopicFiles().map(file => ({ file: file.name }))

export const GET = async (
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) => {
  const { file: name } = await params
  const file = getTopicFiles().find(topicFile => topicFile.name === name)
  if (!file) return new Response('Not found', { status: 404 })
  return new Response(renderTopicFile(file), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
