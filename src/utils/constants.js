export const APP_CONFIG = {
  NAME: 'CareerConnect',
  TAGLINE: 'Connecting Talent with Opportunities',
  API_BASE_URL: 'http://localhost:5001',
  DEFAULT_PAGE_SIZE: 6,
};

export const ROLES = {
  ADMIN: 'admin',
  USER: 'user',
};

export const STORAGE_KEYS = {
  AUTH_USER: 'careerconnect_auth_user',
  THEME: 'careerconnect_theme',
  RECENTLY_VIEWED: 'careerconnect_recently_viewed',
};

export const APPLICATION_STATUSES = [
  'Pending',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Accepted',
  'Rejected',
  'Withdrawn',
];

export const TRACKER_STATUSES = ['Applied', 'Interviewing', 'Offered'];
