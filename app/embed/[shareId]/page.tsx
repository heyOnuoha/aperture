import { EmbedView } from "@/components/features/share/EmbedView";

export default function EmbedPage({ params }: { params: { shareId: string } }) {
  return <EmbedView shareId={params.shareId} />;
}
