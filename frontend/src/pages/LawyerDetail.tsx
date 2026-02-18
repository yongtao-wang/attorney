import { ArrowLeft, Award, Briefcase, ExternalLink, Languages, Mail, MapPin, Phone, TrendingUp } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Link, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Lawyer } from '@/types'
import { Separator } from '@/components/ui/separator'
import { fetchLawyer } from '@/lib/api'
import { useTranslation } from 'react-i18next'

export default function LawyerDetail() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const [lawyer, setLawyer] = useState<Lawyer | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    fetchLawyer(id)
      .then(setLawyer)
      .catch(() => setLawyer(null))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-8">
        <p className="text-center text-muted-foreground">{t('common.loading')}</p>
      </div>
    )
  }

  if (!lawyer) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-8 text-center">
        <p className="text-muted-foreground">Lawyer not found</p>
        <Link to="/search">
          <Button variant="outline" className="mt-4">{t('common.back')}</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <Link to="/search" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6">
        <ArrowLeft className="h-4 w-4 mr-1" />
        {t('common.back')}
      </Link>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-2xl">{lawyer.name}</CardTitle>
              <p className="text-muted-foreground">{lawyer.firm}</p>
            </div>
            <Button size="lg">{t('lawyer.contactLawyer')}</Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Bio */}
          <div>
            <h3 className="font-semibold mb-2">{t('lawyer.bio')}</h3>
            <p className="text-sm text-muted-foreground">{lawyer.bio}</p>
          </div>

          <Separator />

          {/* Specialties */}
          <div>
            <h3 className="font-semibold mb-2">{t('lawyer.specialties')}</h3>
            <div className="flex flex-wrap gap-2">
              {lawyer.specialties.map((s, i) => (
                <Badge key={i} variant="secondary">{s}</Badge>
              ))}
            </div>
          </div>

          <Separator />

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <Briefcase className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
              <p className="text-2xl font-bold">{lawyer.years_of_practice}</p>
              <p className="text-xs text-muted-foreground">{t('lawyer.yearsOfPractice')}</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <Award className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
              <p className="text-2xl font-bold">{lawyer.cases_handled}</p>
              <p className="text-xs text-muted-foreground">{t('lawyer.casesHandled')}</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <TrendingUp className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
              <p className="text-2xl font-bold">{lawyer.win_rate}%</p>
              <p className="text-xs text-muted-foreground">{t('lawyer.winRate')}</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <Languages className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
              <p className="text-sm font-medium">{lawyer.language.join(', ')}</p>
              <p className="text-xs text-muted-foreground">{t('lawyer.languages')}</p>
            </div>
          </div>

          <Separator />

          {/* Jurisdiction */}
          <div>
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              {t('lawyer.jurisdiction')}
            </h3>
            <p className="text-sm">{lawyer.jurisdiction.join(' · ')}</p>
          </div>

          {/* Bar Admissions */}
          <div>
            <h3 className="font-semibold mb-2">{t('lawyer.barAdmissions')}</h3>
            <div className="space-y-1">
              {lawyer.bar_admissions.map((ba, i) => (
                <p key={i} className="text-sm text-muted-foreground">
                  {ba.country} {ba.state && `· ${ba.state}`} · {ba.license} ({ba.year})
                </p>
              ))}
            </div>
          </div>

          <Separator />

          {/* License */}
          <div>
            <h3 className="font-semibold mb-1">{t('lawyer.licenseNumber')}</h3>
            <p className="text-sm text-muted-foreground">{lawyer.license_number}</p>
          </div>

          <Separator />

          {/* Past Cases */}
          <div>
            <h3 className="font-semibold mb-3">{t('lawyer.pastCases')}</h3>
            {!lawyer.past_cases || lawyer.past_cases.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t('lawyer.noPastCases')}</p>
            ) : (
              <div className="space-y-4">
                {lawyer.past_cases.map((c) => {
                  const outcomeKey = c.outcome === 'won' ? 'outcomeWon' : c.outcome === 'lost' ? 'outcomeLost' : 'outcomeSettled'
                  const outcomeClass = c.outcome === 'won'
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    : c.outcome === 'lost'
                    ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                    : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                  return (
                    <div key={c.id} className="border rounded-lg p-4 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${outcomeClass}`}>
                          {t(`lawyer.${outcomeKey}`)}
                        </span>
                        <span className="text-sm font-medium">{c.case_title}</span>
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                        <Badge variant="outline">{c.case_type}</Badge>
                        <span>{c.year}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">{c.description}</p>
                      {c.document_url && (
                        <a
                          href={c.document_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" />
                          {t('lawyer.viewDocument')}
                        </a>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
