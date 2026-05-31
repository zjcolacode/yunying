import { Spin } from 'antd';
import type { ReactNode } from 'react';

interface LoadingStateProps {
  loading: boolean;
  tip?: string;
  children?: ReactNode;
  /** Minimum height when no children are provided. */
  minHeight?: number | string;
}

export default function LoadingState({
  loading,
  tip,
  children,
  minHeight = 160,
}: LoadingStateProps) {
  if (children) {
    return (
      <Spin spinning={loading} tip={tip}>
        {children}
      </Spin>
    );
  }

  if (!loading) return null;

  return (
    <div
      className="flex items-center justify-center w-full"
      style={{ minHeight }}
    >
      <Spin tip={tip}>
        <div style={{ minHeight: 24 }} />
      </Spin>
    </div>
  );
}
