import { SharedView } from "@/components/features/share/SharedView";

export default function SharePage({ params }: { params: { shareId: string } }) {
  return <SharedView shareId={params.shareId} />;
}
