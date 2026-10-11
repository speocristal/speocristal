# Media pe Cloudflare R2

Upload din admin → **doar R2** (API S3-compatible). Supabase rămâne pentru DB/auth, nu pentru fișiere.

## 1. Bucket Cloudflare

- Nume: **`speocristal-media`**, Standard, EEUR.
- **Public access:** custom domain (`media.speocristal.ro`) sau **Public Development URL** (`*.r2.dev`).
- **Account API token:** Object Read & Write pe `speocristal-media` → Access Key + Secret (pentru S3 clients).

**Key-uri în bucket** (păstrează la migrare):

| Pattern | Unde |
|---------|------|
| `pesteri/YYYY/MM/uuid.webp` | Peșteri |
| `pagini-hero/YYYY/MM/uuid.webp` | Hero, sponsori |
| `istorie/YYYY/MM/uuid.webp` | Istorie |
| `YYYY/MM/uuid.webp` | Noutăți |

## 2. Variabile de mediu

**Local:** `.env`. **Producție:** același set; **rebuild** dacă schimbi `NEXT_PUBLIC_MEDIA_URL`.

```env
NEXT_PUBLIC_MEDIA_URL=https://pub-xxxx.r2.dev

R2_BUCKET_NAME=speocristal-media
R2_REGION=auto
R2_S3_API_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
```

- `NEXT_PUBLIC_MEDIA_URL` = ce vede browserul.
- `R2_S3_API_ENDPOINT` = doar upload (din R2 Overview → S3 API).

## 3. Migrare conținut (fără copiere bulk)

Strategie practică: **SQL** → toate URL-urile pointează la R2; unde fișierul lipsește în bucket, **reîncarci sau ștergi din admin**.

Script complet: [`migrate-media-to-r2.sql`](./migrate-media-to-r2.sql).

Exemplu replace (adaptează host-urile):

```sql
-- Supabase public storage → R2
UPDATE home_sponsori
SET logo_url = replace(
  logo_url,
  'https://pwepyutzjkgulibnooir.supabase.co/storage/v1/object/public/noutati/',
  'https://pub-xxxx.r2.dev/'
)
WHERE logo_url LIKE '%supabase.co/storage/v1/object/public/%';
```

Repetă pentru `pagini_hero.imagine_url`, `noutati.imagine_coperta`, `pesteri.imagine_coperta`, array-uri `galerie` (vezi mai jos).

Galerii (`text[]`):

```sql
UPDATE noutati
SET galerie = ARRAY(SELECT replace(u, 'OLD_PREFIX', 'NEW_PREFIX') FROM unnest(galerie) u)
WHERE EXISTS (SELECT 1 FROM unnest(galerie) u WHERE u LIKE 'OLD_PREFIX%');
```

## 4. Verificare

1. `npm run dev` → admin → upload test.
2. URL deschis în browser → 200.
3. Salvează conținut → apare pe site.

## 5. Producție (Hostinger)

Env R2 + `npm run build` + deploy. Revoke token-uri expuse și folosește token nou.
