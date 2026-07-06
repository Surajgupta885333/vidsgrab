import { ALL_JSON_LD } from "@/lib/seo";

export function JsonLd() {
  const schemas = ALL_JSON_LD();

  return (
    <>
      {schemas.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
    </>
  );
}