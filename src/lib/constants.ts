export const APP_CONFIG = {
  name: "Provia Admin",
  description: "Provia platform administration",
  defaultPageSize: 20,
} as const;

export const ROUTES = {
  dashboard: "/",
  login: "/login",
  administrators: "/administrators",
  users: "/users",
  providers: "/providers",
  verifications: "/verifications",
  skillAssessments: "/skill-assessments",
  catalogue: "/catalogue",
  audit: "/audit",
} as const;
