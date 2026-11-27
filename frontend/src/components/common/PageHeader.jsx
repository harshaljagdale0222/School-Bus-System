function PageHeader({ title, subtitle, badge, actions }) {
  return (
    <div className="page-header">
      <div>
        <div className="page-header-title">
          <h1>{title}</h1>
          {badge && <span className="badge badge-royal">{badge}</span>}
        </div>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="page-header-actions">{actions}</div>}
    </div>
  );
}

export default PageHeader;
