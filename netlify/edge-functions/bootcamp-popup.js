// Bootcamp pop-up turned off sitewide (Dec 2026). This function no longer adds anything to pages.
export default async (request, context) => context.next();

export const config = {
  path: "/__bootcamp-popup-off",
};
