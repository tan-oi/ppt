import { GenerateClient } from "@/components/generate/client";

export default async function GeneratePPT({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const type = params.type === "text" ? "text" : "prompt";

  return <GenerateClient type={type} />;
}
