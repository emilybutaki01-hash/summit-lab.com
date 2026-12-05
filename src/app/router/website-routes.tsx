import { lazy } from "react";
import type { RouteObject } from "react-router-dom";

import { routes } from "@/config/routes.config";
import { RouteSuspense } from "./RouteSuspense";
import { ContactSection } from "@/website/sections/ContactSection"
import AboutPage from "@/website/pages/AboutPage";
import ServicesPage from "@/website/pages/ServicesPage";

const CorporateHomePage = lazy(() =>
  import("@/website/pages/CorporateHomePage").then(
    ({ CorporateHomePage }) => ({ default: CorporateHomePage })
  )
);

const PublicSurveyCatalogPage = lazy(() =>
  import("@/website/pages/PublicSurveyCatalogPage").then(
    ({ PublicSurveyCatalogPage }) => ({ default: PublicSurveyCatalogPage })
  )
);

const PublicSurvey = lazy(() =>
  import("@/features/surveys/pages/public-survey").then(
    ({ PublicSurvey }) => ({ default: PublicSurvey })
  )
);

const TrainingsPage = lazy(() =>
  import("@/website/pages/TrainingsPage")
);

const PublicTrainingDetailPage = lazy(() =>
  import("@/website/pages/PublicTrainingDetailPage")
);

const GalleryPage = lazy(() =>
  import("@/website/pages/GalleryPage")
);

const ConsultancyPage = lazy(() =>
  import("@/website/pages/ConsultancyPage")
);

const PartnersPage = lazy(() =>
  import("@/website/pages/PartnersPage")
);

const LegalDocumentPage = lazy(() =>
  import("@/website/pages/LegalDocumentPage").then(
    ({ LegalDocumentPage }) => ({ default: LegalDocumentPage })
  )
);

const BlogLandingPage = lazy(() =>
  import("@/features/blog/pages/public/BlogLandingPage")
);

const VisitorTracker = lazy(() =>
  import("@/features/visitors/components/VisitorTracker").then(
    ({ VisitorTracker }) => ({ default: VisitorTracker })
  )
);

const ArticleDetailPage = lazy(() =>
  import("@/features/blog/pages/public/ArticleDetailPage")
);

const WebsiteLayout = lazy(() =>
  import("@/website/layouts/WebsiteLayout").then(
    ({ WebsiteLayout }) => ({ default: WebsiteLayout })
  )
);

export const websiteRoutes: RouteObject[] = [
  {
    path: routes.home,
    element: (
      <RouteSuspense>
        <WebsiteLayout>
          <CorporateHomePage />
        </WebsiteLayout>
      </RouteSuspense>
    ),
  },
  {
    path: routes.contact,
    element: (
      <RouteSuspense>
        <WebsiteLayout>
          <ContactSection />
        </WebsiteLayout>
      </RouteSuspense>
    ),
  },
  {
    path: routes.about,
    element: (
      <RouteSuspense>
        <WebsiteLayout>
          <AboutPage />
        </WebsiteLayout>
      </RouteSuspense>
    ),
  },
  {
    path: routes.services,
    element: (
      <RouteSuspense>
        <WebsiteLayout>
          <ServicesPage />
        </WebsiteLayout>
      </RouteSuspense>
    ),
  },

  {
    path: routes.publicSurveys,
    element: (
      <RouteSuspense>
        <WebsiteLayout>
          <PublicSurveyCatalogPage />
        </WebsiteLayout>
      </RouteSuspense>
    ),
  },

  {
    path: routes.publicSurvey,
    element: (
      <RouteSuspense>
        <VisitorTracker />
        <PublicSurvey />
      </RouteSuspense>
    ),
  },
  {
    path: routes.publicSurveyShare,
    element: (
      <RouteSuspense>
        <VisitorTracker />
        <PublicSurvey />
      </RouteSuspense>
    ),
  },

  {
    path: "/trainings",
    element: (
      <RouteSuspense>
        <WebsiteLayout>
          <TrainingsPage />
        </WebsiteLayout>
      </RouteSuspense>
    ),
  },
  {
    path: routes.publicTraining,
    element: (
      <RouteSuspense>
        <WebsiteLayout>
          <PublicTrainingDetailPage />
        </WebsiteLayout>
      </RouteSuspense>
    ),
  },
  {
    path: routes.gallery,
    element: (
      <RouteSuspense>
        <WebsiteLayout>
          <GalleryPage />
        </WebsiteLayout>
      </RouteSuspense>
    ),
  },
  {
    path: routes.galleryAlbum,
    element: (
      <RouteSuspense>
        <WebsiteLayout>
          <GalleryPage />
        </WebsiteLayout>
      </RouteSuspense>
    ),
  },
  {
    path: routes.consultancy,
    element: (
      <RouteSuspense>
        <WebsiteLayout>
          <ConsultancyPage />
        </WebsiteLayout>
      </RouteSuspense>
    ),
  },
  {
    path: routes.consultancyService,
    element: (
      <RouteSuspense>
        <WebsiteLayout>
          <ConsultancyPage />
        </WebsiteLayout>
      </RouteSuspense>
    ),
  },
  {
    path: routes.partners,
    element: (
      <RouteSuspense>
        <WebsiteLayout>
          <PartnersPage />
        </WebsiteLayout>
      </RouteSuspense>
    ),
  },
  {
    path: routes.privacyPolicy,
    element: (
      <RouteSuspense>
        <WebsiteLayout>
          <LegalDocumentPage documentId="privacy-policy" />
        </WebsiteLayout>
      </RouteSuspense>
    ),
  },
  {
    path: routes.termsAndConditions,
    element: (
      <RouteSuspense>
        <WebsiteLayout>
          <LegalDocumentPage documentId="terms-and-conditions" />
        </WebsiteLayout>
      </RouteSuspense>
    ),
  },
  {
    path: routes.disclaimer,
    element: (
      <RouteSuspense>
        <WebsiteLayout>
          <LegalDocumentPage documentId="disclaimer" />
        </WebsiteLayout>
      </RouteSuspense>
    ),
  },
  {
    path: routes.blog,
    element: (
      <RouteSuspense>
        <WebsiteLayout>
          <BlogLandingPage />
        </WebsiteLayout>
      </RouteSuspense>
    ),
  },
  {
    path: routes.blogArticle,
    element: (
      <RouteSuspense>
        <WebsiteLayout>
          <ArticleDetailPage />
        </WebsiteLayout>
      </RouteSuspense>
    ),
  },
];
