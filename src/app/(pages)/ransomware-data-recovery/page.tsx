import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import RansomwareDataRecoveryForm from '@/components/campaigns/RansomwareDataRecoveryForm'
import { getActiveCampaign } from '@/lib/cms/store'
import { getLocale } from '@/lib/i18n/locale'
import { generateLocalizedMetadata } from '@/lib/seo'
import { PUBLIC_REVALIDATE_SECONDS } from '@/lib/public-revalidate'

export const revalidate = PUBLIC_REVALIDATE_SECONDS

const APPLY_PATH = '/ransomware-data-recovery'

const COPY = {
  en: {
    eyebrow: 'FREE RANSOMWARE RECOVERY ASSESSMENT',
    title: 'Hit by ransomware? Find out your real recovery options before paying anything',
    description:
      'LockBit, Cl0p, Akira, Medusa, Play, BlackCat/ALPHV, and other ransomware families don’t all encrypt the same way — some have known decryption routes, others don’t. Our free assessment identifies your variant and the fastest safe path back to your data.',
    ctaPrimary: 'Get Free Recovery Assessment',
    ctaSecondary: 'View Incident Response Service',
    cards: [
      {
        title: 'Variant Identification',
        badge: 'Step 1',
        body: 'We analyze ransom notes, file markers, and encryption patterns to identify the exact ransomware family involved.',
      },
      {
        title: 'Decryptor & Key Matching',
        badge: 'Step 2',
        body: 'We check public decryptors, law-enforcement-recovered keys, and known implementation flaws before you consider paying.',
      },
      {
        title: 'Backup & Data Triage',
        body: 'Where no decryptor exists, we support safe backup restoration and partial data recovery to minimize loss.',
      },
    ],
  },
  ar: {
    eyebrow: 'تقييم مجاني لاستعادة بيانات الفدية البرمجية',
    title: 'تعرضت لهجوم فدية برمجية؟ اكتشف خيارات الاستعادة الحقيقية قبل دفع أي مبلغ',
    description:
      'لا تُشفّر عائلات الفدية البرمجية مثل LockBit وCl0p وAkira وMedusa وPlay وBlackCat/ALPHV بنفس الطريقة — بعضها له مسارات فك تشفير معروفة، والبعض الآخر لا. يحدد تقييمنا المجاني نوع الفدية ويوفر أسرع مسار آمن لاستعادة بياناتك.',
    ctaPrimary: 'احصل على تقييم الاستعادة المجاني',
    ctaSecondary: 'استعرض خدمة الاستجابة للحوادث',
    cards: [
      {
        title: 'تحديد نوع الفدية',
        badge: 'الخطوة 1',
        body: 'نحلل مذكرات الفدية وعلامات الملفات وأنماط التشفير لتحديد عائلة الفدية البرمجية بدقة.',
      },
      {
        title: 'مطابقة أدوات فك التشفير',
        badge: 'الخطوة 2',
        body: 'نتحقق من أدوات فك التشفير العامة والمفاتيح المستعادة من جهات إنفاذ القانون والثغرات المعروفة قبل التفكير في الدفع.',
      },
      {
        title: 'استعادة النسخ الاحتياطية وفرز البيانات',
        body: 'في حال عدم وجود أداة فك تشفير، ندعم استعادة النسخ الاحتياطية الآمنة واستعادة جزئية للبيانات لتقليل الخسارة.',
      },
    ],
  },
} as const

export async function generateMetadata(): Promise<Metadata> {
  let campaign = null
  try {
    campaign = await getActiveCampaign(APPLY_PATH)
  } catch {
    // CMS unavailable — avoid indexing a broken campaign page
  }

  const base = await generateLocalizedMetadata({
    title: 'Free Ransomware Data Recovery Assessment',
    titleAr: 'تقييم مجاني لاستعادة بيانات الفدية البرمجية',
    description:
      'Free ransomware recovery assessment for organizations in Saudi Arabia. Identify your ransomware variant and recovery options before paying any ransom.',
    descriptionAr:
      'تقييم مجاني لاستعادة بيانات الفدية البرمجية للمؤسسات في السعودية. حدد نوع الفدية وخيارات الاستعادة قبل دفع أي فدية.',
    path: APPLY_PATH,
  })

  if (!campaign) {
    return { ...base, robots: { index: false, follow: false } }
  }

  return base
}

export default async function RansomwareDataRecoveryPage() {
  const locale = await getLocale()
  let campaign = null
  try {
    campaign = await getActiveCampaign(APPLY_PATH)
  } catch {
    campaign = null
  }
  const t = COPY[locale === 'ar' ? 'ar' : 'en']

  return (
    <>
      <section className="section-pad bg-gradient-to-b from-primary-50 to-white">
        <div className="site-container">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <span className="inline-flex rounded-full bg-primary-100 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-primary-600">
                {t.eyebrow}
              </span>
              <h1 className="mt-6 text-3xl font-bold leading-tight text-primary-900 sm:text-4xl lg:text-[42px]">
                {t.title}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-gray-600">
                {t.description}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href="#apply"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-primary-600 px-6 py-3 text-[15px] font-medium text-white transition-colors hover:bg-primary-700"
                >
                  {t.ctaPrimary}
                </a>
                <Link
                  href="/services/ransomware-incident-response"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-primary-200 bg-white px-6 py-3 text-[15px] font-medium text-primary-700 transition-colors hover:border-primary-300"
                >
                  {t.ctaSecondary}
                  <ArrowRight className="icon-rtl-flip h-4 w-4" aria-hidden />
                </Link>
              </div>
            </div>

            <div className="space-y-4">
              {t.cards.map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.06)]"
                >
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h2 className="text-base font-semibold text-gray-900">{card.title}</h2>
                    {'badge' in card && card.badge ? (
                      <span className="rounded-full bg-primary-50 px-3 py-1 text-[11px] font-medium text-primary-600">
                        {card.badge}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-sm leading-relaxed text-gray-600">{card.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="apply" className="section-pad bg-white">
        <div className="site-container">
          {campaign ? (
            <RansomwareDataRecoveryForm campaign={campaign} />
          ) : (
            <p className="text-center text-gray-500">
              {locale === 'ar'
                ? 'هذه الحملة غير متاحة حاليًا.'
                : 'This campaign is not currently available.'}
            </p>
          )}
        </div>
      </section>
    </>
  )
}
