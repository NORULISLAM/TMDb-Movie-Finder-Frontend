import MovieDetailsClient from "@/components/MovieDetailsClient";

export default async function MoviePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <MovieDetailsClient id={id} />;
}
