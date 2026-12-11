export const routes = {
  home: "/",
  contact: "/contact",
  login: "/login",
  changePassword: "/change-password",
  dashboard: "/dashboard",

  adminTrainings: "/admin/trainings",
  adminEvents: "/admin/events",
  adminGallery: "/admin/gallery",
  createTraining: "/admin/trainings/new",
  editTraining: "/admin/trainings/:trainingId/edit",
  editTrainingFor: (trainingId: string) =>
    `/admin/trainings/${encodeURIComponent(trainingId)}/edit`,
  previewTraining: "/admin/trainings/:trainingId/preview",
  previewTrainingFor: (trainingId: string) =>
    `/admin/trainings/${encodeURIComponent(trainingId)}/preview`,

  surveyDashboard: "/admin/surveys",
  surveys: "/surveys",
  pendingSurveyReviews: "/surveys?status=UNDER_REVIEW",
  createSurvey: "/surveys/new",
  surveyDetails: "/surveys/:surveyId",
  surveyDetailsFor: (surveyId: string) =>
    `/surveys/${encodeURIComponent(surveyId)}`,

  publicSurveys: "/public/surveys",
  publicSurvey: "/public/surveys/:publicToken",
  publicSurveyFor: (publicToken: string) =>
    `/public/surveys/${encodeURIComponent(publicToken)}`,
  publicSurveyShare: "/public/surveys/share/:shareToken",
  publicSurveyShareFor: (shareToken: string) =>
    `/public/surveys/share/${encodeURIComponent(shareToken)}`,

  // Website routes
  about: "/about",
  services: "/services",
  trainings: "/#home-trainings",
  legacyTrainings: "/trainings",
  publicTraining: "/trainings/:slug",
  publicTrainingFor: (slug: string) => `/trainings/${encodeURIComponent(slug)}`,
  gallery: "/gallery",
  galleryAlbum: "/gallery/:slug",
  galleryAlbumFor: (slug: string) => `/gallery/${encodeURIComponent(slug)}`,
  consultancy: "/consultancy",
  consultancyService: "/consultancy/:slug",
  consultancyServiceFor: (slug: string) => `/consultancy/${encodeURIComponent(slug)}`,
  partners: "/partners",
  privacyPolicy: "/privacy-policy",
  termsAndConditions: "/terms-and-conditions",
  disclaimer: "/disclaimer",

  blog: "/blog",
  blogArticle: "/blog/:slug",
  eventsUpdates: "/events-updates",

  adminConsulting: "/admin/consulting",
  adminBlog: "/admin/blog",
  adminVisitorAnalytics: "/admin/visitors",
  createBlogArticle: "/admin/blog/create",
  editBlogArticle: "/admin/blog/:id/edit",
  previewBlogArticle: "/admin/blog/:id/preview",
} as const;
