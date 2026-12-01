import {
  ApartmentOutlined,
  AuditOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  GiftOutlined,
  HomeOutlined,
  PlusOutlined,
  TeamOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import { Button, Card, Skeleton, Typography } from 'antd';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { usePrefs } from '../components/AppProviders';
import { useT } from '../lib/i18n';
import { useMeQuery } from '../services/authApi';
import { useGetStatsQuery } from '../services/adminApi';

const { Title, Text } = Typography;

const ARABIC = /[\u0600-\u06FF]/;

function Stat({
  label,
  value,
  to,
  hint,
  icon,
}: {
  label: string;
  value: string | number;
  to: string;
  hint?: string;
  icon: ReactNode;
}) {
  return (
    <Link to={to} className="block h-full">
      <Card hoverable className="h-full border-brand-border" styles={{ body: { padding: '18px 20px' } }}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[13px] font-medium text-brand-muted">{label}</div>
            <div className="mt-2 text-[30px] font-bold leading-none text-brand-primary">{value}</div>
            {hint && <div className="mt-2 text-xs text-brand-muted">{hint}</div>}
          </div>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-primary-soft text-lg text-brand-primary">
            {icon}
          </span>
        </div>
      </Card>
    </Link>
  );
}

function Section({ title, children, cols = 4 }: { title: string; children: ReactNode; cols?: 3 | 4 }) {
  return (
    <section className="mt-8 first:mt-0">
      <div className="mb-3 flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-brand-accent" />
        <h2 className="m-0 text-[13px] font-semibold uppercase tracking-wide text-brand-muted">{title}</h2>
      </div>
      <div
        className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${cols === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}
      >
        {children}
      </div>
    </section>
  );
}

export function HomePage() {
  const { lang } = usePrefs();
  const t = useT();
  const { data: me } = useMeQuery();
  const { data: s, isLoading } = useGetStatsQuery();
  const name = me?.data.user.fullName?.trim() ?? '';

  // Keep the greeting in one script: only append the name when it is written in the UI language.
  const nameFits = name.length > 0 && (lang === 'ar') === ARABIC.test(name);
  const separator = lang === 'ar' ? '، ' : ', ';
  const greeting = `${t('Welcome back')}${nameFits ? separator + name : ''}`;

  const actions = [
    { to: '/apartments', label: t('Add an apartment'), icon: <PlusOutlined /> },
    { to: '/apartments', label: t('Review pending listings'), icon: <ClockCircleOutlined /> },
    { to: '/orders', label: t('Settle orders'), icon: <WalletOutlined /> },
    { to: '/packages', label: t('Manage packages'), icon: <GiftOutlined /> },
    { to: '/audit', label: t('View audit log'), icon: <AuditOutlined /> },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="mb-2">
        <Title level={3} className="!mb-1 !text-brand-primary">
          {greeting}
        </Title>
        <Text type="secondary">{t('Here is how SUKNA is doing right now.')}</Text>
      </div>

      {isLoading || !s ? (
        <Skeleton active className="mt-8" />
      ) : (
        <div className="mt-7">
          <Section title={t('Content')}>
            <Stat label={t('Buildings')} value={s.buildings} to="/buildings" icon={<HomeOutlined />} />
            <Stat
              label={t('Apartments')}
              value={s.apartments}
              to="/apartments"
              hint={`${s.published} ${t('published')}`}
              icon={<ApartmentOutlined />}
            />
            <Stat
              label={t('Waiting for review')}
              value={s.pending}
              to="/apartments"
              icon={<ClockCircleOutlined />}
            />
            <Stat label={t('Registered users')} value={s.users} to="/users" icon={<TeamOutlined />} />
          </Section>

          <Section title={t('Advertising and money')} cols={3}>
            <Stat label={t('Active ads')} value={s.activeOrders} to="/orders" icon={<GiftOutlined />} />
            <Stat label={t('Orders to settle')} value={s.pendingOrders} to="/orders" icon={<WalletOutlined />} />
            <Stat
              label={t('Revenue (EGP)')}
              value={s.revenue.toLocaleString('en-US')}
              to="/orders"
              icon={<DollarOutlined />}
            />
          </Section>

          <section className="mt-8">
            <div className="mb-3 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-accent" />
              <h2 className="m-0 text-[13px] font-semibold uppercase tracking-wide text-brand-muted">
                {t('Quick actions')}
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              {actions.map((a) => (
                <Link key={a.label} to={a.to}>
                  <Button icon={a.icon}>{a.label}</Button>
                </Link>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
