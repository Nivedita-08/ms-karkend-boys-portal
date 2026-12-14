import { useEffect } from 'react';
import OverviewTab from '../components/OverviewTab';
import { ROLE_META } from '../data/initialData';

export default function OverviewPage({
  role,
  notices,
  applications,
  fees,
  attendance,
  examChecklist,
  rolloutWeeks,
  onSendPendingReminders,
}) {
  useEffect(() => {
    document.title = `M S KARKEND BOYS — ${ROLE_META[role].badge}`;
  }, [role]);

  return (
    <OverviewTab
      role={role}
      notices={notices}
      applications={applications}
      fees={fees}
      attendance={attendance}
      examChecklist={examChecklist}
      rolloutWeeks={rolloutWeeks}
      onSendPendingReminders={onSendPendingReminders}
    />
  );
}
