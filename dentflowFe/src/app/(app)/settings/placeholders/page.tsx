import { StateMessage } from "@/components/ui/state-message";

export default function PlaceholdersPage() {
  return (
    <div className="p-6">
      <StateMessage
        variant="empty"
        title="Coming when the backend supports it"
        description="Patient-facing online booking, patient login, doctor availability calendars, SMS/email reminders, and Whish Money payments."
      />
    </div>
  );
}