/** Cont principal al clubului — rol administrator, nemodificabil din panou. */
export const PRIMARY_ADMIN_EMAIL = "speocristal@gmail.com";

export function isPrimaryAdminEmail(email: string): boolean {
  return email.trim().toLowerCase() === PRIMARY_ADMIN_EMAIL;
}
