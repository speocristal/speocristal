-- Dani Gal / Gal Dani = același membru ca Daniel Gal (badb1bfc-f396-473f-8709-8886c8e8510a).
-- În aceste rapoarte apărea dublu; păstrăm doar „Daniel Gal”.

UPDATE public.rapoarte_tura
SET
  participanti = '1. Mirela Berinde
2. Hajni Barna
3. Daniel Gal
4. Călin Dale',
  updated_at = now()
WHERE id = 63;

UPDATE public.rapoarte_tura
SET
  participanti = '1. Călin Dale
2. Daniel Gal
3. Alice Nemeș
4. George Modog
5. Dae Călin
6. Modog Gheorghe',
  updated_at = now()
WHERE id = 69;

UPDATE public.rapoarte_tura
SET
  participanti = '1. Răzvan Dumbravă
2. Daniel Gal
3. Dan Bulzan
4. Ani Axinte
5. Ovidiu Oprea
6. Abrudan Radu-Mihai
7. George Modog
8. Modog Gheorghe
9. Ova Oprea
10. Axinte Anamaria',
  updated_at = now()
WHERE id = 96;

UPDATE public.rapoarte_tura
SET
  participanti = '1. Cami Mănăilă
2. Anca Costea
3. Dan Bulzan
4. Daniel Gal
5. Abrudan Radu-Mihai
6. George Modog
7. Modog Gheorghe
8. Mănăilă Camelia Alexandra',
  updated_at = now()
WHERE id = 99;

UPDATE public.rapoarte_tura
SET
  participanti = '1. Dan Bulzan
2. George Modog
3. Daniel Gal
4. Ionuț Haș
5. Prietena lui Ionuț Haș (nume neprecizat)
6. Dan Pitic
7. Răzvan Dumbravă
8. Tamas Bruncsak
9. Cami Mănăilă
10. Dan Moldovan
11. Cristian Porime
12. Hajnalka Barna
13. Alina Pitic
14. Modog Gheorghe',
  updated_at = now()
WHERE id = 104;

UPDATE public.rapoarte_tura
SET
  participanti = '1. Răzvan Dumbravă
2. Dan Bulzan
3. Cami Mănăilă
4. Mihaela Baicu
5. Daniel Gal',
  updated_at = now()
WHERE id = 124;

UPDATE public.rapoarte_tura
SET
  participanti = '1. Ștefan Babătă
2. Daniel Gal
3. Cami Rus
4. George Modog
5. Marcel Buzle
6. Andrei Costea
7. Anca Costea
8. Daniela Cozma
9. Adina Dance
10. Robert Dance
11. Szabolcs Szilagyi
12. Agota Szilagyi
13. Claudiu Druță
14. Nicoleta Gherghel
15. Modog Gheorghe
16. Rus Camelia Irina',
  updated_at = now()
WHERE id = 127;

UPDATE public.rapoarte_tura
SET
  participanti = '1. Ale Diude
2. Dan Bulzan
3. Axinte Anamaria
4. Bruncsak Tamas
5. Diude Alexandra
6. Răzvan Dumbravă
7. Daniel Gal
8. Abril Montes de Oca',
  updated_at = now()
WHERE id = 155;

UPDATE public.rapoarte_tura
SET
  participanti = '1. Abril Montes de Oca
2. Ionuț Haș
3. Daniel Gal',
  intocmit = 'Abril Montes de Oca, Daniel Gal',
  updated_at = now()
WHERE id = 160;