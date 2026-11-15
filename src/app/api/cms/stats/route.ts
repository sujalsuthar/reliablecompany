import { NextResponse } from 'next/server'

import { requireAdminSession } from '@/lib/cms/api-auth'
import { cmsDatabaseErrorResponse } from '@/lib/cms/api-response'
import { sortBySubmittedAtDesc, sortByUpdatedAtDesc } from '@/lib/cms/sort-utils'
import { getStore } from '@/lib/cms/store'

export async function GET() {
  const authError = await requireAdminSession()
  if (authError) return authError

  try {
    const store = await getStore()

    const blogPosts = store.blogPosts ?? []
    const careers = store.careers ?? []
    const enquiries = store.enquiries ?? []
    const campaignApplications = store.campaignApplications ?? []
    const careerApplications = store.careerApplications ?? []
    const services = store.services ?? []
    const industries = store.industries ?? []
    const projects = store.projects ?? []

    return NextResponse.json({
      blogPosts: blogPosts.length,
      activeCareers: careers.filter((c) => c.status === 'active').length,
      newEnquiries: enquiries.filter((e) => e.status === 'new').length,
      newCampaignApplications: campaignApplications.filter((a) => a.status === 'new').length,
      newCareerApplications: careerApplications.filter((a) => a.status === 'new').length,
      services: services.filter((s) => s.status !== 'inactive').length,
      industries: industries.filter((i) => i.status !== 'inactive').length,
      projects: projects.length,
      recentEnquiries: sortBySubmittedAtDesc(enquiries).slice(0, 5),
      recentCampaignApplications: sortBySubmittedAtDesc(campaignApplications).slice(0, 5),
      recentCareerApplications: sortBySubmittedAtDesc(careerApplications).slice(0, 5),
      recentBlogPosts: sortByUpdatedAtDesc(blogPosts).slice(0, 5),
    })
  } catch (error) {
    return cmsDatabaseErrorResponse(error)
  }
}
