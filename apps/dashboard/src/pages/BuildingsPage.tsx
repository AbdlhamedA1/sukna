import { PlusOutlined } from '@ant-design/icons';
import {
  App as AntApp,
  Button,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Table,
  Tag, Image } from 'antd';
import { useMemo, useState } from 'react';

import {
  useArchiveBuildingMutation,
  useCreateBuildingMutation,
  useDeleteBuildingMutation,
  useGetAdminBuildingsQuery,
  type BuildingItem,
} from '../services/buildingsApi';
import { useGetAdminLocationsQuery } from '../services/locationsApi';
import { useT } from '../lib/i18n';
import { usePrefs } from '../components/AppProviders';

export function BuildingsPage() {
  const t = useT();
  const { lang } = usePrefs();
  const { message } = AntApp.useApp();
  const { data: buildings = [], isLoading } = useGetAdminBuildingsQuery();
  const { data: locations = [] } = useGetAdminLocationsQuery();
  const [createBuilding, { isLoading: creating }] = useCreateBuildingMutation();
  const [archiveBuilding] = useArchiveBuildingMutation();
  const [deleteBuilding] = useDeleteBuildingMutation();
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();
  const watchGov = Form.useWatch('governorateId', form) as string | undefined;
  const watchCity = Form.useWatch('cityId', form) as string | undefined;

  const govs = useMemo(() => locations.filter((l) => l.type === 'governorate'), [locations]);
  const cities = useMemo(
    () => locations.filter((l) => l.type === 'city' && l.parentId === watchGov),
    [locations, watchGov],
  );
  const areas = useMemo(
    () => locations.filter((l) => l.type === 'area' && l.parentId === watchCity),
    [locations, watchCity],
  );

  async function onCreate(values: Record<string, string>) {
    try {
      await createBuilding({
        name: values.name,
        nameAr: values.nameAr ?? '',
        streetAddressAr: values.streetAddressAr ?? '',
        description: values.description ?? '',
        mainImage: values.mainImage,
        mainImagePublicId: values.mainImagePublicId || 'manual',
        additionalImages: [],
        additionalImagePublicIds: [],
        governorateId: values.governorateId,
        cityId: values.cityId,
        areaId: values.areaId,
        streetAddress: values.streetAddress,
        googleMapsUrl: values.googleMapsUrl,
      }).unwrap();
      message.success('Building created. It is now on the website under Buildings. Add apartments to it so they show in search.');
      setModalOpen(false);
      form.resetFields();
    } catch {
      message.error(t('Could not create the building. Check the fields.'));
    }
  }

  const columns = [
    {
      title: t('Building'),
      key: 'name',
      render: (_: unknown, b: BuildingItem) => (
        <div className="flex items-center gap-3">
          <Image src={b.mainImage} alt="" width={56} height={40} className="rounded object-cover" style={{ objectFit: 'cover', borderRadius: 4 }} />
          <div>
            <div className="font-semibold">{b.name}</div>
            <div className="text-xs text-brand-muted">{b.streetAddress}</div>
          </div>
        </div>
      ),
    },
    {
      title: t('Location'),
      key: 'location',
      render: (_: unknown, b: BuildingItem) =>
        [b.areaId, b.cityId, b.governorateId]
          .map((x) => (x ? (lang === 'ar' ? x.nameAr || x.nameEn : x.nameEn) : null))
          .filter(Boolean)
          .join(', '),
    },
    {
      title: t('Status'),
      key: 'status',
      render: (_: unknown, b: BuildingItem) =>
        b.isArchived ? <Tag color="orange">{t('Archived')}</Tag> : <Tag color="green">{t('Active')}</Tag>,
    },
    {
      title: t('Actions'),
      key: 'actions',
      render: (_: unknown, b: BuildingItem) => (
        <div className="flex gap-2">
          {!b.isArchived && (
            <Button
              size="small"
              onClick={() =>
                archiveBuilding(b._id)
                  .unwrap()
                  .then(() => message.success(t('Building archived.')))
                  .catch(() => message.error(t('Archive failed.')))
              }
            >
              {t('Archive')}
            </Button>
          )}
          <Popconfirm
            title={t('Delete this building? It must have no apartments.')}
            onConfirm={() =>
              deleteBuilding(b._id)
                .unwrap()
                .then(() => message.success(t('Building deleted.')))
                .catch(() => message.error(t('Delete failed (apartments may be attached).')))
            }
          >
            <Button size="small" danger>
              {t('Delete')}
            </Button>
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <main className="mx-auto min-h-screen w-[95%] max-w-container px-4 py-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-brand-primary">{t('Buildings')}</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
          {t('Add building')}
        </Button>
      </div>
      <Table
        rowKey="_id"
        loading={isLoading}
        dataSource={buildings}
        columns={columns}
        pagination={{ pageSize: 10 }}
        scroll={{ x: true }}
      />

      <Modal
        title={t('Add building')}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={creating}
        okText={t('Create')}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={onCreate} preserve={false}>
          <Form.Item name="name" label={t('Name')} rules={[{ required: true, min: 3 }]}>
            <Input placeholder="Al-Safa Tower 3" />
          </Form.Item>
          <Form.Item name="nameAr" label={t('Name in Arabic (optional)')}>
            <Input dir="rtl" />
          </Form.Item>
          <Form.Item name="description" label={t('Description')}>
            <Input.TextArea rows={2} maxLength={1000} />
          </Form.Item>
          <Form.Item
            name="mainImage"
            label={t('Main image URL')}
            rules={[{ required: true, type: 'url' }]}
          >
            <Input placeholder="https://..." />
          </Form.Item>
          <Form.Item name="governorateId" label={t('Governorate')} rules={[{ required: true }]}>
            <Select
              options={govs.map((g) => ({ value: g._id, label: lang === 'ar' ? g.nameAr || g.nameEn : g.nameEn }))}
              onChange={() => form.setFieldsValue({ cityId: undefined, areaId: undefined })}
              placeholder={t('Select governorate')}
            />
          </Form.Item>
          <Form.Item name="cityId" label={t('City')} rules={[{ required: true }]}>
            <Select
              options={cities.map((c) => ({ value: c._id, label: lang === 'ar' ? c.nameAr || c.nameEn : c.nameEn }))}
              onChange={() => form.setFieldsValue({ areaId: undefined })}
              placeholder={t('Select city')}
              disabled={!watchGov}
            />
          </Form.Item>
          <Form.Item name="areaId" label={t('Area')} rules={[{ required: true }]}>
            <Select
              options={areas.map((a) => ({ value: a._id, label: lang === 'ar' ? a.nameAr || a.nameEn : a.nameEn }))}
              placeholder={t('Select area')}
              disabled={!watchCity}
            />
          </Form.Item>
          <Form.Item
            name="streetAddress"
            label={t('Street address')}
            rules={[{ required: true, min: 5 }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="streetAddressAr" label={t('Street address in Arabic (optional)')}>
            <Input dir="rtl" />
          </Form.Item>
          <Form.Item
            name="googleMapsUrl"
            label={t('Google Maps URL')}
            rules={[{ required: true, type: 'url' }]}
          >
            <Input placeholder="https://maps.google.com/..." />
          </Form.Item>
        </Form>
      </Modal>
    </main>
  );
}
