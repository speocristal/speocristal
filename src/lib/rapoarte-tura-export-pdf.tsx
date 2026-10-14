import {
  Document,
  Font,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
  renderToBuffer,
} from "@react-pdf/renderer";
import type { RaportTuraExportPayload } from "@/lib/rapoarte-tura-export-data";

Font.register({
  family: "NotoSans",
  fonts: [
    {
      src: "https://cdn.jsdelivr.net/npm/@fontsource/noto-sans@5.0.8/files/noto-sans-latin-400-normal.woff",
      fontWeight: 400,
    },
    {
      src: "https://cdn.jsdelivr.net/npm/@fontsource/noto-sans@5.0.8/files/noto-sans-latin-700-normal.woff",
      fontWeight: 700,
    },
  ],
});

const styles = StyleSheet.create({
  page: {
    fontFamily: "NotoSans",
    fontSize: 11,
    padding: 48,
    lineHeight: 1.45,
    color: "#111",
  },
  title: { fontSize: 18, fontWeight: 700, marginBottom: 6 },
  subtitle: { fontSize: 13, marginBottom: 4 },
  meta: { fontSize: 9, color: "#555", marginBottom: 18 },
  field: { marginBottom: 6 },
  fieldLabel: { fontWeight: 700 },
  sectionHeading: {
    fontSize: 12,
    fontWeight: 700,
    marginTop: 14,
    marginBottom: 6,
    textTransform: "uppercase",
  },
  sectionBody: { marginBottom: 4 },
  attachmentLabel: { fontWeight: 700, marginTop: 10, marginBottom: 4 },
  attachmentImage: { maxWidth: 420, marginBottom: 10 },
  link: { fontSize: 9, color: "#2563eb" },
});

function RaportTuraPdfDocument({ payload }: { payload: RaportTuraExportPayload }) {
  return (
    <Document title={payload.title} author="Speo Cristal">
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>{payload.title}</Text>
        <Text style={styles.subtitle}>{payload.subtitle}</Text>
        <Text style={styles.meta}>Speo Cristal — generat automat din administrare</Text>

        {payload.fields.map((field) => (
          <View key={field.label} style={styles.field}>
            <Text>
              <Text style={styles.fieldLabel}>{field.label}: </Text>
              {field.value}
            </Text>
          </View>
        ))}

        {payload.sections.map((section) => (
          <View key={section.heading} wrap={false}>
            <Text style={styles.sectionHeading}>{section.heading}</Text>
            <Text style={styles.sectionBody}>{section.body}</Text>
          </View>
        ))}

        {payload.attachments.length > 0 ? (
          <View>
            <Text style={styles.sectionHeading}>Imagini</Text>
            {payload.attachments.map((attachment) => (
              <View key={`${attachment.label}-${attachment.url}`}>
                <Text style={styles.attachmentLabel}>{attachment.label}</Text>
                <Image src={attachment.url} style={styles.attachmentImage} />
                <Text style={styles.link}>{attachment.url}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </Page>
    </Document>
  );
}

export async function buildRaportTuraPdf(payload: RaportTuraExportPayload): Promise<Buffer> {
  return renderToBuffer(<RaportTuraPdfDocument payload={payload} />);
}
