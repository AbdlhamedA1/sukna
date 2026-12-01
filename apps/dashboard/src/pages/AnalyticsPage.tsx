import { Card, Empty, Segmented, Spin, Table } from 'antd';
import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { usePrefs } from '../components/AppProviders';
import { useGetVisitAnalyticsQuery } from '../services/adminApi';

const T = {
  en: {
    title: 'Analytics',
    sub: 'Visits to listing pages on the website.',
    range: 'Period',
    d7: '7 days',
    d30: '30 days',
    total: 'Visits',
    listings: 'Listings visited',
    since: 'Tracking since',
    trend: 'Visits per day',
    top: 'Top listings by visits',
    listing: 'Listing',
    visits: 'Visits',
    emptyTitle: 'Not enough data yet',
    emptyBody: 'Visit counting started on {d}. Charts appear as visitors open listing pages.',
    emptyNone: 'Visit counting has just started. Charts appear as visitors open listing pages.',
    note: 'A visit = one visitor opening one listing page. The same visitor opening the same listing again on the same day counts once. Staff and bots are not filtered out, and views of the home or catalog pages are not tracked. No IP or personal data is stored.',
  },
  ar: {
    title: 'التحليلات',
    sub: 'زيارات صفحات الشقق على الموقع.',
    range: 'الفترة',
    d7: '٧ أيام',
    d30: '٣٠ يومًا',
    total: 'الزيارات',
    listings: 'شقق تمت زيارتها',
    since: 'بدأ التتبع في',
    trend: 'الزيارات يوميًا',
    top: 'أكثر الشقق زيارة',
    listing: 'الشقة',
    visits: 'الزيارات',
    emptyTitle: 'لا توجد بيانات كافية بعد',
    emptyBody: 'بدأ احتساب الزيارات في {d}. ستظهر الرسوم عندما يفتح الزوار صفحات الشقق.',
    emptyNone: 'بدأ احتساب الزيارات للتو. ستظهر الرسوم عندما يفتح الزوار صفحات الشقق.',
    note: 'الزيارة = زائر واحد يفتح صفحة شقة واحدة. نفس الزائر لنفس الشقة في نفس اليوم يُحسب مرة واحدة. لا يتم استبعاد الموظفين أو الروبوتات، ولا يتم تتبع الصفحة الرئيسية أو صفحة الشقق. لا يتم حفظ عنوان IP أو أي بيانات شخصية.',
  },
};

export function AnalyticsPage() {
  const { lang, theme } = usePrefs();
  const t = T[lang];
  const dark = theme === 'dark';
  const [days, setDays] = useState<7 | 30>(7);
  const { data, isLoading } = useGetVisitAnalyticsQuery(days);
  const num = (n: number) => n.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US');
  const hasData = (data?.total ?? 0) > 0;
  const bar = dark ? '#6FCFB8' : '#123B35';
  const grid = dark ? '#2B3633' : '#E5E2DA';
  const text = dark ? '#A4AFAA' : '#5A6460';

  return (
    <main className="mx-auto w-[95%] max-w-container px-4 py-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand-primary">{t.title}</h1>
          <p className="text-sm text-brand-muted">{t.sub}</p>
        </div>
        <Segmented
          value={days}
          onChange={(v) => setDays(v as 7 | 30)}
          options={[{ value: 7, label: t.d7 }, { value: 30, label: t.d30 }]}
          aria-label={t.range}
        />
      </div>

      {isLoading ? (
        <div className="py-20 text-center"><Spin /></div>
      ) : (
        <>
          <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-3">
            <Card><div className="text-sm text-brand-muted">{t.total}</div><div className="text-3xl font-bold text-brand-primary">{num(data?.total ?? 0)}</div></Card>
            <Card><div className="text-sm text-brand-muted">{t.listings}</div><div className="text-3xl font-bold text-brand-primary">{num(data?.top.length ?? 0)}</div></Card>
            <Card className="col-span-2 lg:col-span-1"><div className="text-sm text-brand-muted">{t.since}</div><div className="text-xl font-bold text-brand-primary" dir="ltr">{data?.trackingSince ?? '-'}</div></Card>
          </div>

          {!hasData ? (
            <Card>
              <Empty
                description={
                  <div>
                    <div className="font-semibold">{t.emptyTitle}</div>
                    <div className="text-sm text-brand-muted">
                      {data?.trackingSince ? t.emptyBody.replace('{d}', data.trackingSince) : t.emptyNone}
                    </div>
                  </div>
                }
              />
            </Card>
          ) : (
            <>
              <Card title={t.trend} className="mb-4">
                <div dir="ltr" style={{ height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data!.daily.map((d) => ({ ...d, label: d.day.slice(5) }))}>
                      <CartesianGrid stroke={grid} vertical={false} />
                      <XAxis dataKey="label" tick={{ fill: text, fontSize: 12 }} stroke={grid} interval={days === 30 ? 2 : 0} />
                      <YAxis allowDecimals={false} tick={{ fill: text, fontSize: 12 }} stroke={grid} />
                      <Tooltip
                        cursor={{ fill: dark ? '#1E3A35' : '#E8EFE9' }}
                        contentStyle={{ background: dark ? '#171E1C' : '#fff', border: `1px solid ${grid}`, color: dark ? '#E6EBE8' : '#252B28' }}
                        formatter={(v: number) => [num(v), t.visits]}
                      />
                      <Bar dataKey="count" fill={bar} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
              <Card title={t.top}>
                <Table
                  rowKey="apartmentId"
                  pagination={false}
                  dataSource={data!.top}
                  columns={[
                    { title: t.listing, dataIndex: 'title' },
                    { title: t.visits, dataIndex: 'count', width: 120, render: (v: number) => num(v) },
                  ]}
                />
              </Card>
            </>
          )}
          <p className="mt-4 text-xs text-brand-muted">{t.note}</p>
        </>
      )}
    </main>
  );
}
