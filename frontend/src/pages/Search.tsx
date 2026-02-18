import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Lawyer } from '@/types'
import { LawyerCard } from '@/components/lawyer/LawyerCard'
import { Search as SearchIcon } from 'lucide-react'
import { fetchLawyers } from '@/lib/api'
import { useTranslation } from 'react-i18next'

export default function Search() {
  const { t } = useTranslation()
  const [lawyers, setLawyers] = useState<Lawyer[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [specialty, setSpecialty] = useState('')
  const [jurisdiction, setJurisdiction] = useState('')
  const [page, setPage] = useState(1)

  const loadLawyers = async () => {
    setLoading(true)
    try {
      const result = await fetchLawyers({
        specialty: specialty || undefined,
        jurisdiction: jurisdiction || undefined,
        page,
        page_size: 10,
      })
      setLawyers(result.lawyers)
      setTotal(result.total)
    } catch {
      setLawyers([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadLawyers()
  }, [page])

  const handleSearch = () => {
    setPage(1)
    loadLawyers()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch()
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">{t('search.title')}</h1>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <Input
          placeholder={t('search.filterSpecialty')}
          value={specialty}
          onChange={(e) => setSpecialty(e.target.value)}
          onKeyDown={handleKeyDown}
          className="sm:flex-1"
        />
        <Input
          placeholder={t('search.filterLocation')}
          value={jurisdiction}
          onChange={(e) => setJurisdiction(e.target.value)}
          onKeyDown={handleKeyDown}
          className="sm:flex-1"
        />
        <Button onClick={handleSearch} className="gap-2">
          <SearchIcon className="h-4 w-4" />
          {t('common.search')}
        </Button>
      </div>

      {/* Results */}
      {loading ? (
        <p className="text-center text-muted-foreground py-8">{t('common.loading')}</p>
      ) : lawyers.length === 0 ? (
        <p className="text-center text-muted-foreground py-8">{t('search.noResults')}</p>
      ) : (
        <>
          <p className="text-sm text-muted-foreground mb-4">
            {t('search.results', { count: total })}
          </p>
          <div className="space-y-4">
            {lawyers.map((lawyer) => (
              <LawyerCard key={lawyer.id} lawyer={lawyer} />
            ))}
          </div>

          {/* Pagination */}
          {total > 10 && (
            <div className="flex justify-center gap-2 mt-6">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                {t('common.back')}
              </Button>
              <span className="flex items-center text-sm text-muted-foreground">
                {page} / {Math.ceil(total / 10)}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= Math.ceil(total / 10)}
                onClick={() => setPage((p) => p + 1)}
              >
                {t('common.next')}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
