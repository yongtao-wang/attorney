import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Lawyer, LawyerMatchResult } from '@/types'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface LawyerCardProps {
  lawyer?: Lawyer
  match?: LawyerMatchResult
}

export function LawyerCard({ lawyer, match }: LawyerCardProps) {
  const { t } = useTranslation()
  const data = match?.lawyer || lawyer
  if (!data) return null

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{data.name}</CardTitle>
            <p className="text-sm text-muted-foreground">{data.firm}</p>
          </div>
          {match && (
            <div className="flex items-center gap-1 bg-primary/10 px-3 py-1 rounded-full">
              <Star className="h-4 w-4 text-primary fill-primary" />
              <span className="text-sm font-semibold text-primary">
                {match.match_score}%
              </span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {/* Specialties */}
          <div className="flex flex-wrap gap-1.5">
            {data.specialties.map((s, i) => (
              <Badge key={i} variant="secondary" className="text-xs">
                {s}
              </Badge>
            ))}
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
            <div>
              <span className="text-muted-foreground">{t('lawyer.jurisdiction')}: </span>
              <span>{data.jurisdiction.join(', ')}</span>
            </div>
            <div>
              <span className="text-muted-foreground">{t('lawyer.yearsOfPractice')}: </span>
              <span>{data.years_of_practice}</span>
            </div>
            <div>
              <span className="text-muted-foreground">{t('lawyer.casesHandled')}: </span>
              <span>{data.cases_handled}</span>
            </div>
            <div>
              <span className="text-muted-foreground">{t('lawyer.winRate')}: </span>
              <span>{data.win_rate}%</span>
            </div>
          </div>

          {/* Match Reason */}
          {match && (
            <p className="text-sm text-muted-foreground italic">
              {t('lawyer.matchReason')}: {match.match_reason}
            </p>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Link to={`/lawyer/${data.id}`} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm">
                {t('lawyer.details')}
              </Button>
            </Link>
            <Button size="sm">{t('lawyer.contactLawyer')}</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
