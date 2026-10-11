"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
import Link from "next/link";
import { AlertCircleIcon } from "lucide-react";
import { AdminFormPanel } from "@/app/admin/_components/AdminFormPanel";
import { Button } from "@/components/admin-ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/admin-ui/field";
import { Input } from "@/components/admin-ui/input";
import { Textarea } from "@/components/admin-ui/textarea";
import {
  mergePaginaHero,
  PAGINA_HERO_PUBLIC_PATHS,
  PAGINA_HERO_SECTION_LIST_PATHS,
  type PaginaHeroRow,
  type PaginaHeroSectionSlug,
} from "@/lib/pagini-hero";
import { savePaginaHeroAction } from "./actions";
import { HeroCoverUploader } from "./HeroCoverUploader";

type PaginaHeroFormProps = {
  slug: PaginaHeroSectionSlug;
  row: PaginaHeroRow | null;
};

function rowToValues(slug: PaginaHeroSectionSlug, row: PaginaHeroRow | null) {
  const merged = mergePaginaHero(slug, row);
  return {
    eticheta: merged.eticheta,
    titlu: merged.titlu,
    titluLinie2: merged.titlu_linie2 ?? "",
    titluSufix: merged.titlu_sufix,
    descriere: merged.descriere,
    ctaText: merged.cta_text ?? "",
    ctaHref: merged.cta_href ?? "",
    cta2Text: merged.cta2_text ?? "",
    cta2Href: merged.cta2_href ?? "",
    footerStanga: merged.footer_stanga ?? "",
    imagineUrl: merged.imagine_url ?? "",
    imagineAlt: merged.imagine_alt,
    metaTitle: merged.meta_title ?? "",
    metaDescription: merged.meta_description ?? "",
  };
}

