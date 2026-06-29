import { CollabRoom } from "@/components/features/share/CollabRoom";

export default function LivePage({ params }: { params: { shareId: string } }) {
  return <CollabRoom shareId={params.shareId} />;
}
