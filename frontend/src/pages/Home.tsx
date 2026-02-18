import { Brain, Scale, ShieldCheck, Zap } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

import { Button } from '@/components/ui/button'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function Home() {
  const { t } = useTranslation()

  const features = [
    {
      icon: Brain,
      title: t('home.featureAI'),
      description: t('home.featureAIDesc'),
    },
    {
      icon: ShieldCheck,
      title: t('home.featureVerified'),
      description: t('home.featureVerifiedDesc'),
    },
    {
      icon: Zap,
      title: t('home.featureFast'),
      description: t('home.featureFastDesc'),
    },
  ]

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative py-20 md:py-32 px-4">
        <div className="container mx-auto text-center max-w-3xl">
          <div className="mb-6 flex justify-center">
            <Scale className="h-16 w-16 text-primary" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
            {t('home.heroTitle')}
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            {t('home.heroSubtitle')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/consult">
              <Button size="lg" className="w-full sm:w-auto text-base px-8">
                {t('home.ctaStart')}
              </Button>
            </Link>
            <Link to="/search">
              <Button size="lg" variant="outline" className="w-full sm:w-auto text-base px-8">
                {t('home.ctaBrowse')}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto max-w-5xl">
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="border-0 shadow-sm">
                <CardContent className="pt-6 text-center">
                  <div className="mb-4 flex justify-center">
                    <feature.icon className="h-10 w-10 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
