import { lazy } from "react";
import { Navigate, type RouteObject } from "react-router-dom";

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

const PublicTrainingDetailPage = lazy(() =>
  import("@/website/pages/PublicTrainingDetailPage")
);

const GalleryPage = lazy(() =>
  import("@/website/pages/GalleryPage")
);

const ConsultancyPage = lazy(() =>
  import("@/website/pages/ConsultancyPage")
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

const EventsUpdatesPage = lazy(() =>
  import("@/website/pages/EventsUpdatesPage")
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
    path: routes.eventsUpdates,
    element: (
      <RouteSuspense>
        <WebsiteLayout>
          <EventsUpdatesPage />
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
    path: routes.legacyTrainings,
    element: <Navigate to={`${routes.home}#home-trainings`} replace />,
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
    element: <Navigate to={`${routes.home}#clients`} replace />,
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
