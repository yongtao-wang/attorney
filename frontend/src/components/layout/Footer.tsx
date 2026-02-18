import { Scale } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="border-t bg-muted/50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              © 2026 {t('common.appName')}. All rights reserved.
            </span>
          </div>
          <p className="text-xs text-muted-foreground max-w-md text-center md:text-right">
            {t('consult.disclaimer')}
          </p>
        </div>
      </div>
    </footer>
  )
}