export function PaginaHeroForm({ slug, row }: PaginaHeroFormProps) {
  const router = useRouter();
  const { toast } = useAdminToast();
  const isAcasaHero = slug === "acasa";
  const isEvenimente = slug === "evenimente";
  const [state, formAction, pending] = useActionState(savePaginaHeroAction, undefined);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    if (state?.success) {
      router.refresh();
      toast({
        title: isAcasaHero ? "Hero salvat" : "Header salvat",
        description: "Modificările apar pe site.",
        variant: "success",
      });
    }
  }, [state?.success, router, toast, isAcasaHero]);

  useEffect(() => {
    if (state?.error) {
      toast({ title: "Nu s-a putut salva header-ul", description: state.error, variant: "error" });
    }
  }, [state?.error, toast]);

  useEffect(() => {
    if (uploadError) {
      toast({ title: "Problemă la încărcare", description: uploadError, variant: "error" });
    }
  }, [uploadError, toast]);

  const errors = state?.fieldErrors;

  useEffect(() => {
    if (!errors) {
      return;
    }
    const message = Object.values(errors).find((value) => typeof value === "string" && value);
    if (message) {
      toast({ title: "Verifică formularul", description: message, variant: "error" });
    }
  }, [errors, toast]);
  const values = state?.values ?? rowToValues(slug, row);
  const paginaPublica = mergePaginaHero(slug, row).publica;
  const fieldsKey = state?.values ? JSON.stringify(state.values) : "initial";
  const listHref = PAGINA_HERO_SECTION_LIST_PATHS[slug];

  return (
    <form action={formAction}>
      <input type="hidden" name="slug" value={slug} />
      <FieldGroup key={fieldsKey} className="gap-6">
        {uploadError ? (
          <FieldError className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2">
            <AlertCircleIcon className="size-4 shrink-0" />
            {uploadError}
          </FieldError>
        ) : null}
        {state?.error ? (
          <FieldError className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2">
            <AlertCircleIcon className="size-4 shrink-0" />
            {state.error}
          </FieldError>
        ) : null}

        {isEvenimente ? (
          <AdminFormPanel>
            <div className="flex items-start gap-3">
              <input
                id="publica"
                name="publica"
                type="checkbox"
                value="1"
                defaultChecked={paginaPublica}
                className="mt-1 size-4 rounded border-input"
              />
              <div>
                <FieldLabel htmlFor="publica" className="cursor-pointer text-base">
                  Afișează pagina /evenimente pe site
                </FieldLabel>
                <FieldDescription>
                  Debifează pentru a ascunde pagina din meniu și a returna 404 la /evenimente.
                  Evenimentele individuale rămân gestionabile la tab-ul Conținut.
                </FieldDescription>
              </div>
            </div>
          </AdminFormPanel>
        ) : null}

        <AdminFormPanel>
          <div>
            <h2 className="text-lg font-semibold">Conținut hero</h2>
            <p className="text-sm text-muted-foreground">
              Secțiunea de sus de pe{" "}
              <Link
                href={PAGINA_HERO_PUBLIC_PATHS[slug]}
                target="_blank"
                className="underline underline-offset-4"
              >
                {PAGINA_HERO_PUBLIC_PATHS[slug]}
              </Link>
            </p>
          </div>

          <Field data-invalid={Boolean(errors?.eticheta) || undefined}>
            <FieldLabel htmlFor="eticheta">Etichetă (deasupra titlului)</FieldLabel>
            <Input
              id="eticheta"
              name="eticheta"
              required
              defaultValue={values.eticheta}
              aria-invalid={Boolean(errors?.eticheta)}
            />
            {errors?.eticheta ? <FieldError>{errors.eticheta}</FieldError> : null}
          </Field>

          <div className="grid gap-6 sm:grid-cols-2">
            <Field data-invalid={Boolean(errors?.titlu) || undefined}>
              <FieldLabel htmlFor="titlu">Titlu principal</FieldLabel>
              <Input
                id="titlu"
                name="titlu"
                required
                defaultValue={values.titlu}
                aria-invalid={Boolean(errors?.titlu)}
              />
              {errors?.titlu ? <FieldError>{errors.titlu}</FieldError> : null}
            </Field>
            {isAcasaHero ? (
              <Field data-invalid={Boolean(errors?.titluLinie2) || undefined}>
                <FieldLabel htmlFor="titluLinie2">Titlu linia a doua (italic)</FieldLabel>
                <Input
                  id="titluLinie2"
                  name="titluLinie2"
                  defaultValue={values.titluLinie2}
                  placeholder="ex. Cristal Oradea"
                  aria-invalid={Boolean(errors?.titluLinie2)}
                />
                <FieldDescription>Apare sub titlul principal, cu font cursiv.</FieldDescription>
                {errors?.titluLinie2 ? (
                  <FieldError>{errors.titluLinie2}</FieldError>
                ) : null}
              </Field>
            ) : (
              <Field data-invalid={Boolean(errors?.titluSufix) || undefined}>
                <FieldLabel htmlFor="titluSufix">Sufix titlu (ex. punct colorat)</FieldLabel>
                <Input
                  id="titluSufix"
                  name="titluSufix"
                  defaultValue={values.titluSufix}
                  aria-invalid={Boolean(errors?.titluSufix)}
                />
                {errors?.titluSufix ? (
                  <FieldError>{errors.titluSufix}</FieldError>
                ) : null}
              </Field>
            )}
          </div>
          {isAcasaHero ? (
            <input type="hidden" name="titluSufix" value={values.titluSufix || "."} />
          ) : null}

          <Field data-invalid={Boolean(errors?.descriere) || undefined}>
            <FieldLabel htmlFor="descriere">Descriere</FieldLabel>
            <Textarea
              id="descriere"
              name="descriere"
              rows={3}
              defaultValue={values.descriere}
              aria-invalid={Boolean(errors?.descriere)}
            />
            {errors?.descriere ? <FieldError>{errors.descriere}</FieldError> : null}
          </Field>

          <div className="grid gap-6 sm:grid-cols-2">
            <Field data-invalid={Boolean(errors?.ctaText) || undefined}>
              <FieldLabel htmlFor="ctaText">Text buton principal</FieldLabel>
              <Input
                id="ctaText"
                name="ctaText"
                defaultValue={values.ctaText}
                aria-invalid={Boolean(errors?.ctaText)}
              />
              {errors?.ctaText ? <FieldError>{errors.ctaText}</FieldError> : null}
            </Field>
            <Field data-invalid={Boolean(errors?.ctaHref) || undefined}>
              <FieldLabel htmlFor="ctaHref">Link buton principal</FieldLabel>
              <Input
                id="ctaHref"
                name="ctaHref"
                defaultValue={values.ctaHref}
                placeholder="#sectiune sau /contact"
                aria-invalid={Boolean(errors?.ctaHref)}
              />
              <FieldDescription>#ancoră, /cale, mailto: sau https://</FieldDescription>
              {errors?.ctaHref ? <FieldError>{errors.ctaHref}</FieldError> : null}
            </Field>
          </div>

          {isAcasaHero ? (
            <div className="grid gap-6 sm:grid-cols-2">
              <Field data-invalid={Boolean(errors?.cta2Text) || undefined}>
                <FieldLabel htmlFor="cta2Text">Text buton secundar</FieldLabel>
                <Input
                  id="cta2Text"
                  name="cta2Text"
                  defaultValue={values.cta2Text}
                  placeholder="ex. Vino cu noi"
                  aria-invalid={Boolean(errors?.cta2Text)}
                />
                {errors?.cta2Text ? <FieldError>{errors.cta2Text}</FieldError> : null}
              </Field>
              <Field data-invalid={Boolean(errors?.cta2Href) || undefined}>
                <FieldLabel htmlFor="cta2Href">Link buton secundar</FieldLabel>
                <Input
                  id="cta2Href"
                  name="cta2Href"
                  defaultValue={values.cta2Href}
                  placeholder="/contact"
                  aria-invalid={Boolean(errors?.cta2Href)}
                />
                {errors?.cta2Href ? <FieldError>{errors.cta2Href}</FieldError> : null}
              </Field>
            </div>
          ) : null}

          <Field data-invalid={Boolean(errors?.footerStanga) || undefined}>
            <FieldLabel htmlFor="footerStanga">Text subsol hero (stânga)</FieldLabel>
            <Input
              id="footerStanga"
              name="footerStanga"
              defaultValue={values.footerStanga}
              aria-invalid={Boolean(errors?.footerStanga)}
            />
            {errors?.footerStanga ? (
              <FieldError>{errors.footerStanga}</FieldError>
            ) : null}
          </Field>

          <Field data-invalid={Boolean(errors?.imagineUrl) || undefined}>
            <FieldLabel>Imagine de fundal</FieldLabel>
            <HeroCoverUploader
              name="imagineUrl"
              defaultValue={values.imagineUrl || null}
              onError={setUploadError}
            />
            {errors?.imagineUrl ? <FieldError>{errors.imagineUrl}</FieldError> : null}
          </Field>

          <Field data-invalid={Boolean(errors?.imagineAlt) || undefined}>
            <FieldLabel htmlFor="imagineAlt">Descriere imagine (alt)</FieldLabel>
            <Input
              id="imagineAlt"
              name="imagineAlt"
              required
              defaultValue={values.imagineAlt}
              aria-invalid={Boolean(errors?.imagineAlt)}
            />
            {errors?.imagineAlt ? <FieldError>{errors.imagineAlt}</FieldError> : null}
          </Field>
        </AdminFormPanel>

        <AdminFormPanel>
          <h2 className="text-lg font-semibold">SEO (opțional)</h2>
          <Field data-invalid={Boolean(errors?.metaTitle) || undefined}>
            <FieldLabel htmlFor="metaTitle">Titlu pagină (meta)</FieldLabel>
            <Input
              id="metaTitle"
              name="metaTitle"
              defaultValue={values.metaTitle}
              aria-invalid={Boolean(errors?.metaTitle)}
            />
            {errors?.metaTitle ? <FieldError>{errors.metaTitle}</FieldError> : null}
          </Field>
          <Field data-invalid={Boolean(errors?.metaDescription) || undefined}>
            <FieldLabel htmlFor="metaDescription">Descriere (meta)</FieldLabel>
            <Textarea
              id="metaDescription"
              name="metaDescription"
              rows={2}
              defaultValue={values.metaDescription}
              aria-invalid={Boolean(errors?.metaDescription)}
            />
            {errors?.metaDescription ? (
              <FieldError>{errors.metaDescription}</FieldError>
            ) : null}
          </Field>
        </AdminFormPanel>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={pending}>
            {pending ? "Se salvează…" : isAcasaHero ? "Salvează hero-ul" : "Salvează header-ul"}
          </Button>
          <Button type="button" variant="outline" nativeButton={false} render={<Link href={listHref} />}>
            Înapoi la conținut
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
