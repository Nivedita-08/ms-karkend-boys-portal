import NoticesTab from '../components/NoticesTab';
import PageHeader from '../components/PageHeader';

export default function NoticesPage({ role, notices, onPublishNotice }) {
  return (
    <div className="space-y-4">
      <PageHeader
        role={role}
        title="5 · Notices & Circulars"
        subtitle="WhatsApp Broadcast & Searchable Notice Board"
      />
      <NoticesTab role={role} notices={notices} onPublishNotice={onPublishNotice} />
    </div>
  );
}
