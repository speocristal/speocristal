# Imagini pe AWS S3

## 1. Bucket

Proiectul folosește bucket-ul **`amzn-speocristal-81`** în regiunea **Europe (Stockholm) — `eu-north-1`**.

## 2. Acces public la citire (site-ul afișează URL-uri directe)

În AWS Console → S3 → bucket → **Permissions**:

1. **Block public access** — dezactivează blocarea pentru bucket public de read (doar GetObject).
2. **Bucket policy** (exemplu — înlocuiește `NUME-BUCKET`):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::amzn-speocristal-81/*"
    }
  ]
}
```

## 3. Utilizator IAM pentru upload din admin

1. IAM → Users → Create user (ex. `speocristal-media-upload`).
2. Attach policy inline:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:PutObjectAcl"],
      "Resource": "arn:aws:s3:::amzn-speocristal-81/*"
    }
  ]
}
```

3. Creează **Access key** → pune `AWS_ACCESS_KEY_ID` și `AWS_SECRET_ACCESS_KEY` în mediul unde rulează Next.js (vezi mai jos).

## 4. Variabile în proiect

**Local:** `.env.local` (gitignore).

**Producție:** același set de variabile pe serverul tău — fișier `.env` lângă app, `docker compose` / `environment`, systemd `EnvironmentFile`, panel hosting, etc. Nu contează providerul; important e ca procesul `next start` (sau build-ul) să le vadă.

- `NEXT_PUBLIC_*` trebuie setate **la build** dacă faci `next build` pe server; dacă build-ul e local, le pui acolo înainte de `npm run build`.
- `AWS_*` sunt doar pe server (niciodată în browser) — la runtime e suficient după deploy.

```env
NEXT_PUBLIC_MEDIA_URL=https://amzn-speocristal-81.s3.eu-north-1.amazonaws.com
AWS_S3_BUCKET_NAME=amzn-speocristal-81
AWS_REGION=eu-north-1
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
```

Repornește `npm run dev`. Upload din admin → fișiere noi în S3.

Pozele **vechi** rămân pe Supabase până le migrezi (URL-urile din DB nu se schimbă automat).

## 5. Migrare opțională (Supabase → S3)

Copiază obiectele din Supabase Storage în același path în S3, apoi rulează un script SQL/update în DB pentru înlocuirea host-ului în URL-uri. Poți cere ajutor când bucket-ul e populat.

## 6. Verificare

1. Admin → încarcă o poză de test.
2. URL-ul returnat începe cu `NEXT_PUBLIC_MEDIA_URL`.
3. Deschide URL-ul în browser — imaginea se vede.
4. Salvează articolul — apare pe site.
