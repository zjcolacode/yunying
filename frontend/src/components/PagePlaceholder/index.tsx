import type { ReactNode } from 'react';

interface PagePlaceholderProps {
  index: string;
  eyebrow: string;
  title: string;
  englishTitle: string;
  description: string;
  features: { label: string; detail: string }[];
  accent: string;
  pattern?: 'grid' | 'lines' | 'dots';
  illustration?: ReactNode;
}

export default function PagePlaceholder({
  index,
  eyebrow,
  title,
  englishTitle,
  description,
  features,
  accent,
  pattern = 'grid',
  illustration,
}: PagePlaceholderProps) {
  return (
    <div
      className={`page-hero page-hero--${pattern}`}
      style={{ ['--accent' as string]: accent }}
    >
      <div className="page-hero__topline">
        <span className="page-hero__index">{index}</span>
        <span className="page-hero__divider" />
        <span className="page-hero__eyebrow">{eyebrow}</span>
        <span className="page-hero__chip">即将上线</span>
      </div>

      <div className="page-hero__display">
        <h1 className="page-hero__title">
          {title}
          <em>{englishTitle}</em>
        </h1>
        {illustration && <div className="page-hero__art">{illustration}</div>}
      </div>

      <p className="page-hero__lede">{description}</p>

      <div className="page-hero__grid">
        {features.map((feature, idx) => (
          <article key={feature.label} className="page-hero__card">
            <div className="page-hero__card-num">
              {String(idx + 1).padStart(2, '0')}
            </div>
            <h3 className="page-hero__card-title">{feature.label}</h3>
            <p className="page-hero__card-detail">{feature.detail}</p>
          </article>
        ))}
      </div>

      <footer className="page-hero__footer">
        <span className="page-hero__pulse" />
        <span>当前模块由 Task #3 占位，业务功能将在后续 Task 中接入。</span>
      </footer>
    </div>
  );
}
