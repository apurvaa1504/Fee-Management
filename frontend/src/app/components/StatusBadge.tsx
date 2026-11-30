import { PaymentStatus } from '../types';

interface StatusBadgeProps {
  status: PaymentStatus | 'fully-paid' | 'ongoing' | 'defaulter';
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = {
    'fully-paid': {
      bg: '#d4f5e2',
      text: '#1a8a4a',
      label: 'Fully Paid',
    },
    ongoing: {
      bg: '#fef3e2',
      text: '#c87f0a',
      label: 'Ongoing',
    },
    defaulter: {
      bg: '#fde8e8',
      text: '#c0392b',
      label: 'Defaulter',
    },
    partial: {
      bg: '#fef9e2',
      text: '#b8860b',
      label: 'Partial',
    },
    paid: {
      bg: '#d4f5e2',
      text: '#1a8a4a',
      label: 'Paid',
    },
    pending: {
      bg: '#fde8e8',
      text: '#c0392b',
      label: 'Pending',
    },
    'not-applicable': {
      bg: '#f1f5f9',
      text: '#64748b',
      label: 'Not Applicable',
    },
  };

  const style = config[status];

  return (
    <span
      className="inline-block px-3 py-1 rounded-full"
      style={{
        backgroundColor: style.bg,
        color: style.text,
      }}
    >
      {style.label}
    </span>
  );
}
