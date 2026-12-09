import { PlusOutlined } from '@ant-design/icons';
import {
  App as AntApp,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Switch,
  Table,
  Tag,
} from 'antd';
import { useMemo, useState } from 'react';

import {
  useCreateLocationMutation,
  useGetAdminLocationsQuery,
  useUpdateLocationMutation,
  type LocationItem,
} from '../services/locationsApi';
import { useLabel, useT } from '../lib/i18n';
import { usePrefs } from '../components/AppProviders';

const TYPE_LABEL: Record<LocationItem['type'], string> = {
  governorate: 'governorate',
  city: 'city',
  area: 'area',
};

const PARENT_TYPE: Record<LocationItem['type'], LocationItem['type'] | null> = {
  governorate: null,
  city: 'governorate',
  area: 'city',
};

export function LocationsPage() {
  const t = useT();
  const label = useLabel();
  const { lang } = usePrefs();
  const { message } = AntApp.useApp();
  const { data: locations = [], isLoading } = useGetAdminLocationsQuery();
  const [createLocation, { isLoading: creating }] = useCreateLocationMutation();
  const [updateLocation] = useUpdateLocationMutation();
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();
  const watchType = Form.useWatch('type', form) as LocationItem['type'] | undefined;

  type Row = LocationItem & { key: string; depth: number; childCount: number };
  const rows = useMemo(() => {
    const byParent = new Map<string, LocationItem[]>();
    for (const loc of locations) {
      const key = loc.parentId ?? 'root';
      byParent.set(key, [...(byParent.get(key) ?? []), loc]);
    }
    const out: Row[] = [];
    const walk = (parentKey: string, depth: number) => {
      const list = [...(byParent.get(parentKey) ?? [])].sort(
        (x, y) => (x.displayOrder ?? 0) - (y.displayOrder ?? 0),
      );
      for (const loc of list) {
        out.push({ ...loc, key: loc._id, depth, childCount: byParent.get(loc._id)?.length ?? 0 });
        walk(loc._id, depth + 1);
      }
    };
    walk('root', 0);
    return out;
  }, [locations]);

  const parentOptions = useMemo(() => {
    if (!watchType || !PARENT_TYPE[watchType]) return [];
    return locations
      .filter((l) => l.type === PARENT_TYPE[watchType] && l.isActive)
      .map((l) => ({ value: l._id, label: lang === 'ar' ? l.nameAr || l.nameEn : l.nameEn }));
  }, [locations, watchType]);

  async function handleCreate(values: {
    nameEn: string;
    nameAr: string;
    type: LocationItem['type'];
    parentId?: string;
    displayOrder?: number;
  }) {
    try {
      await createLocation({
        nameEn: values.nameEn,
        nameAr: values.nameAr,
        type: values.type,
        parentId: values.parentId ?? null,
        displayOrder: values.displayOrder ?? 0,
      }).unwrap();
      message.success(`${t('Created')} ${label(TYPE_LABEL[values.type])}.`);
      setModalOpen(false);
      form.resetFields();
    } catch (err) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ?? t('Could not create location.');
      message.error(msg);
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand-primary">{t('Locations')}</h1>
          <p className="text-sm text-brand-muted">
            {t('Manage the governorate, city, and area hierarchy shown in public search filters.')}
          </p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
          {t('Add location')}
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-brand-border bg-white shadow-sm">
        <Table<Row>
          loading={isLoading}
          dataSource={rows}
          pagination={false}
          size="middle"
          scroll={{ x: 720 }}
          rowClassName={(r) => (r.type === 'governorate' ? 'bg-brand-primary-soft/60' : '')}
          columns={[
            {
              title: t('Name'),
              dataIndex: 'nameEn',
              key: 'nameEn',
              render: (_: string, r) => (
                <div className="flex items-center whitespace-nowrap" style={{ paddingLeft: r.depth * 28 }}>
                  {r.depth > 0 ? (
                    <span className="mr-2 inline-block h-4 w-3 shrink-0 rounded-bl border-b border-l border-brand-border" />
                  ) : null}
                  <span
                    className={
                      r.type === 'governorate'
                        ? 'font-bold text-brand-primary'
                        : r.type === 'city'
                          ? 'font-semibold text-brand-ink'
                          : 'text-brand-ink'
                    }
                  >
                    {lang === 'ar' ? r.nameAr || r.nameEn : r.nameEn}
                  </span>
                  {r.childCount > 0 ? (
                    <span className="ml-2 text-xs text-brand-muted">({r.childCount})</span>
                  ) : null}
                </div>
              ),
            },
            {
              title: t('Name (AR)'),
              dataIndex: 'nameAr',
              key: 'nameAr',
              width: 200,
              align: 'right',
              render: (v: string) => (
                <span dir="rtl" className="font-arabic text-base">
                  {v}
                </span>
              ),
            },
            {
              title: t('Type'),
              dataIndex: 'type',
              key: 'type',
              width: 140,
              render: (type: LocationItem['type']) => (
                <Tag
                  className="m-0 min-w-[96px] text-center"
                  color={type === 'governorate' ? 'blue' : type === 'city' ? 'cyan' : 'default'}
                >
                  {label(TYPE_LABEL[type])}
                </Tag>
              ),
            },
            {
              title: t('Order'),
              dataIndex: 'displayOrder',
              key: 'displayOrder',
              width: 90,
              align: 'center',
            },
            {
              title: t('Active'),
              dataIndex: 'isActive',
              key: 'isActive',
              width: 100,
              align: 'center',
              render: (isActive: boolean, row) => (
                <Switch
                  checked={isActive}
                  onChange={async (checked) => {
                    await updateLocation({ id: row._id, isActive: checked });
                    message.success(checked ? t('Activated.') : t('Deactivated.'));
                  }}
                />
              ),
            },
          ]}
        />
      </div>

      <Modal
        title={t('Add location')}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={creating}
        okText={t('Create')}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleCreate} className="pt-2">
          <Form.Item
            name="type"
            label={t('Tier')}
            rules={[{ required: true, message: t('Pick a tier.') }]}
          >
            <Select
              options={(['governorate', 'city', 'area'] as const).map((t) => ({
                value: t,
                label: label(TYPE_LABEL[t]),
              }))}
              placeholder={t('Governorate, city, or area')}
            />
          </Form.Item>
          {watchType && PARENT_TYPE[watchType] ? (
            <Form.Item
              name="parentId"
              label={`${t('Parent')} ${label(TYPE_LABEL[PARENT_TYPE[watchType]!])}`}
              rules={[{ required: true, message: t('Pick a parent.') }]}
            >
              <Select options={parentOptions} placeholder={t('Select parent')} showSearch />
            </Form.Item>
          ) : null}
          <Form.Item
            name="nameEn"
            label={t('Name (English)')}
            rules={[{ required: true, min: 2, message: t('At least 2 characters.') }]}
          >
            <Input placeholder="Cairo" />
          </Form.Item>
          <Form.Item
            name="nameAr"
            label={t('Name (Arabic)')}
            rules={[{ required: true, min: 2, message: t('At least 2 characters.') }]}
          >
            <Input placeholder="القاهرة" dir="rtl" />
          </Form.Item>
          <Form.Item name="displayOrder" label={t('Display order')} initialValue={0}>
            <InputNumber min={0} max={10000} className="w-full" />
          </Form.Item>
        </Form>
      </Modal>
    </main>
  );
}
