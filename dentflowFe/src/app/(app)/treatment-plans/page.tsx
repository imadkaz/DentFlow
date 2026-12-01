import { StateMessage } from "@/components/ui/state-message";

export default function TreatmentPlansIndexPage() {
  return (
    <div className="p-6">
      <StateMessage
        variant="empty"
        title="Treatment plans live on each patient"
        description="Open a patient profile and use the Treatment plans tab to create or track plans."
      />
    </div>
  );
}