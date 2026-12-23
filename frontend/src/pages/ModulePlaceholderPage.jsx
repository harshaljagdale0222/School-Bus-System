import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Layers } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import { useToast } from '../context/ToastContext';

function ModulePlaceholderPage({
  title,
  subtitle,
  phaseLabel,
  plannedFeatures = [],
}) {
  const { toast } = useToast();

  const previewColumns = [
    { header: 'Capability', accessor: 'feature', sortable: true },
    { header: 'Target Phase', accessor: 'phase', sortable: true },
    {
      header: 'Status',
      accessor: 'status',
      render: (row) => <span className="badge badge-royal">{row.status}</span>,
    },
  ];

  const rows = plannedFeatures.map((item, index) => ({
    id: index + 1,
    feature: item,
    phase: phaseLabel,
    status: 'Scheduled',
  }));

  return (
    <>
      <PageHeader
        title={title}
        subtitle={subtitle}
        badge={phaseLabel}
        actions={
          <>
            <Link to="/" className="btn btn-outline">
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                toast.info(`${title} will be implemented with live MongoDB APIs in ${phaseLabel}.`)
              }
            >
              <Layers size={16} />
              Module Roadmap Info
            </button>
          </>
        }
      />

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Phase 2 Navigation &amp; Layout Ready</div>
            <div className="card-subtitle">
              Route shell, responsive container, search/filter DataTable, and notifications are active.
            </div>
          </div>
          <span className="badge badge-success">
            <CheckCircle2 size={14} />
            Route Active
          </span>
        </div>
      </div>

      <DataTable
        columns={previewColumns}
        data={rows}
        searchPlaceholder="Filter planned module features..."
        emptyTitle="Module capabilities queued"
        emptyDescription="Full CRUD forms and MongoDB integration will be built in the scheduled phase."
      />
    </>
  );
}

export default ModulePlaceholderPage;
