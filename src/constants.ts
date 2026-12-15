const BASE_URL = import.meta.env.BASE_URL;

export const ROUTER_BASENAME = BASE_URL.replace(/\/$/, "") || "/";
export const IS_MOCK_ONLY = window.location.hostname.endsWith("github.io");
export const DEFAULT_IMAGE_URL = `${BASE_URL}default/star-class-default.jpg`;
export const DEFAULT_VIDEO_URL = `${BASE_URL}default/star-class-default.mp4`;
export const MASS_MIN = 0;
export const MASS_MAX = 25;
export const CATALOG_PAGE_SIZE = 12;
