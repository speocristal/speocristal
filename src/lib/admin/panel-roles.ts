/**
 * Roluri panou (ordine în dropdown Membri):
 * Administrator → Moderator → Editor → Membru → Suspendat
 *
 * Administrator (admins.role = admin):
 * - Invitații / ștergere membru, istoric șterse, promovare administrator & moderator
 *
 * Moderator (admins.role = moderator) — fost „Editor”:
 * - Conținut site, rapoarte & registru (inclusiv ștergere), gestionare membri
 * - Setare rol Editor / Membru / Suspendat (nu Administrator / Moderator)
 *
 * Editor (admins.role = editor):
 * - Rapoarte de tură & registru peșteri: adaugă, editează (fără ștergere)
 * - Membri club: doar vizualizare
 *
 * Membru (membru_club): spațiul /admin/membru — citire rapoarte & director
 *
 * Nimeni nu își poate schimba propriul rol din listă.
 */

export const ADMIN_ONLY_INVITE_MESSAGE =
  "Doar administratorii pot invita membri.";
