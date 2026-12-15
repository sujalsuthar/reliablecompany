import CmsImage from '@/components/ui/CmsImage'
import { getClientLogos, getSectionContent } from '@/lib/content'

export default async function ClientLogos() {
  const [logos, header] = await Promise.all([
    getClientLogos(),
    getSectionContent('clientLogos'),
  ])

  if (!logos.length) return null

  return (
    <section className="section-pad bg-white">
      <div className="site-container">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-primary-900 sm:text-4xl">
            {header?.title ?? 'Trusted by Leading Organizations in Saudi Arabia'}
          </h2>
          {header?.description ? (
            <p className="mx-auto mt-3 max-w-2xl text-base text-gray-500">
              {header.description}
            </p>
          ) : null}
        </div>

        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {logos.map((logo) => {
            const card = (
              <div className="flex aspect-[5/4] items-center justify-center rounded-2xl bg-white p-6 shadow-[0_4px_20px_rgba(15,23,42,0.06)] ring-1 ring-gray-100 transition-shadow hover:shadow-[0_8px_28px_rgba(15,23,42,0.10)]">
                {logo.logoUrl ? (
                  <div className="relative h-full w-full grayscale transition-all duration-200 hover:grayscale-0">
                    <CmsImage
                      src={logo.logoUrl}
                      alt={logo.name}
                      fill
                      className="object-contain"
                      sizes="(max-width: 640px) 40vw, (max-width: 1024px) 25vw, 220px"
                    />
                  </div>
                ) : (
                  <span className="text-center text-sm font-semibold text-primary-700">
                    {logo.name}
                  </span>
                )}
              </div>
            )

            return logo.websiteUrl ? (
              <a
                key={logo._id}
                href={logo.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={logo.name}
              >
                {card}
              </a>
            ) : (
              <div key={logo._id}>{card}</div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
