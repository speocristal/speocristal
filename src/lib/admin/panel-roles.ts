/**
 * Drepturi panou — editor = tot panoul, minus drepturile strict de administrator.
 *
 * Doar administrator (admins.role = admin):
 * - Invită / retrimite invitații membri
 * - Ștergere membru
 * - Setează rolul „Administrator” pentru alții
 * - Modifică rolul unui cont administrator existent
 *
 * Editor + administrator (isAdmin):
 * - Conținut site, rapoarte, peșteri, lista membri, reset parolă
 * - Setare rol Membru / Editor / Suspendat (nu Administrator)
 *
 * Nimeni (inclusiv admin):
 * - Nu își poate schimba propriul rol din listă
 */

export const ADMIN_ONLY_INVITE_MESSAGE =
  "Doar administratorii pot invita membri.";
