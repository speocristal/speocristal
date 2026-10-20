-- Rămășițe după prima curățare (intervale DD.MM–DD.MM.YYYY, „01 mai 2022 -”, etc.).

CREATE OR REPLACE FUNCTION public.strip_raport_tura_nume_date_prefix(p_nume text)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT trim(
    btrim(
      regexp_replace(
        regexp_replace(
          regexp_replace(
            regexp_replace(
              regexp_replace(
                regexp_replace(
                  regexp_replace(
                    regexp_replace(
                      regexp_replace(
                        coalesce(p_nume, ''),
                        '^[0-9]{1,2}\.[0-9]{1,2}\.[0-9]{4}\s*[-–—]?\s*',
                        '',
                        'i'
                      ),
                      '^[0-9]{1,2}-[0-9]{1,2}\.[0-9]{1,2}\.[0-9]{4}\s*[-–—]?\s*',
                      '',
                      'i'
                    ),
                    '^[0-9]{1,2}\.[0-9]{1,2}-[0-9]{1,2}\.[0-9]{1,2}\.[0-9]{4}\s*[-–—]?\s*',
                    '',
                    'i'
                  ),
                  '^[0-9]{1,2}\.[0-9]{1,2}-[0-9]{1,2}\.[0-9]{4}\s*[-–—]?\s*',
                  '',
                  'i'
                ),
                '^[0-9]{4}-[0-9]{2}-[0-9]{2}\s*[-–—]?\s*',
                '',
                'i'
              ),
              '^[0-9]{1,2}(\s*[-–—]\s*[0-9]{1,2})?\s+(ianuarie|februarie|martie|aprilie|mai|iunie|iulie|august|septembrie|octombrie|noiembrie|decembrie|ian|feb|mar|apr|iun|iul|aug|sep|sept|oct|nov|noi|dec)\.?\s+[0-9]{4}\s*[-–—]?\s*',
              '',
              'i'
            ),
            '^[0-9]{1,2}(\s*[-–—]\s*[0-9]{1,2})?\s+(ianuarie|februarie|martie|aprilie|mai|iunie|iulie|august|septembrie|octombrie|noiembrie|decembrie|ian|feb|mar|apr|iun|iul|aug|sep|sept|oct|nov|noi|dec)\.?\s*[-–—]\s*',
            '',
            'i'
          ),
          '^[0-9]{1,2}\s+[a-zăâîșț]+(\s+[a-zăâîșț]+)?\s*[-–—]\s*[0-9]{1,2}\s+[a-zăâîșț]+(\s+[a-zăâîșț]+)?\s*[-–—]\s*',
          '',
          'i'
        ),
        '\s+',
        ' ',
        'g'
      )
    )
  );
$$;

UPDATE public.rapoarte_tura
SET
  nume = public.strip_raport_tura_nume_date_prefix(nume),
  updated_at = now()
WHERE
  coalesce(trim(nume), '') <> ''
  AND public.strip_raport_tura_nume_date_prefix(nume) IS DISTINCT FROM trim(nume)
  AND length(public.strip_raport_tura_nume_date_prefix(nume)) > 0;
