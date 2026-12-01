import { PlusOutlined } from '@ant-design/icons';
import {
  App as AntApp,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Table,
  Tag, Image } from 'antd';
import { useState } from 'react';

import {
  useCreateApartmentMutation,
  useUpdateApartmentMutation,
  useDeleteApartmentMutation,
  useGetAdminApartmentsQuery,
  useRenewApartmentMutation,
  useUpdateApartmentAvailabilityMutation,
  useUpdateApartmentStatusMutation,
  type ApartmentAdminItem,
  type ListingStatus,
} from '../services/apartmentsApi';
import { useGetPackagesQuery } from '../services/adminApi';
import { useFmt, useLabel, useT } from '../lib/i18n';
import { usePrefs } from '../components/AppProviders';
import { useGetAdminBuildingsQuery } from '../services/buildingsApi';

const STATUS_COLOR: Record<ListingStatus, string> = {
  pending: 'gold',
  published: 'green',
  rejected: 'red',
  unpublished: 'default',
};

export function ApartmentsPage() {
  const t = useT();
  const label = useLabel();
  const df = useFmt();
  const { lang } = usePrefs();
  const { message } = AntApp.useApp();
  const [statusFilter, setStatusFilter] = useState<ListingStatus | undefined>(undefined);
  const { data: apartments = [], isLoading } = useGetAdminApartmentsQuery(statusFilter);
  const { data: buildings = [] } = useGetAdminBuildingsQuery();
  const [createApartment, { isLoading: creating }] = useCreateApartmentMutation();
  const [updateApartment, { isLoading: updating }] = useUpdateApartmentMutation();
  const [editing, setEditing] = useState<ApartmentAdminItem | null>(null);
  const { data: allPackages = [] } = useGetPackagesQuery();
  const packages = allPackages.filter((p) => p.isActive);
  const [renewApartment] = useRenewApartmentMutation();
  const [updateStatus] = useUpdateApartmentStatusMutation();
  const [updateAvailability] = useUpdateApartmentAvailabilityMutation();
  const [deleteApartment] = useDeleteApartmentMutation();
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();
  const selectedPackageId = Form.useWatch('packageId', form);
  const selectedPackage = packages.find((p) => p._id === selectedPackageId);

  async function setStatus(id: string, listingStatus: ListingStatus, rejectionReason = '') {
    try {
      await updateStatus({ id, listingStatus, rejectionReason }).unwrap();
      message.success(t('Listing status updated.'));
    } catch {
      message.error(t('Status update failed.'));
    }
  }

  function optionalNumber(v: unknown): number | null {
    return v === undefined || v === null || v === '' ? null : Number(v);
  }

  function openEdit(a: ApartmentAdminItem) {
    setEditing(a);
    form.setFieldsValue({
      buildingId: a.buildingId?._id,
      packageId: a.packageId?._id ?? undefined,
      title: a.title,
      titleAr: a.titleAr ?? '',
      description: a.description,
      descriptionAr: a.descriptionAr ?? '',
      rentalPrice: a.rentalPrice,
      priceUnit: a.priceUnit ?? 'month',
      depositAmount: a.depositAmount,
      rentalType: a.rentalType,
      bedrooms: a.bedrooms ?? undefined,
      bathrooms: a.bathrooms ?? undefined,
      floor: a.floor ?? undefined,
      furnishedStatus: a.furnishedStatus ?? undefined,
      images: (a.images ?? []).join('\n'),
      ownerName: a.ownerName,
      ownerPhone: a.ownerPhone,
    });
    setModalOpen(true);
  }

  function openCreate() {
    setEditing(null);
    form.resetFields();
    setModalOpen(true);
  }

  async function onSave(values: Record<string, unknown>) {
    const imageLines = String(values.images ?? '')
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const unchangedImages =
      editing && editing.images?.length === imageLines.length && editing.images.every((u, i) => u === imageLines[i]);
    const body = {
        buildingId: String(values.buildingId),
        packageId: values.packageId ? String(values.packageId) : null,
        title: String(values.title),
        description: String(values.description),
        titleAr: values.titleAr ? String(values.titleAr) : '',
        descriptionAr: values.descriptionAr ? String(values.descriptionAr) : '',
        rentalPrice: Number(values.rentalPrice),
        priceUnit: (values.priceUnit as 'month' | 'term' | 'bed') ?? 'month',
        depositAmount: values.depositAmount ? Number(values.depositAmount) : undefined,
        rentalType: values.rentalType as ApartmentAdminItem['rentalType'],
        bedrooms: optionalNumber(values.bedrooms),
        bathrooms: optionalNumber(values.bathrooms),
        floor: optionalNumber(values.floor),
        furnishedStatus: (values.furnishedStatus as ApartmentAdminItem['furnishedStatus']) ?? null,
        images: imageLines,
        imagePublicIds:
          unchangedImages && editing?.imagePublicIds?.length === imageLines.length
            ? editing.imagePublicIds
            : imageLines.map(() => 'manual'),
        ownerName: String(values.ownerName),
        ownerPhone: String(values.ownerPhone),
    };
    try {
      if (editing) {
        await updateApartment({ id: editing._id, ...body }).unwrap();
        message.success(t('Apartment updated.'));
      } else {
        await createApartment(body).unwrap();
        message.success(t('Apartment created and live on the website.'));
      }
      setModalOpen(false);
      setEditing(null);
      form.resetFields();
    } catch {
      message.error(editing ? t('Could not save the apartment. Check the fields.') : t('Could not create the apartment. Check the fields.'));
    }
  }

  const columns = [
    {
      title: t('Listing'),
      key: 'title',
      render: (_: unknown, a: ApartmentAdminItem) => (
        <div className="flex items-center gap-3">
          {a.images[0] ? (
            <Image src={a.images[0]} alt="" width={56} height={40} className="rounded object-cover" style={{ objectFit: 'cover', borderRadius: 4 }} />
          ) : null}
          <div>
            <div className="font-semibold">{a.title}</div>
            <div className="text-xs text-brand-muted">
              {a.buildingId?.name} - {a.rentalPrice.toLocaleString('en-US')} {t('EGP')}/{a.priceUnit === 'term' ? t('term') : a.priceUnit === 'bed' ? t('bed') : t('mo')}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: t('Specs'),
      key: 'specs',
      render: (_: unknown, a: ApartmentAdminItem) =>
        [
          a.bedrooms ? `${a.bedrooms} ${t('bd')}` : '',
          a.bathrooms ? `${a.bathrooms} ${t('ba')}` : '',
          a.floor !== null && a.floor !== undefined ? `${t('floor')} ${a.floor}` : (a.floorNote ?? ''),
        ]
          .filter(Boolean)
          .join(' / ') || '-',
    },
    {
      title: t('Owner'),
      key: 'owner',
      render: (_: unknown, a: ApartmentAdminItem) => (
        <div>
          <div>{a.ownerName}</div>
          <div className="text-xs text-brand-muted" dir="ltr">
            {a.ownerPhone}
          </div>
        </div>
      ),
    },
    {
      title: t('Package'),
      key: 'package',
      render: (_: unknown, a: ApartmentAdminItem) =>
        !a.packageId ? (
          <span className="text-brand-muted">{t('No package')}</span>
        ) : (
          <div>
            <div className="font-semibold">{lang === 'ar' ? a.packageId.nameAr || a.packageId.nameEn : a.packageId.nameEn}</div>
            <div className={`text-xs ${a.isExpired ? 'text-red-600' : 'text-brand-muted'}`}>
              {a.expiresAt
                ? `${a.isExpired ? t('Expired') : t('Ends')} ${df.date(a.expiresAt)}`
                : t('No expiry (remove manually)')}
            </div>
          </div>
        ),
    },
    {
      title: t('Status'),
      key: 'status',
      render: (_: unknown, a: ApartmentAdminItem) => (
        <div className="flex flex-col gap-1">
          {a.isExpired ? <Tag color="red">{t('expired (hidden)')}</Tag> : null}
          <Tag color={STATUS_COLOR[a.listingStatus]}>{label(a.listingStatus)}</Tag>
          <Tag color={a.availabilityStatus === 'available' ? 'blue' : 'purple'}>
            {label(a.availabilityStatus)}
          </Tag>
        </div>
      ),
    },
    {
      title: t('Actions'),
      key: 'actions',
      render: (_: unknown, a: ApartmentAdminItem) => (
        <div className="flex flex-wrap gap-2">
          {a.packageId && (
            <Popconfirm
              title={`${t('Renew with')} ${lang === 'ar' ? a.packageId.nameAr || a.packageId.nameEn : a.packageId.nameEn}? ${t('The period restarts now and the listing is published.')}`}
              onConfirm={() =>
                renewApartment({ id: a._id })
                  .unwrap()
                  .then(() => message.success(t('Listing renewed.')))
                  .catch(() => message.error(t('Renew failed.')))
              }
            >
              <Button size="small" type={a.isExpired ? 'primary' : 'default'}>{t('Renew')}</Button>
            </Popconfirm>
          )}
          {a.listingStatus !== 'published' && (
            <Button size="small" type="primary" onClick={() => setStatus(a._id, 'published')}>
              {t('Publish')}
            </Button>
          )}
          {a.listingStatus === 'published' && (
            <Button size="small" onClick={() => setStatus(a._id, 'unpublished')}>
              {t('Unpublish')}
            </Button>
          )}
          {a.listingStatus === 'pending' && (
            <Popconfirm
              title={t('Reject this listing?')}
              onConfirm={() => setStatus(a._id, 'rejected', 'Rejected by admin review.')}
            >
              <Button size="small" danger>
                {t('Reject')}
              </Button>
            </Popconfirm>
          )}
          <Button size="small" onClick={() => openEdit(a)}>
            {t('Edit')}
          </Button>
          <Button
            size="small"
            onClick={() =>
              updateAvailability({
                id: a._id,
                availabilityStatus: a.availabilityStatus === 'available' ? 'rented' : 'available',
              })
                .unwrap()
                .then(() => message.success(t('Availability updated.')))
                .catch(() => message.error(t('Availability update failed.')))
            }
          >
            {a.availabilityStatus === 'available' ? t('Mark rented') : t('Mark available')}
          </Button>
          <Popconfirm
            title={t('Delete this apartment?')}
            onConfirm={() =>
              deleteApartment(a._id)
                .unwrap()
                .then(() => message.success(t('Apartment deleted.')))
                .catch(() => message.error(t('Delete failed.')))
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
        <h1 className="text-2xl font-bold text-brand-primary">{t('Apartments')}</h1>
        <div className="flex gap-2">
          <Select
            allowClear
            placeholder={t('All statuses')}
            style={{ minWidth: 160 }}
            value={statusFilter}
            onChange={(v) => setStatusFilter(v)}
            options={(['pending', 'published', 'rejected', 'unpublished'] as const).map((s) => ({
              value: s,
              label: label(s),
            }))}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openCreate()}>
            {t('Add apartment')}
          </Button>
        </div>
      </div>
      <Table
        rowKey="_id"
        loading={isLoading}
        dataSource={apartments}
        columns={columns}
        pagination={{ pageSize: 10 }}
        scroll={{ x: true }}
      />

      <Modal
        title={editing ? t('Edit apartment') : t('Add apartment')}
        open={modalOpen}
        onCancel={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onOk={() => form.submit()}
        confirmLoading={creating || updating}
        okText={editing ? t('Save') : t('Create')}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={onSave} preserve={false}>
          <Form.Item name="buildingId" label={t('Building')} rules={[{ required: true }]}>
            <Select
              options={buildings.map((b) => ({ value: b._id, label: b.name }))}
              placeholder={t('Select building')}
              showSearch
              optionFilterProp="label"
            />
          </Form.Item>
          <Form.Item
            name="packageId"
            label={t('Package')}
            extra={
              !selectedPackage
                ? 'No package: the listing never expires.'
                : selectedPackage.durationDays
                  ? `${t('Ends on')} ${df.date(new Date(Date.now() + selectedPackage.durationDays * 86400000))} (${selectedPackage.durationDays} ${t('days from now')}). ${t('Hidden from the website after that.')}`
                  : t('No expiry. You remove this listing manually.')
            }
          >
            <Select
              allowClear
              placeholder={t('Choose a package (optional)')}
              options={packages.map((p) => ({
                value: p._id,
                label: `${lang === 'ar' ? p.nameAr : p.nameEn} - ${p.price} ${t('EGP')}${p.durationDays ? ` - ${p.durationDays} ${t('days')}` : ' - ' + t('No expiry')}`,
              }))}
            />
          </Form.Item>
          <Form.Item name="title" label={t('Title')} rules={[{ required: true, min: 5 }]}>
            <Input />
          </Form.Item>
          <Form.Item
            name="description"
            label={t('Description')}
            rules={[{ required: true, min: 20 }]}
          >
            <Input.TextArea rows={3} maxLength={3000} />
          </Form.Item>
          <Form.Item name="titleAr" label={t('Title in Arabic (optional)')}>
            <Input dir="rtl" />
          </Form.Item>
          <Form.Item name="descriptionAr" label={t('Description in Arabic (optional)')}>
            <Input.TextArea rows={3} maxLength={3000} dir="rtl" />
          </Form.Item>
          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="rentalPrice" label={t('Price (EGP)')} rules={[{ required: true }]}>
              <InputNumber min={100} max={500000} className="w-full" />
            </Form.Item>
            <Form.Item name="priceUnit" label={t('Price per')} initialValue="month">
              <Select
                options={[
                  { value: 'month', label: t('Month') },
                  { value: 'term', label: t('Academic term') },
                  { value: 'bed', label: t('Bed (per month)') },
                ]}
              />
            </Form.Item>
            <Form.Item name="depositAmount" label={t('Deposit (EGP, optional)')}>
              <InputNumber min={0} max={500000} className="w-full" />
            </Form.Item>
            <Form.Item
              name="rentalType"
              label={t('Rental type')}
              initialValue="entire"
              rules={[{ required: true }]}
            >
              <Select
                options={[
                  { value: 'entire', label: t('Entire place') },
                  { value: 'shared', label: t('Shared') },
                  { value: 'private_room', label: t('Private room') },
                ]}
              />
            </Form.Item>
            <Form.Item name="bedrooms" label={t('Bedrooms (optional)')}>
              <InputNumber min={1} max={15} className="w-full" />
            </Form.Item>
            <Form.Item name="bathrooms" label={t('Bathrooms (optional)')}>
              <InputNumber min={1} max={10} className="w-full" />
            </Form.Item>
            <Form.Item name="floor" label={t('Floor (optional)')}>
              <InputNumber min={-2} max={50} className="w-full" />
            </Form.Item>
            <Form.Item
              name="furnishedStatus"
              label={t('Furnished (optional)')}
            >
              <Select
                allowClear
                options={[
                  { value: 'furnished', label: t('Furnished') },
                  { value: 'semi_furnished', label: t('Semi-furnished') },
                  { value: 'unfurnished', label: t('Unfurnished') },
                ]}
              />
            </Form.Item>
          </div>
          <Form.Item
            name="images"
            label={t('Image URLs (one per line)')}
            rules={[{ required: true }]}
          >
            <Input.TextArea rows={3} placeholder="https://..." />
          </Form.Item>
          <Form.Item name="ownerName" label={t('Owner name')} rules={[{ required: true, min: 2 }]}>
            <Input />
          </Form.Item>
          <Form.Item
            name="ownerPhone"
            label={t('Owner phone (Egyptian mobile)')}
            rules={[{ required: true }]}
          >
            <Input placeholder="01xxxxxxxxx" dir="ltr" />
          </Form.Item>
        </Form>
      </Modal>
    </main>
  );
}
