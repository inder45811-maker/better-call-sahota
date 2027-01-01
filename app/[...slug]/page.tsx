import type { Metadata } from 'next';
import Link from 'next/link';
import { SportsPlanningPage } from '@/components/sports-planning';
import { MeetSimPage } from '@/components/meet-sim';
import { AnalyticsPreference } from '@/components/site-analytics';
import { notFound, permanentRedirect } from 'next/navigation';
import { ArrowUpRight, Check, Info, Camera as Instagram, Phone, MessageCircle } from 'lucide-react';
import { TikTokIcon } from '@/components/icons';
import {
  PageIntro,
  ReviewButton,
  ArticleCards,
  StoryCards,
  ReviewJourney,
  StaticStages,
  RelatedPillars,
} from '@/components/content';
import { Faq } from '@/components/faq';
import { EnquiryForm } from '@/components/enquiry-form';
import { IhtCalculator } from '@/components/iht-calculator';
import { ContactLink } from '@/components/site-shell';
import services from '@/lib/services.json';
import { serviceGuides } from '@/lib/service-guides';
import { pillars, site } from '@/lib/site';
import { articles, stories } from '@/lib/editorial';
import { legalPages } from '@/lib/legal';
import { pageMetadata, pageCatalog, pageStructuredData, getPage } from '@/lib/seo';
import { StructuredData, QuickAnswer, ContentSources } from '@/components/search-content';
import {
  serviceAnswers,
  hubAnswers,
  calculatorAnswer,
  articleAnswers,
  CONTENT_UPDATED,
  CONTENT_UPDATED_LABEL,
} from '@/lib/search-content';
type PageProps = { params: Promise<{ slug: string[] }> };
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  return pageMetadata((await params).slug.join('/'));
}
export function generateStaticParams() {
  return pageCatalog.filter((p) => p.path).map((p) => ({ slug: p.path.split('/') }));
}
export default async function ContentPage({ params }: PageProps) {
  const path = (await params).slug.join('/');
  if (path === 'videos') permanentRedirect('/insights');
  if (!getPage(path)) notFound();
  return (
    <>
      <StructuredData value={pageStructuredData(path)} />
      <PageContent path={path} />
    </>
  );
}
function PageContent({ path }: { path: string }) {
  const pillar = pillars.find((p) => p.slug === path),
    service = services.find((s) => s.pillar + '/' + s.slug === path),
    article = articles.find((a) => 'insights/' + a.slug === path),
    story = stories.find((s) => 'case-studies/' + s.slug === path),
    legal = legalPages[path];
  if (path === 'footballers-and-sports-professionals') return <SportsPlanningPage />;
  if (pillar)
    return (
      <main id="main">
        <PageIntro eyebrow={pillar.title} title={pillar.lead} description={pillar.description} />
        <div className="container hub-answer">
          <QuickAnswer content={hubAnswers[path]} />
        </div>
        <section className="container hub-layout">
          <aside className="hub-aside">
            <img
              src={'/images/' + (pillar.slug === 'estate-planning' ? 'estate-legacy' : pillar.slug === 'financial-advice' ? 'financial-study' : 'property-residence') + '.webp'}
              width="1000"
              height="1250"
              alt={
                pillar.slug === 'estate-planning'
                  ? 'An ivory family document folio and brass clock on a walnut desk'
                  : pillar.slug === 'financial-advice'
                    ? 'A burgundy planning folio in a warmly lit walnut study'
                    : 'Brass house keys in a burgundy tray in a traditional townhouse'
              }
            />
            <div>
              <p className="eyebrow">THE BIGGER PICTURE</p>
              <h3>{pillar.subtitle}</h3>
              <Link href="/the-plan" className="text-link">
                See how it connects <ArrowUpRight size={17} />
              </Link>
            </div>
          </aside>
          <div className="service-list">
            {services
              .filter((s) => s.pillar === pillar.slug)
              .map((s, i) => (
                <Link className="service-row" key={s.slug} href={'/' + s.pillar + '/' + s.slug}>
                  <span className="row-number">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h2>{s.title}</h2>
                    <p>{s.description}</p>
                  </div>
                  <ArrowUpRight size={22} />
                </Link>
              ))}
          </div>
        </section>
        <section className="container section">
          <div className="sports-related">
            <p className="eyebrow">SPECIALIST PLANNING</p>
            <h2>Footballers &amp; Sports Professionals</h2>
            <p>
              Bring your career, family, property and future plans into one connected conversation.
            </p>
            <Link href="/footballers-and-sports-professionals" className="text-link">
              Explore planning for your sporting career <ArrowUpRight size={18} />
            </Link>
          </div>
          <ContentSources sources={hubAnswers[path].sources} />
          <div className="inline-review">
            <div>
              <h2>Not sure where to begin?</h2>
              <p>A conversation can help identify what needs attention first.</p>
            </div>
            <ReviewButton />
          </div>
        </section>
      </main>
    );
  if (service) {
    const category = pillars.find((p) => p.slug === service.pillar)!;
    const guide = serviceGuides[service.slug];
    return (
      <main id="main">
        <PageIntro
          eyebrow={category.title}
          title={service.title}
          description={service.description}
          breadcrumb={{ label: category.title, href: '/' + category.slug }}
        />
        <section className="container service-detail">
          <article>
            <QuickAnswer content={serviceAnswers[service.slug]} />
            <p className="service-intro">{service.intro}</p>
            <h2>What this can help you explore</h2>
            <ul className="check-list">
              {service.helps.map((t) => (
                <li key={t}>
                  <Check size={19} />
                  {t}
                </li>
              ))}
            </ul>
            <div className="consideration-box">
              <Info size={23} />
              <div>
                <h3>Things to consider</h3>
                {service.considerations.map((t) => (
                  <p key={t}>{t}</p>
                ))}
              </div>
            </div>
            {guide && (
              <div className="service-guide">
                {guide.sections.map((section) => (
                  <section key={section.title}>
                    <h2>{section.title}</h2>
                    <p>{section.text}</p>
                  </section>
                ))}
                <h2>What to bring to your initial review</h2>
                <p>You do not need every document ready to get in touch. These details can help make the conversation more useful.</p>
                <ul className="check-list">
                  {guide.checklist.map((item) => <li key={item}><Check size={19} aria-hidden="true" /><span>{item}</span></li>)}
                </ul>
                <h2>Costs and next steps</h2>
                <p>The initial Financial &amp; Estate Review is complimentary. If further work is appropriate, the provider, scope and fees will be explained and agreed in writing before you proceed.</p>
                <nav aria-label="Related planning guides">
                  <ul>
                    {guide.links.map((link) => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}
                  </ul>
                </nav>
              </div>
            )}
            <h2>Your questions, answered.</h2>
            <Faq items={service.faqs} />
            <ContentSources sources={serviceAnswers[service.slug].sources} updated={guide?.updated} />
            <div className="provider-note">
              <h3>Who provides this service?</h3>
              <p>
                {service.pillar === 'estate-planning'
                  ? 'Estate-planning services are outside FCA regulation. The legal provider, supported jurisdiction and terms must be confirmed before work begins.'
                  : 'The provider, applicable permissions, advice scope and terms must be confirmed before you proceed. Regulatory treatment and protections vary by service and product.'}
              </p>
              <Link href="/regulatory-information">
                Regulatory information <ArrowUpRight size={14} />
              </Link>
            </div>
          </article>
          <aside className="service-review">
            <p className="eyebrow">YOUR NEXT STEP</p>
            <h3>
              Let’s look at
              <br />
              <em>your bigger picture.</em>
            </h3>
            <p>Start with your questions. A review can help put the next decisions in context.</p>
            <ReviewButton />
            <div className="contact-row">
              <ContactLink type="phone" />
              <ContactLink type="whatsapp" />
            </div>
            <hr />
            <p className="eyebrow">ALSO WORTH EXPLORING</p>
            {service.related.map((slug) => {
              const related = services.find((s) => s.slug === slug)!;
              return (
                <Link
                  className="related-service"
                  key={slug}
                  href={'/' + related.pillar + '/' + slug}
                >
                  {related.title}
                  <ArrowUpRight size={16} />
                </Link>
              );
            })}
          </aside>
        </section>
      </main>
    );
  }
  if (path === 'the-plan')
    return (
      <main id="main">
        <PageIntro
          eyebrow="THE PLAN"
          title={'Every chapter.\nConnected.'}
          description="Build, grow, protect and pass on. Four connected areas of planning, with your life at the centre."
        />
        <section className="container">
          <StaticStages />
        </section>
        <section className="section review-section">
          <div className="container">
            <div className="center-heading">
              <p className="eyebrow">HOW YOUR REVIEW WORKS</p>
              <h2>A clear place to start.</h2>
            </div>
            <ReviewJourney />
            <div className="center-action">
              <ReviewButton />
            </div>
          </div>
        </section>
      </main>
    );
  if (path === 'meet-sim') return <MeetSimPage />;
  if (path === 'family-wealth-check')
    return (
      <main id="main">
        <PageIntro
          eyebrow="FAMILY WEALTH CHECK"
          title={'You have built a home and a life together.\nHas your family’s plan kept up?'}
          description="A new home, growing family or change in circumstances can leave arrangements out of date. Six short questions will help you identify topics worth discussing across wills, decision-making arrangements, protection and inheritance planning."
        />
        <section className="container booking-layout">
          <aside>
            <h2>What you’ll get</h2>
            <p>Get discussion prompts based on your answers. You can then request a complimentary initial conversation with Simran.</p>
            <p>The initial conversation helps clarify priorities and next steps. Any bespoke advice or legal work is scoped and priced separately.</p>
            <Link className="text-link" href="/book-review">Ready to talk? Request a review</Link>
          </aside>
          <div id="family-check">
            <EnquiryForm audience="family" />
          </div>
        </section>
      </main>
    );
  if (path === 'book-review')
    return (
      <main id="main">
        <PageIntro
          eyebrow="COMPLIMENTARY FINANCIAL & ESTATE REVIEW"
          title={'Request a Financial & Estate Review'}
          description="A focused, complimentary initial review with Simran Sahota to look across your family protection, property, existing Wills and trusts, and inheritance-tax considerations."
        />
        <section className="container booking-layout">
          <aside>
            <p className="eyebrow">YOUR INITIAL REVIEW</p>
            <h2>
              What we’ll look at
              <br />
              <em>in your conversation.</em>
            </h2>
            <p>
              You don’t need every document ready or to know which service you need. We review your overall picture:
            </p>
            <ul className="check-list">
              {[
                'Your family and who you want to protect',
                'Property and other significant assets',
                'Existing Wills, trusts and LPAs',
                'Mortgages and existing protection',
                'Potential inheritance-tax considerations',
                'Gaps or areas that may require further advice',
                'Your priorities and sensible next steps',
              ].map((t) => (
                <li key={t}>
                  <Check size={18} />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <div className="booking-expectation">
              <div className="review-fee-header">
                <span className="eyebrow">REVIEW FORMAT & COST</span>
                <span className="badge-complimentary">Complimentary</span>
              </div>
              <p>
                <strong>Initial review: Complimentary.</strong> An exploratory conversation to understand your situation and identify your priorities.
              </p>
              <p className="fee-disclosure-subtext">
                If further advice or legal implementation is appropriate, the provider, scope and any applicable fees will be clearly explained and agreed with you in writing before you proceed.
              </p>
              <p>The form sends a request. Sim will contact you to agree a suitable time{site.reviewResponseTime ? ' ' + site.reviewResponseTime : ''}.</p>
              <p className="booking-disclaimer-note">
                The initial review is an exploratory discovery meeting. Regulated financial advice or formal legal services follow separate engagement with the relevant provider.
              </p>
            </div>
            <div className="contact-row">
              <ContactLink type="phone" />
              <ContactLink type="whatsapp" />
            </div>
          </aside>
          <div id="request-review" tabIndex={-1}>
            <EnquiryForm />
          </div>
        </section>
      </main>
    );
  if (path === 'contact')
    return (
      <main id="main">
        <PageIntro
          eyebrow="CONTACT"
          title={'Good questions.\nStart here.'}
          description="A change in your life, a question about your plans or a feeling it’s time to get organised. Let’s start with that."
        />
        <section className="container contact-options" id="direct-contact">
          <a href={site.instagram} target="_blank" rel="noreferrer">
            <Instagram size={27} />
            <h2>Find Sim on Instagram</h2>
            <p>@bettercallsimuk</p>
            <span className="text-link">
              Open the profile <ArrowUpRight size={17} />
            </span>
          </a>
          <a href={site.tiktok} target="_blank" rel="noreferrer">
            <TikTokIcon size={27} />
            <h2>Follow Sim on TikTok</h2>
            <p>@bettercallsimuk</p>
            <span className="text-link">
              Open TikTok <ArrowUpRight size={17} />
            </span>
          </a>
          <div>
            <Phone size={27} />
            <h2>Prefer a call?</h2>
            <p>Speak to Sim from anywhere in the UK.</p>
            {site.phone ? (
              <ContactLink type="phone">{site.phone}</ContactLink>
            ) : (
              <p>
                The business telephone number is awaiting verification. You can request a callback
                through the review form.
              </p>
            )}
          </div>
          <div>
            <MessageCircle size={27} />
            <h2>A quick WhatsApp</h2>
            {site.whatsapp ? (
              <ContactLink type="whatsapp" />
            ) : (
              <p>
                The official WhatsApp number is awaiting verification. The Instagram profile is
                available now.
              </p>
            )}
          </div>
        </section>
        <section className="section container">
          <EnquiryForm />
        </section>
      </main>
    );
  if (path === 'iht-calculator')
    return (
      <main id="main">
        <PageIntro
          eyebrow="INHERITANCE TAX CALCULATOR"
          title={'Your estate.\nA little more clarity.'}
          description="Build an illustrative picture of your estate and request a report to save and discuss. No obligation to subscribe to marketing."
        />
        <section className="container calculator-section">
          <IhtCalculator />
        </section>
        <section className="container calculator-explainer">
          <QuickAnswer content={calculatorAnswer} />
          <Link href="/estate-planning/inheritance-tax-planning" className="text-link">
            Explore inheritance tax planning <ArrowUpRight size={17} />
          </Link>
          <ContentSources sources={calculatorAnswer.sources} />
        </section>
      </main>
    );
  if (path === 'insights' || path === 'videos')
    return (
      <main id="main">
        <PageIntro
          eyebrow="INSIGHTS & VIDEOS"
          title={'A little knowledge.\nMore confidence.'}
          description="Plain-English starting points for the decisions that shape your financial and family life."
        />
        <section className="container insights-section">
          <ArticleCards />
          <div className="video-section">
            <div>
              <p className="eyebrow">MORE FROM SIM</p>
              <h2>
                Conversations worth
                <br />
                <em>making time for.</em>
              </h2>
              <p>
                Visit Sim’s Instagram and TikTok for posts and videos. Selected website videos will appear here
                once the media, captions and transcripts are supplied.
              </p>
            </div>
            <div className="video-social-links">
              <a className="video-instagram" href={site.instagram} target="_blank" rel="noreferrer">
                <Instagram size={40} strokeWidth={1} />
                <span>@bettercallsimuk</span>
                <strong>Explore Sim’s Instagram</strong>
                <ArrowUpRight size={22} />
              </a>
              <a className="video-instagram" href={site.tiktok} target="_blank" rel="noreferrer">
                <TikTokIcon size={40} />
                <span>@bettercallsimuk</span>
                <strong>Follow Sim on TikTok</strong>
                <ArrowUpRight size={22} />
              </a>
            </div>
          </div>
        </section>
      </main>
    );
  if (article)
    return (
      <main id="main">
        <PageIntro
          eyebrow={article.category}
          title={article.title}
          description={article.description}
          breadcrumb={{ label: 'Insights', href: '/insights' }}
        />
        <article className="article-body container">
          <div className="reading-meta">
            Published by <Link href="/meet-sim">Better Call Sim</Link> · Updated{' '}
            <time dateTime={CONTENT_UPDATED}>{CONTENT_UPDATED_LABEL}</time> · Educational guide
          </div>
          <div className="article-summary">
            <h2>In brief</h2>
            <p>{articleAnswers[article.slug]}</p>
          </div>
          <nav className="article-contents" aria-label="On this page">
            <p className="eyebrow">ON THIS PAGE</p>
            <ul>
              {article.paragraphs.map(([title], i) => (
                <li key={title}>
                  <a href={'#guide-section-' + (i + 1)}>{title}</a>
                </li>
              ))}
            </ul>
          </nav>
          {article.paragraphs.map(([title, text], i) => (
            <section key={title} id={'guide-section-' + (i + 1)}>
              <h2>{title}</h2>
              <p>{text}</p>
            </section>
          ))}
          <p className="source-links">
            Source:{' '}
            <a href={article.source} target="_blank" rel="noreferrer">
              {article.sourceName}
            </a>
          </p>
          <div className="notice">
            General information only. The appropriate options depend on your circumstances and the
            rules in force. This guide is not personal advice.
          </div>
          <div className="article-actions" style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', marginTop: '28px' }}>
            <Link className="button" href="/book-review">
              Book Your Complimentary Review <ArrowUpRight size={17} />
            </Link>
            <Link className="button button-light" href={article.related}>
              Explore related service <ArrowUpRight size={17} />
            </Link>
          </div>
        </article>
      </main>
    );
  if (path === 'case-studies')
    return (
      <main id="main">
        <PageIntro
          eyebrow="PLANNING SCENARIOS"
          title={'Different lives.\nA connected approach.'}
          description="Explore how related decisions come together across family, retirement and business planning. These are illustrative examples based on common planning situations."
        />
        <section className="container stories-section">
          <StoryCards />
          <p className="notice">
            Client planning scenarios are anonymised for confidentiality and compliance. Identifying details have been changed.
          </p>
        </section>
      </main>
    );
  if (story)
    return (
      <main id="main">
        <PageIntro
          eyebrow={story.category}
          title={story.title}
          description={story.description}
          breadcrumb={{ label: 'Planning scenarios', href: '/case-studies' }}
        />
        <article className="container article-body">
          <p className="scenario-label">ANONYMISED PLANNING SCENARIO — ILLUSTRATIVE CASE STUDY</p>
          <section>
            <h2>The problem</h2>
            <p>{story.situation}</p>
          </section>
          <section>
            <h2>What was identified</h2>
            <ul className="check-list">
              {story.priorities.map((t) => (
                <li key={t}>
                  <Check size={18} />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2>What was considered</h2>
            <p>{story.approach}</p>
          </section>
          <section>
            <h2>What changed</h2>
            <p>{story.outcome}</p>
          </section>
          <div className="article-actions" style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', marginTop: '28px' }}>
            <Link href="/book-review" className="button">
              Book Your Complimentary Review <ArrowUpRight size={17} />
            </Link>
            <Link href={story.related} className="button button-light">
              Explore the related service <ArrowUpRight size={17} />
            </Link>
          </div>
        </article>
      </main>
    );
  if (legal)
    return (
      <main id="main">
        <PageIntro eyebrow="USEFUL INFORMATION" title={legal.title} description={legal.intro} />
        <article className="container article-body legal-body">
          {path === 'cookies' && <AnalyticsPreference />}
          {legal.sections.map((section) => (
            <section key={section.title}>
              <h2>{section.title}</h2>
              <p>{section.text}</p>
            </section>
          ))}
          {path === 'regulatory-information' && (
            <a
              className="text-link"
              href="https://register.fca.org.uk/"
              target="_blank"
              rel="noreferrer"
            >
              Check the FCA Register <ArrowUpRight size={17} />
            </a>
          )}
          <p className="reading-meta">
            Last updated: {path === 'cookies' || path === 'privacy' ? 'November' : 'September'} 2026.
          </p>
        </article>
      </main>
    );
  notFound();
}
