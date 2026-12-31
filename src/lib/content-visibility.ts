import 'server-only'
import { cache } from 'react'
import { getProjects, getCaseStudies, getPosts } from './payload'

export type ContentVisibility = {
  work: boolean
  caseStudies: boolean
  insights: boolean
}

export const getContentVisibility = cache(async (): Promise<ContentVisibility> => {
  const [projects, cases, posts] = await Promise.all([
    getProjects({ limit: 1 }),
    getCaseStudies(1),
    getPosts({ limit: 1 }),
  ])

  return {
    work: projects.length > 0,
    caseStudies: cases.length > 0,
    insights: posts.docs.length > 0,
  }
})