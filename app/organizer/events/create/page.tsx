import { RoleGuard } from '@/components/guards/role-guard';
import { EventForm } from '@/components/organizer/events/event-form';

export default function CreateOrganizerEventPage() {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
      <EventForm />
    </RoleGuard>
  );
}

