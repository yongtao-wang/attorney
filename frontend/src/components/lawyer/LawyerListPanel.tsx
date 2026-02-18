import { ChevronRight, Star, X } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { LawyerMatchResult } from '@/types'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

interface LawyerListPanelProps {
  matches: LawyerMatchResult[]
  selectedLawyerId?: string
  onSelectLawyer: (match: LawyerMatchResult) => void
  onCollapse: () => void
}

export function LawyerListPanel({
  matches,
  selectedLawyerId,
  onSelectLawyer,
  onCollapse,
}: LawyerListPanelProps) {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col h-full border-r bg-muted/30">
      {/* Panel Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b shrink-0">
        <div>
          <h2 className="text-sm font-semibold">
            {t('consult.matchFound', { count: matches.length })}
          </h2>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={onCollapse}
          title={t('consult.collapsePanel')}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Lawyer Cards */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {matches.map((match) => {
          const lawyer = match.lawyer
          const isSelected = selectedLawyerId === lawyer.id

          return (
            <Card
              key={lawyer.id}
              className={`p-3 cursor-pointer transition-all hover:shadow-md ${
                isSelected
                  ? 'ring-2 ring-primary bg-primary/5'
                  : 'hover:bg-accent/50'
              }`}
              onClick={() => onSelectLawyer(match)}
            >
              {/* Score + Name */}
              <div className="flex items-start justify-between mb-2">
                <div className="min-w-0 flex-1">
                  <h3 className="font-medium text-sm truncate">{lawyer.name}</h3>
                  <p className="text-xs text-muted-foreground truncate">{lawyer.firm}</p>
                </div>
                <div className="flex items-center gap-1 bg-primary/10 px-2 py-0.5 rounded-full shrink-0 ml-2">
                  <Star className="h-3 w-3 text-primary fill-primary" />
                  <span className="text-xs font-semibold text-primary">
                    {t('consult.matchScore')} {match.match_score}%
                  </span>
                </div>
              </div>

              {/* Bio */}
              {lawyer.bio && (
                <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                  {lawyer.bio}
                </p>
              )}

              {/* Specialties */}
              <div className="flex flex-wrap gap-1 mb-2">
                {lawyer.specialties.slice(0, 3).map((s, i) => (
                  <Badge key={i} variant="secondary" className="text-[10px] px-1.5 py-0">
                    {s}
                  </Badge>
                ))}
                {lawyer.specialties.length > 3 && (
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                    +{lawyer.specialties.length - 3}
                  </Badge>
                )}
              </div>

              {/* Key Stats */}
              <div className="flex gap-3 text-[11px] text-muted-foreground mb-2">
                <span>{lawyer.years_of_practice}{t('consult.yearsSuffix')}</span>
                <span>{lawyer.cases_handled} {t('consult.casesSuffix')}</span>
                <span>{t('lawyer.winRate')} {lawyer.win_rate}%</span>
              </div>

              {/* Match Reason */}
              <p className="text-xs text-muted-foreground line-clamp-2 italic">
                {match.match_reason}
              </p>

              {/* Actions */}
              <div className="flex gap-2 mt-2 pt-2 border-t">
                <Link to={`/lawyer/${lawyer.id}`} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
                  <Button variant="outline" size="sm" className="text-xs h-7 px-3">
                    {t('lawyer.details')}
                    <ChevronRight className="h-3 w-3 ml-1" />
                  </Button>
                </Link>
                <Button size="sm" className="text-xs h-7 px-3" onClick={(e) => e.stopPropagation()}>
                  {t('lawyer.contactLawyer')}
                </Button>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
